import {withApplicationCors} from '../../../src/application-cors.js';
import {uploadChatFile} from '../../../src/chat-files.js';
import {createDeliveryQueue,deliveryReply} from '../../../src/agent-delivery.js';
import {agentRequest} from '../../../src/agent-conversation.js';
import {verifiedSavedExtraction} from '../../../src/verified-extraction.js';
import {providerChat} from './providers.js';
import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import {chat,extract,hash,actionUuid,runAgent,MODEL,TOOLS,BUBBLE_TOOL_NAMES,BUBBLE_MODE_TOOLS,aiZoneSystemPrompt} from './cloudflare.js';
import {createTools} from './tools.ts';
const cors={'Access-Control-Allow-Origin':'https://hortimatic.github.io','Access-Control-Allow-Headers':'authorization,apikey,x-client-info,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const check=(r:any)=>{if(r.error)throw Error(r.error.message||'Totus rechazó la operación.');return r.data;};
const safeRpc=(client:any,fn:string,args:any={},fallback:any={data:null})=>Promise.resolve(client.rpc(fn,args)).catch(()=>fallback);
function pcm16ToWavBase64(pcmBase64:string,sampleRate=24000){
 const bin=atob(pcmBase64),pcmLen=bin.length,buf=new Uint8Array(44+pcmLen),v=new DataView(buf.buffer);
 const w=(o:number,s:string)=>{for(let i=0;i<s.length;i++)buf[o+i]=s.charCodeAt(i);};
 w(0,'RIFF');v.setUint32(4,36+pcmLen,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2,true);
 v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,pcmLen,true);
 for(let i=0;i<pcmLen;i++)buf[44+i]=bin.charCodeAt(i);
 let out='';for(let i=0;i<buf.length;i+=8192)out+=String.fromCharCode(...buf.subarray(i,i+8192));
 return btoa(out);
}
async function loadAiZoneConfig(admin:any){
 try{
  const {data}=await admin.from('ops_business_settings').select('ai_zone_config').limit(1).maybeSingle();
  return data?.ai_zone_config&&typeof data.ai_zone_config==='object'?data.ai_zone_config:null;
 }catch{return null;}
}
async function extractWithGemini(connection:any,bytes:Uint8Array,mime:string,name:string,request:any=fetch){
 let bin='';
 for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const base64=btoa(bin);
 const model=connection?.model||'gemini-3.5-flash-lite';
 const endpoint='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent';
 const resp=await request(endpoint,{
  method:'POST',
  headers:{'Content-Type':'application/json','x-goog-api-key':connection.secret},
  body:JSON.stringify({
   contents:[{role:'user',parts:[
    {text:`Extrae íntegramente todo el texto, tablas, CIF/NIF, proveedor, cliente, número de factura/albarán, fecha, líneas (referencia, descripción, cantidad, precio unitario, descuento, IVA/RE, importe) y totales del documento "${name}" en texto plano estructurado sin omitir ninguna línea.`},
    {inlineData:{mimeType:mime,data:base64}}
   ]}],
   generationConfig:{temperature:0,maxOutputTokens:8192}
  }),
  signal:AbortSignal.timeout(45000)
 });
 if(!resp.ok){const t=await resp.text().catch(()=>'');throw Error('Gemini no pudo leer el documento (HTTP '+resp.status+(t?': '+t.slice(0,120):'')+').');}
 const data=await resp.json();
 const text=data?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||'').join('\n').trim();
 if(!text)throw Error('Gemini devolvió el documento vacío.');
 return {text,usage:{prompt_tokens:data?.usageMetadata?.promptTokenCount||null,completion_tokens:data?.usageMetadata?.candidatesTokenCount||null}};
}
export async function handle(req:Request,env=Deno.env,factory:any=createClient,request:any=fetch){
 const respond=(data:any,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});if(req.method!=='POST')return respond({error:'Método no permitido'},405);
 let admin:any,scoped:any,job:any,claimed=false;const verified:any[]=[];
 try{
  const maxBytes=12*1024*1024;
  if(Number(req.headers.get('content-length')||0)>maxBytes)return respond({error:'Solicitud demasiado grande'},413);
  const raw=await req.text();if(raw.length>maxBytes)return respond({error:'Solicitud demasiado grande'},413);const input=JSON.parse(raw);
  if(!['bubble_query','thread_save'].includes(String(input?.action||''))&&raw.length>4096)return respond({error:'Solicitud demasiado grande'},413);
  const url=env.get('SUPABASE_URL')||'',secret=JSON.parse(env.get('SUPABASE_SECRET_KEYS')||'{}').default||env.get('SUPABASE_SERVICE_ROLE_KEY')||'',key=JSON.parse(env.get('SUPABASE_PUBLISHABLE_KEYS')||'{}').default||env.get('SUPABASE_ANON_KEY')||'';
  if(!url||!secret||!key)throw Error('Configuración del servidor incompleta.');
  const opts={auth:{autoRefreshToken:false,persistSession:false}};
  admin=factory(url,secret,opts);scoped=factory(url,key,opts);
  if(input.action==='test'){
   const bearer=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');if(!bearer)return respond({error:'Inicia sesión para probar la conexión.'},401);
   const auth=await scoped.auth.getUser(bearer);if(auth.error||!auth.data?.user)return respond({error:'Sesión no válida.'},401);
   const authorized=factory(url,key,{...opts,global:{headers:{Authorization:'Bearer '+bearer}}});check(await authorized.rpc('totus_ai_settings',{}));
   const config=check(await admin.rpc('totus_ai_server_config',{}));
   if(!config.free_plan_confirmed||Number(input.revision)!==config.revision)throw Error('Guarda la configuración y confirma el plan gratuito antes de probar.');
   check(await admin.rpc('totus_ai_test_reserve',{p_revision:config.revision}));
   const result=await chat({account:config.account_id,token:config.token,messages:[{role:'system',content:'Eres una calculadora de prueba. Responde exclusivamente con el resultado numérico, sin palabras.'},{role:'user',content:'4 + 6'}],request});
   const ok=String(result.message.content||'').trim()==='10';check(await admin.rpc('totus_ai_verify_connection',{p_revision:config.revision,p_ok:ok}));
   return respond({ok,model:MODEL});
  }
  if(input.action==='tts'){
   const bearer=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');if(!bearer)return respond({error:'Inicia sesión para usar la voz.'},401);
   const auth=await scoped.auth.getUser(bearer);if(auth.error||!auth.data?.user)return respond({error:'Sesión no válida.'},401);
   const text=String(input.text||'').trim().slice(0,1200);
   if(!text)return respond({error:'Falta el texto.'},400);
   const voiceName=['Aoede','Kore','Leda','Puck','Charon','Orus'].includes(input.voice)?input.voice:'Aoede';
   const {data:apiCfg}=await safeRpc(admin,'totus_ai_server_config',{});
   const cid=apiCfg?.connection_id||apiCfg?.active_ai_connection_id;
   let apiKey:string|null=apiCfg?.connection?.secret&&/generativelanguage\.googleapis\.com/i.test(apiCfg?.connection?.endpoint||'')?apiCfg.connection.secret:null;
   if(!apiKey&&cid){
    const {data:connData}=await safeRpc(admin,'totus_api_server',{p_id:cid,p_revision:null});
    if(connData?.enabled&&/generativelanguage\.googleapis\.com/i.test(connData?.endpoint||''))apiKey=connData.secret;
   }
   if(!apiKey){const {data:gemKey}=await safeRpc(admin,'totus_get_gemini_products_key',{});apiKey=gemKey;}
   if(!apiKey)return respond({error:'No hay clave de Gemini configurada para voz neural.'},400);
   const {data:budgetCheck}=await safeRpc(admin,'totus_ai_usage_check',{},{data:{allowed:true}});
   if(budgetCheck&&budgetCheck.allowed===false)return respond({error:budgetCheck.reason||'Límite de gasto IA alcanzado.'},429);
   const ttsResp=await request('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent',{
    method:'POST',
    headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},
    body:JSON.stringify({
     contents:[{parts:[{text:'Lee esto en español de España con tono natural, cercano y fluido, sin añadir palabras:\n'+text}]}],
     generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName}}}}
    }),
    signal:AbortSignal.timeout(25000)
   });
   if(!ttsResp.ok)return respond({error:'Gemini TTS HTTP '+ttsResp.status},400);
   const ttsData=await ttsResp.json();
   const inline=ttsData?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
   if(!inline?.data)return respond({error:'No se recibió audio.'},400);
   const mime=String(inline.mimeType||'');
   const u=ttsData?.usageMetadata||{};
   await safeRpc(admin,'totus_ai_usage_record',{p_input_tokens:Number(u.promptTokenCount||0),p_output_tokens:Number(u.candidatesTokenCount||0),p_is_tts:true});
   if(/audio\/wav/i.test(mime))return respond({ok:true,mime:'audio/wav',audio_base64:inline.data});
   const rateMatch=mime.match(/rate=(\d+)/i);
   const wavB64=pcm16ToWavBase64(inline.data,rateMatch?Number(rateMatch[1]):24000);
   return respond({ok:true,mime:'audio/wav',audio_base64:wavB64});
  }
  if(['memory_list','memory_save','memory_delete','thread_get','thread_save'].includes(String(input.action||''))){
   const bearer=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');if(!bearer)return respond({error:'Inicia sesión para gestionar la memoria IA.'},401);
   const auth=await scoped.auth.getUser(bearer);if(auth.error||!auth.data?.user)return respond({error:'Sesión no válida.'},401);
   const email=String(auth.data.user.email||'').toLowerCase();
   const {data:member}=await admin.from('team_members').select('active').eq('email',email).maybeSingle();
   if(!member?.active)return respond({error:'Cuenta de equipo desactivada.'},403);
   if(input.action==='memory_list'){
    const {data,error}=await admin.rpc('totus_ai_memory_list',{p_user_email:email});
    if(error)throw Error(error.message);
    return respond({ok:true,memories:data||[]});
   }
   if(input.action==='memory_save'){
    const {data,error}=await admin.rpc('totus_ai_memory_save',{
     p_user_email:email,
     p_content:String(input.content||''),
     p_scope:input.scope==='company'?'company':'user',
     p_category:String(input.category||'hecho'),
     p_importance:Number(input.importance||3)
    });
    if(error)throw Error(error.message);
    return respond(data||{ok:true});
   }
   if(input.action==='memory_delete'){
    const {data,error}=await admin.rpc('totus_ai_memory_delete',{p_id:String(input.id||''),p_user_email:email});
    if(error)throw Error(error.message);
    return respond(data||{ok:true});
   }
   if(input.action==='thread_get'){
    const {data,error}=await admin.rpc('totus_ai_thread_get',{p_user_email:email});
    if(error)throw Error(error.message);
    return respond({ok:true,messages:Array.isArray(data)?data:[]});
   }
   if(input.action==='thread_save'){
    const list=Array.isArray(input.messages)?input.messages.slice(-40).filter((m:any)=>m&&['user','assistant'].includes(m.role)&&typeof m.text==='string').map((m:any)=>({role:m.role,text:m.text.slice(0,8000)})):[];
    const {data,error}=await admin.rpc('totus_ai_thread_save',{p_user_email:email,p_messages:list});
    if(error)throw Error(error.message);
    return respond(data||{ok:true});
   }
  }
  if(input.action==='bubble_query'){
   const bearer=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');if(!bearer)return respond({error:'Inicia sesión para usar la asistenta.'},401);
   const auth=await scoped.auth.getUser(bearer);if(auth.error||!auth.data?.user)return respond({error:'Sesión no válida.'},401);
   const caller=auth.data.user;
   const {data:member}=await admin.from('team_members').select('active,role,full_name').eq('email',String(caller.email||'').toLowerCase()).maybeSingle();
   if(!member?.active)return respond({error:'Cuenta de equipo desactivada.'},403);
   const prompt=String(input.prompt||'').trim();
   if(!prompt||prompt.length>8000)return respond({error:'Escribe una consulta de hasta 8.000 caracteres.'},400);
   const authorized=factory(url,key,{...opts,global:{headers:{Authorization:'Bearer '+bearer}}});
   const {data:budgetCheck}=await safeRpc(admin,'totus_ai_usage_check',{},{data:{allowed:true}});
   if(budgetCheck&&budgetCheck.allowed===false)return respond({error:budgetCheck.reason||'Límite de gasto IA alcanzado.'},429);
   const aiZoneConfig=await loadAiZoneConfig(admin);
   const {data:apiCfg}=await safeRpc(admin,'totus_ai_server_config',{});
   let activeConn:any=(apiCfg?.connection?.enabled&&apiCfg?.connection?.verified_revision===apiCfg?.connection?.revision)?apiCfg.connection:null;
   const activeCid=apiCfg?.connection_id||apiCfg?.active_ai_connection_id;
   if(!activeConn&&activeCid){
    const {data:connData}=await safeRpc(admin,'totus_api_server',{p_id:activeCid,p_revision:null});
    if(connData?.enabled&&connData?.verified_revision===connData?.revision)activeConn=connData;
   }
   const {data:gemKey}=await safeRpc(admin,'totus_get_gemini_products_key',{});
   const bubbleAttachments=Array.isArray(input.attachments)?input.attachments.slice(0,4):[];
   const originals:any[]=[];
   for(const att of bubbleAttachments){
    const attName=String(att?.name||'adjunto').slice(0,120),attMime=String(att?.mime||'application/octet-stream'),attB64=String(att?.base64||'');
    if(!attB64||attB64.length>9000000)continue;
    const binStr=atob(attB64);const bytes=new Uint8Array(binStr.length);
    for(let i=0;i<binStr.length;i++)bytes[i]=binStr.charCodeAt(i);
    let extracted='';
    if(['text/plain','text/csv','text/markdown'].includes(attMime)){
     extracted=new TextDecoder('utf-8',{fatal:false}).decode(bytes).slice(0,80000);
    }else if(['application/pdf','image/png','image/jpeg','image/webp'].includes(attMime)){
     const keyForExtract=(activeConn&&/generativelanguage\.googleapis\.com/i.test(activeConn.endpoint||''))?activeConn.secret:gemKey;
     if(keyForExtract){
      const res=await extractWithGemini({secret:keyForExtract,model:'gemini-2.5-flash'},bytes,attMime,attName,request);
      extracted=res.text;
     }else if(apiCfg?.account_id&&apiCfg?.token){
      extracted=await extract({account:apiCfg.account_id,token:apiCfg.token,bytes,mime:attMime,name:attName,request});
     }else{
      extracted='[Archivo adjunto recibido ('+attMime+'), pero falta clave de lector Gemini/Cloudflare para extraer su texto.]';
     }
    }
    originals.push({id:crypto.randomUUID(),original_name:attName,mime_type:attMime,bytes,text:extracted,sha256:await hash(bytes),text_reader:'bubble-upload'});
   }
   const mode=typeof input.mode==='string'&&Object.hasOwn(BUBBLE_MODE_TOOLS,input.mode)?input.mode:'general';
   const allowedToolNames=BUBBLE_MODE_TOOLS[mode]||BUBBLE_TOOL_NAMES;
   const bubbleTools=TOOLS.filter((t:any)=>allowedToolNames.has(t.function.name));
   const historyMessages=Array.isArray(input.history)?input.history.slice(-40).filter((h:any)=>h&&['user','assistant'].includes(h.role)&&typeof h.text==='string'&&h.text.trim()).map((h:any)=>({role:h.role,content:h.text.slice(0,8000)})):[];
   const {data:memoriesData}=await safeRpc(admin,'totus_ai_memory_list',{p_user_email:String(caller.email||'').toLowerCase()},{data:[]});
   const memories=Array.isArray(memoriesData)?memoriesData:[];
   const keyForGemini=(activeConn&&/generativelanguage\.googleapis\.com/i.test(activeConn.endpoint||''))?activeConn.secret:gemKey;
   const attachNote=originals.length?'\n\nArchivos adjuntos en este mensaje:\n'+originals.map(o=>`- [${o.id}] ${o.original_name} (${o.mime_type}):\n${o.text.slice(0,18000)}`).join('\n\n'):'';
   const userContent=prompt+attachNote;
   const delivery=createDeliveryQueue();
   const execute=createTools({client:authorized,admin,user:caller,job:{id:crypto.randomUUID(),isBubble:true},files:originals,authorize:async()=>{},delivery,readOriginal:async(bytes:Uint8Array,mime:string,name:string)=>{
    if(['text/plain','text/csv','text/markdown'].includes(mime))return new TextDecoder().decode(bytes);
    const keyForExtract=(activeConn&&/generativelanguage\.googleapis\.com/i.test(activeConn.endpoint||''))?activeConn.secret:gemKey;
    if(keyForExtract)return (await extractWithGemini({secret:keyForExtract,model:'gemini-2.5-flash'},bytes,mime,name,request)).text;
    throw Error('No hay lector configurado para este archivo.');
   },request,activity:{attemptedWrite:false},aiZoneConfig,geminiKey:keyForGemini});
   const rawModel=String(aiZoneConfig?.model||activeConn?.model||'');
   const chosenGeminiModel=['gemini-2.5-flash','gemini-3.5-flash-lite'].includes(rawModel)?rawModel:'gemini-2.5-flash';
   const gemCandidates=[...new Set([chosenGeminiModel,'gemini-2.5-flash'])];
   const retryableErr=(e:any)=>/400|404|500|502|503|504|429|timed out|abort|no longer available/i.test(String(e?.message||''));
   const waitTransient=(e:any,ms=900)=>/503|504|429/i.test(String(e?.message||''))?new Promise(r=>setTimeout(r,ms)):Promise.resolve();
   const providerFn=async(messages:any,tools:any,toolChoice:any)=>{
    if(activeConn){
     const isGem=/generativelanguage\.googleapis\.com/i.test(activeConn.endpoint||'');
     if(!isGem)return providerChat(activeConn,{messages,tools,toolChoice,request});
     let lastErr:any=null;
     for(const gm of gemCandidates){
      try{return await providerChat({...activeConn,model:gm,max_output_tokens:Math.max(Number(activeConn.max_output_tokens||0),8192)},{messages,tools,toolChoice,request});}
      catch(e){lastErr=e;if(!retryableErr(e))throw e;await waitTransient(e,800);}
     }
     const nativeKey=activeConn.secret||gemKey;
     if(nativeKey){
      const nativeList=[...new Set([chosenGeminiModel,'gemini-2.5-flash','gemini-3.5-flash-lite','gemini-2.5-flash'])];
      for(let i=0;i<nativeList.length;i++){
       const gm=nativeList[i];
       const fallbackConn={protocol:'gemini',endpoint:'https://generativelanguage.googleapis.com/v1beta/models/'+gm+':generateContent',model:gm,auth_kind:'bearer',secret:nativeKey,enabled:true,free_confirmed:true,real_data_authorized:true,revision:1,verified_revision:1,max_output_tokens:8192};
       try{return await providerChat(fallbackConn,{messages,tools,toolChoice,request});}
       catch(e){lastErr=e;if(!retryableErr(e))throw e;await waitTransient(e,i===0?900:1400);}
      }
     }
     throw lastErr;
    }
    if(apiCfg?.account_id&&apiCfg?.token)return chat({account:apiCfg.account_id,token:apiCfg.token,messages,tools,toolChoice,request});
    if(!gemKey)throw Error('No hay ninguna conexión de IA activa. Configura Gemini o un proveedor en Sistema -> APIs.');
    let lastErr:any=null;
    for(const gm of gemCandidates){
     const geminiConn={protocol:'gemini',endpoint:'https://generativelanguage.googleapis.com/v1beta/models/'+gm+':generateContent',model:gm,auth_kind:'bearer',secret:gemKey,enabled:true,free_confirmed:true,real_data_authorized:true,revision:1,verified_revision:1,max_output_tokens:8192};
     try{return await providerChat(geminiConn,{messages,tools,toolChoice,request});}
     catch(e){lastErr=e;if(!retryableErr(e))throw e;}
    }
    throw lastErr;
   };
   const result=await runAgent({content:userContent,execute,authorize:async()=>{},reserve:async()=>{},provider:providerFn,maxTurns:12,systemPrompt:aiZoneSystemPrompt(aiZoneConfig,{memories,isBubble:true})+'\nUsuario conectado actualmente: '+String(member.full_name||caller.email)+' ('+String(member.role||'usuario')+').',tools:bubbleTools,historyMessages});
   await safeRpc(admin,'totus_ai_usage_record',{p_input_tokens:Number(result.usage?.input_tokens||0),p_output_tokens:Number(result.usage?.output_tokens||0),p_is_tts:false});
   const stagedFiles=[];
   for(const f of (delivery.files||[]).slice(0,4)){
    try{
     const bytes=new Uint8Array(await f.arrayBuffer());
     if(bytes.length>6*1024*1024)continue;
     let bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
     stagedFiles.push({name:f.name||'documento',mime:f.type||'application/octet-stream',size:bytes.length,base64:btoa(bin)});
    }catch{}
   }
   return respond({ok:true,reply:result.text,verified:result.verified,files:stagedFiles});
  }
  if(!/^[a-f0-9-]{36}$/i.test(input.job||'')||!/^[a-f0-9]{64}$/i.test(input.ticket||''))return respond({error:'Solicitud no autorizada'},401);
  job=check(await admin.rpc('totus_ai_claim',{p_job:input.job,p_ticket:input.ticket}));claimed=true;
  const config=check(await admin.rpc('totus_ai_job_config',{p_job:job.id})),credentials=config.credentials;
  if(credentials?.email!==(config.actor_email||'totus-ai@totuscentral.invalid')||typeof credentials.password!=='string'||credentials.password.length<(credentials.user_id?1:48)||credentials.password.length>1024)throw Error('Falta preparar la identidad propia de la cuenta de IA.');
  const login=await scoped.auth.signInWithPassword(credentials);if(login.error||!login.data?.session||login.data.user?.app_metadata?.totus_ai!==true&&login.data.user?.app_metadata?.totus_integration!==true&&login.data.user?.app_metadata?.totus_agent!==true)throw Error('No se pudo iniciar la sesión propia de la cuenta de IA.');
  const identity=await scoped.auth.getUser();if(identity.error||identity.data?.user?.id!==login.data.user.id||credentials.user_id&&identity.data?.user?.id!==credentials.user_id)throw Error('No se pudo verificar la identidad propia de la IA.');const user=identity.data.user;
  const deadline=Date.now()+95000;
  const authorize=async(module?:string,operation='view')=>{if(Date.now()>deadline)throw Error('Tiempo de atención agotado. Comprueba los resultados antes de continuar.');check(await admin.rpc('totus_ai_job_check',{p_job:job.id,p_module:module||null,p_operation:operation}));};
  const reserve=async()=>{await authorize();check(await admin.rpc('totus_ai_job_check',{p_job:job.id,p_reserve:true}));};
  async function trackedConnection(c:any,run:()=>Promise<any>){
   const call=crypto.randomUUID();check(await admin.rpc('totus_api_call',{p_id:c.id,p_revision:c.revision,p_call:call}));let result;
   try{result=await run();}catch(e){try{check(await admin.rpc('totus_api_call',{p_id:c.id,p_revision:c.revision,p_call:call,p_result:{ok:false}}));}catch{}throw e;}
   const u=result.usage||{};check(await admin.rpc('totus_api_call',{p_id:c.id,p_revision:c.revision,p_call:call,p_result:{ok:true,input_tokens:Number.isSafeInteger(u.prompt_tokens)?u.prompt_tokens:null,output_tokens:Number.isSafeInteger(u.completion_tokens)?u.completion_tokens:null}}));return result;
  }
  await authorize();
  const files=check(await scoped.from('ops_chat_files').select('*').eq('message_id',job.message_id).is('deleted_at',null).eq('status','ready'));
  if(files.length!==job.source.expected_files||files.length>4)throw Error('Los adjuntos no están completos o hay más de cuatro. Divide la petición.');
  let total=0;const originals=[];
  for(const file of files){
   await authorize('documentos','view');if(!file.verified_at||!/^[a-f0-9]{64}$/.test(file.sha256||'')||!Number.isSafeInteger(file.size_bytes)||file.size_bytes<1||file.size_bytes>20*1024*1024||!['application/pdf','image/png','image/jpeg','image/webp','text/plain','text/csv','text/markdown','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mime_type))throw Error('Original no verificable o formato no admitido.');
   total+=file.size_bytes;if(total>25*1024*1024)throw Error('Los originales superan 25 MB; divide la petición.');
   const original=check(await scoped.functions.invoke('totus-onedrive',{body:{action:'chat-file-content',file_id:file.id}}));if(!(original instanceof Blob))throw Error('No se recibió el archivo original.');const bytes=new Uint8Array(await original.arrayBuffer());
   if(bytes.length!==file.size_bytes||await hash(bytes)!==file.sha256)throw Error('El original no coincide con la huella del documento.');
   const local=['text/plain','text/csv','text/markdown'].includes(file.mime_type);let text;
   const saved=file.mime_type==='application/pdf'?await verifiedSavedExtraction(scoped,file.sha256,{authorize}):null;
   if(saved)text=saved.text;
   else if(!config.connection){await reserve();text=await extract({account:config.account_id,token:config.token,bytes,mime:file.mime_type,name:file.original_name,request});}
   else if(local)text=await extract({account:'',token:'',bytes,mime:file.mime_type,name:file.original_name,request});
   else{
    const isGemini=/generativelanguage\.googleapis\.com/i.test(config.connection.endpoint||'');
    if(isGemini){
     const converted=await trackedConnection(config.connection,()=>extractWithGemini(config.connection,bytes,file.mime_type,file.original_name,request));
     text=converted.text;
    }else{
     const reader=config.connection.protocol==='cloudflare'?config.connection:(config.connection.allow_cloudflare_reader?config.reader_connection:null);
     if(!reader||reader.protocol!=='cloudflare'||!reader.enabled||!reader.free_confirmed||!reader.real_data_authorized||reader.verified_revision!==reader.revision)throw Error('Elige un lector de Cloudflare probado y autoriza su uso en la conexión para procesar PDF e imágenes.');
     const converted=await trackedConnection(reader,async()=>({text:await extract({account:reader.account_id,token:reader.secret,bytes,mime:file.mime_type,name:file.original_name,request})}));text=converted.text;
    }
   }
   originals.push({...file,bytes,text,text_reader:saved?.reader||(local?'plain-text-v1':(/generativelanguage\.googleapis\.com/i.test(config.connection?.endpoint||'')?'gemini-native':'cloudflare'))});
  }
  const history=check(await scoped.from('ops_chat_messages').select('author_email,body').eq('channel_id',job.source.channel_id).eq('author_email',job.requested_email).is('deleted_at',null).lt('seq',job.source.seq).order('seq',{ascending:false}).limit(24));
  const delivery=createDeliveryQueue();
  const readOriginal=async(bytes:Uint8Array,mime:string,name:string)=>{
   await authorize('documentos','view');
   if(['text/plain','text/csv','text/markdown'].includes(mime))return extract({account:'',token:'',bytes,mime,name,request});
   if(mime==='application/pdf'){const saved=await verifiedSavedExtraction(scoped,await hash(bytes),{authorize});if(saved)return saved.text;}
   if(/generativelanguage\.googleapis\.com/i.test(config.connection?.endpoint||'')){
    const result=await trackedConnection(config.connection,()=>extractWithGemini(config.connection,bytes,mime,name,request));return result.text;
   }
   const reader=config.connection?.protocol==='cloudflare'?config.connection:config.connection?.allow_cloudflare_reader?config.reader_connection:null;
   if(!reader||!reader.enabled||!reader.real_data_authorized||reader.verified_revision!==reader.revision)throw Error('Configura y autoriza un lector de documentos probado.');
   const result=await trackedConnection(reader,async()=>({text:await extract({account:reader.account_id,token:reader.secret,bytes,mime,name,request})}));return result.text;
  };
  const activity={attemptedWrite:false};
  const aiZoneConfig=await loadAiZoneConfig(admin);
  const execute=createTools({client:scoped,admin,user,job,files:originals,authorize,delivery,readOriginal,request,activity,aiZoneConfig});
  // Supply the real contract before the first model call. A model must not
  // guess translated table names or infer its capabilities from old messages.
  const catalogue=await execute('catalogo',{});
  const content=agentRequest({current:job.source.body,history,requester:job.requested_email,identity:{name:aiZoneConfig?.identity_name||user.user_metadata?.full_name||config.connection?.name||'Totus IA',email:user.email,provider:config.connection?.protocol||'cloudflare'},documents:originals.map(f=>({id:f.id,name:f.original_name,text:f.text,reader:f.text_reader,sha256_verified:true})),catalogue});
  if(content.length>300000)throw Error('Los originales son demasiado largos para revisarlos completos juntos. Divide la petición.');
  const result=await runAgent({content,execute,authorize,reserve,verified,systemPrompt:aiZoneSystemPrompt(aiZoneConfig),onTrace:(event:any)=>console.info('totus_ai_tool',JSON.stringify({job:job.id,...event})),provider:(messages:any,tools:any,toolChoice:any)=>config.connection?trackedConnection(config.connection,()=>providerChat(config.connection,{messages,tools,toolChoice,request})):chat({account:config.account_id,token:config.token,messages,tools,toolChoice,request}) });await authorize();
  await safeRpc(admin,'totus_ai_usage_record',{p_input_tokens:Number(result.usage?.input_tokens||0),p_output_tokens:Number(result.usage?.output_tokens||0),p_is_tts:false});
  const simulations=result.simulations.length?'\n\nSimulaciones verificadas por Totus (sin guardar):\n'+result.simulations.map((v:any)=>'• '+v.procedure+' · total '+Number(v.total).toFixed(2)+' €').join('\n'):'';
  const evidence=result.verified.length?'\n\nGuardados verificados por Totus:\n'+result.verified.map((v:any)=>'• '+v.procedure+' · '+v.id).join('\n'):activity.attemptedWrite?'\n\nNo se ha confirmado ningún guardado en esta petición.':'';
  const sent=check(await scoped.rpc('totus_chat_command',{p_action:'send',p_data:{channel_id:job.source.channel_id,client_id:await actionUuid('reply:'+job.id),body:(deliveryReply(result.text,delivery.files)+simulations+evidence).slice(0,11900),expected_files:delivery.files.length}}));
  for(const [i,file] of delivery.files.entries()){
   await authorize('documentos','view');
   const uploaded=await uploadChatFile(file,{messageId:sent.id,clientId:await actionUuid('reply-file:'+job.id+':'+i),request:async(action:string,body:any)=>check(await scoped.functions.invoke('totus-onedrive',{body:{action,...body}})),fetchFile:request});
   const stored=check(await scoped.from('ops_chat_files').select('*').eq('id',uploaded.id).single());
   if(stored.message_id!==sent.id||stored.status!=='ready'||!stored.verified_at||stored.sha256!==await hash(new Uint8Array(await file.arrayBuffer())))throw Error('No se pudo verificar la entrega del adjunto.');
  }
  const reread=check(await scoped.from('ops_chat_messages').select('id,author_id,body').eq('id',sent.id).single());if(reread.author_id!==user.id)throw Error('La respuesta no pudo verificarse.');
  check(await admin.rpc('totus_ai_job_finish',{p_job:job.id,p_reply:sent.id}));return respond({ok:true,job:job.id,reply_id:sent.id});
 }catch(e){
  const message=e instanceof Error?e.message:'No se pudo completar la atención.';
  if(claimed&&admin){
   if(scoped?.auth){try{const sent=await scoped.rpc('totus_chat_command',{p_action:'send',p_data:{channel_id:job.source.channel_id,client_id:await actionUuid('error:'+job.id),body:'No he completado la petición: '+message+'\n'+(verified.length?'Guardados confirmados: '+verified.map(v=>v.procedure+' · '+v.id).join('; '):'No hay guardados confirmados.')+' Puede haber acciones incompletas; comprueba los registros antes de repetir.',expected_files:0}});await admin.rpc('totus_ai_job_finish',{p_job:job.id,p_reply:sent.data?.id||null,p_error:message});}catch{await admin.rpc('totus_ai_job_finish',{p_job:job.id,p_error:message});}}
  }
  return respond({error:message},claimed?400:inputSafeStatus(req));
 }finally{if(scoped)await scoped.auth.signOut({scope:'local'}).catch(()=>{});}
}
const inputSafeStatus=(_req:Request)=>400;
if(import.meta.main)Deno.serve(withApplicationCors((req:Request)=>handle(req)));
