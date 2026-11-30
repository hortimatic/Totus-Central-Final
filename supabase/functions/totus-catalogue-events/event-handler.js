import {boundedText} from '../totus-connections/transport.js';
import {catalogueEvent,catalogueEventScope,verifyCatalogueEvent} from '../../../src/catalogue-event-contract.js';
import {processCatalogueEvents} from './processor.js';
const result=r=>{if(r.error)throw Error(r.error.message);return r.data;};
export async function handleCatalogueEvent(req,{env,factory,request=fetch,background=promise=>promise,process=processCatalogueEvents}){
 const send=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(req.method!=='POST')return send({error:'Método no permitido.'},405);
 try{
  const url=env.get('SUPABASE_URL')||'';
  if(new URL(url).hostname!=='ltwfmhilbvpzqdgjhvjb.supabase.co')return send({error:'Destino no autorizado.'},403);
  const secret=JSON.parse(env.get('SUPABASE_SECRET_KEYS')||'{}').default||env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
  const admin=factory(url,secret,{auth:{persistSession:false,autoRefreshToken:false}}),raw=await boundedText(req,2048),input=JSON.parse(raw);
  if(input?.action==='process'){
   if(Object.keys(input).sort().join(',')!=='action,binding'||!/^[a-f0-9-]{36}$/i.test(input.binding))return send({error:'Solicitud no válida.'},400);
   if(result(await admin.rpc('totus_catalogue_worker_authorized',{p_token:req.headers.get('x-totus-worker')}))!==true)return send({error:'No autorizado.'},401);
   return send(await process(admin,input.binding,{request}));
  }
  const event=catalogueEvent(input),binding=result(await admin.rpc('totus_catalogue_event_context',{p_binding:event.subscription}));catalogueEventScope(event,binding);
  if(!await verifyCatalogueEvent(raw,req.headers.get('x-totus-signature'),binding.secret))return send({error:'No autorizado.'},401);
  const receipt=result(await admin.rpc('totus_catalogue_event_receive',{p_binding:event.subscription,p_product:event.product,p_revision:event.revision,p_mask:event.mask}));
  background(process(admin,event.subscription,{request}).catch(()=>{}));return send(receipt,202);
 }catch{return send({error:'No se ha aceptado el aviso del catálogo.'},400);}
}
