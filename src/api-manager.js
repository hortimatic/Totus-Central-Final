import {fieldHelp} from './components.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
import {API_PRESETS,managementApiPreset} from './api-presets.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
import {esc} from './utils.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
import {createSyncQueueGateway} from './central-product-sync-client.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
import {createSupplierB2BGateway} from './supplier-access.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
export const API_PROTOCOLS=[['http','API HTTP / REST'],['prestashop','PrestaShop'],['github','GitHub'],['cloudflare','Cloudflare Workers AI'],['openai_compatible','IA compatible con Chat Completions'],['anthropic','Claude / Anthropic'],['gemini','Google Gemini']];
const option=(v,label,current)=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(label)+'</option>';
export const apiManagerHtml=()=>'<article class="card card-pad" data-api-manager><div class="section-head"><div><h2>Conexiones externas y APIs</h2><p>Conecta tus tiendas online, asistentes de IA y proveedores de forma segura. Cada tarjeta muestra qué hace la conexión y si está lista para usarse.</p></div><div class="inline-actions"><button type="button" class="btn secondary" data-api="refresh">Actualizar</button><button type="button" class="btn primary" data-api="new">+ Nueva conexión</button></div></div><p role="status" data-api-status>Cargando conexiones…</p><section class="note" data-telegram-link hidden></section><section class="note" data-telegram-installer hidden></section><div data-api-list></div><div data-api-editor hidden></div><p class="small muted">Tus claves se guardan cifradas en el servidor y nunca vuelven al navegador.</p></article>';
export function createApiManager({rpc,invoke,telegramLink=null,telegramInstall=null,checkGeminiStatus=null,saveGeminiKey=null,saveGeminiInstructions=null,actor,allowed,confirm,onUsers=()=>{},onWebsites=async()=>{},onChat=async()=>{},stores=()=>[],drawers=()=>[],createStore=null,onOpenPrestashop=async()=>{},onOpenTpv=async()=>{}}){
 const queue=createSyncQueueGateway({rpc});
 const supplierGateway=createSupplierB2BGateway({rpc});
 let baseline='';
 const formState=()=>{const form=host?.querySelector('[data-api-form]');return form?JSON.stringify([...form.elements].filter(el=>el.name&&el.name!=='api_preset'&&!['button','submit'].includes(el.type)).map(el=>[el.name,el.type==='checkbox'?el.checked:el.name==='api_secret'?!!el.value:String(el.value)])):null;};
 const changed=()=>{const form=host?.querySelector('[data-api-form]');return !!host&&!host.hidden&&formState()!==null&&form?.dataset.touched==='1'&&formState()!==baseline;};
 let host=null,epoch=0,busy=false,dirty=false,editing=null,userDialog=null,storeDialog=null,connectorDialog=null,goLive=null,geminiStatus=null,b2bAccounts=[],queueStates=new Map(),data={connections:[],actors:[],websites:[],businesses:[]};
 const goLivePanel=()=>{if(!goLive)return '';const on=goLive.enabled,webs=(goLive.webs||[]).filter(w=>w.status==='active').map(w=>esc(w.name)+(w.includeInTotals?' · suma en totales':' · no suma en totales')).join('<br>');return '<section class="note api-golive-banner '+(on?'':'warn')+'" data-go-live><div class="api-golive-head"><div><h3>'+(on?'Tiendas en modo real (Producción ENCENDIDA)':'Tiendas en modo pruebas (Producción apagada)')+'</h3><p class="small">'+(on?'Las ventas y datos de las tiendas activas suman en Inicio y Fiscalidad, y el TPV las acepta.':'Mientras esté apagado, las tiendas no suman en los totales de Inicio ni Fiscalidad.')+'</p></div><span class="badge '+(on?'ok':'warn')+'">'+(on?'En vivo':'Pruebas')+'</span></div><p class="small">'+webs+'</p>'+((goLive.problems||[]).length&&!on?'<p class="small danger-text"><b>Pendiente antes de activar:</b><br>'+goLive.problems.map(esc).join('<br>')+'</p>':'')+'<div class="inline-actions"><button type="button" class="btn '+(on?'danger':'primary')+'" data-api="go-live-'+(on?'disable':'enable')+'" '+(!on&&!goLive.ready?'disabled data-keep-disabled':'')+'>'+(on?'Pasar a modo pruebas':'Activar modo producción')+'</button></div></section>';};
 let closeTelegramInstaller=()=>{};
 const dispose=()=>{epoch++;closeTelegramInstaller();closeTelegramInstaller=()=>{};host?.querySelector('[data-telegram-link]')?.replaceChildren();userDialog?.close();userDialog?.remove();userDialog=null;storeDialog?.close();storeDialog?.remove();storeDialog=null;connectorDialog?.close();connectorDialog?.remove();connectorDialog=null;const key=host?.querySelector('[name=api_secret]');if(key)key.value='';host=null;editing=null;dirty=false;busy=false;};
 const active=(el,generation,owner)=>host===el&&epoch===generation&&actor()===owner&&allowed()&&el.isConnected;
 const remaining=c=>Math.max(0,c.daily_limit-c.calls_today);
 const showProbeResult=(c,message)=>{
  const trigger=[...host.querySelectorAll('[data-api="test"][data-id]')].find(b=>b.dataset.id===c.id);
  const feedback=trigger?.closest('.api-connection-card')?.querySelector('[data-api-probe-result]');
  if(feedback){feedback.hidden=!message;feedback.textContent=message||'';}
 };
 const hints={max_output_tokens:'Máximo de tokens que puede generar la IA en una llamada. La prueba y el trabajo real usan este mismo valor. No es el saldo ni el límite diario de peticiones; debe ser compatible con el modelo.',name:'Nombre que reconocerás en la lista. No es la dirección del servicio.',endpoint:'Dirección de la API, nunca la consola de claves. En GitHub: https://api.github.com/repos/organizacion/repositorio; asigna esta conexión al mismo usuario técnico de la IA que vaya a leerlo.',model:'Identificador exacto de un modelo disponible para tu cuenta. No escribas el nombre de la web como modelo. Probar una clave no garantiza que todos los modelos estén disponibles.',api_secret:'Pega la clave únicamente aquí. Vacío conserva la clave cifrada existente. Nunca se muestra en el chat.',daily_limit:'Tope diario de peticiones que impone Totus, incluidas las pruebas. No es el saldo ni amplía la cuota del proveedor.',account_id:'Identificador de cuenta de Cloudflare, no el correo de acceso.',auth_header:'Nombre de la cabecera que exige el servicio, por ejemplo X-API-Key.'};
 const field=(label,name,value='',type='text',attrs='')=>'<label>'+esc(label)+fieldHelp(label,hints[name]||'')+'<input aria-label="'+esc(label)+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
 const button=(text,action,c,kind='secondary')=>'<button type="button" class="btn '+kind+'" data-api="'+action+'"'+(c?' data-id="'+esc(c.id)+'"':'')+'>'+esc(text)+'</button>';
 const webInfo=c=>{
  const web=(data.websites||[]).find(w=>w.connection_id===c.id);
  const key=c.website_key||web?.key||'';
  const status=c.website_status||web?.status||'';
  const businessId=c.business_id||web?.business_id||null;
  const storeList=data.businesses?.length?data.businesses:stores();
  const businessName=c.business_name||storeList.find(s=>s.id===businessId)?.name||'';
  const drawersCount=Number.isFinite(c.drawers_count)?c.drawers_count:(businessId?drawers().filter(d=>d.store_id===businessId&&d.active!==false).length:0);
  return {web,key,status,businessId,businessName,drawersCount};
 };
 const readConnectorStatus=store=>Promise.all([
  rpc('totus_catalogue_notifications',{p_store:store,p_action:'status'}),
  rpc('totus_prestashop_connector_config',{p_store:store,p_action:'get'})
 ]);
 const queueStores=conns=>[...new Map(conns.filter(c=>c.protocol==='prestashop'&&c.enabled&&!c.disconnected_at)
  .map(c=>[c,webInfo(c)]).filter(([,web])=>web.businessId&&web.status==='active')
  .map(([c,web])=>[web.businessId,c])).entries()];
 function renderQueues(conns){
  const rows=queueStores(conns).map(([store,connection])=>{
   const state=queueStates.get(store);
   const counts=state?.status==='fulfilled'
    ?[[state.value[0],'Avisos de la web'],[state.value[1]?.queue,'Productos'],[state.value[1]?.directoryQueue,'Directorio']].map(([q,label])=>{
     const count=fields=>fields.reduce((n,key)=>n+(Number(q?.[key])||0),0);
     return esc(label)+': '+(q?count(['pending'])+' pendientes · '+count(['failed','conflict','conflicts','uncertain','needsConfiguration'])+' por revisar':'sin datos');
    }).join('<br>')
    :state?.status==='rejected'?'No se pudo consultar la cola.':'Consultando colas…';
   return '<div class="api-connection-card"><strong>'+esc(connection.name)+'</strong><p class="small">'+counts+'</p>'+
    button('Ver detalle de las colas','connector-config',connection)+'</div>';
  });
  return rows.length?'<section class="stack" aria-label="Colas de sincronización"><h3>Colas de sincronización</h3><div class="api-connection-list">'+rows.join('')+'</div></section>':'';
 }
  const importerModeBlock=c=>{if(!saveGeminiInstructions)return '';const inst=String(geminiStatus?.instructions||'');const model=geminiStatus?.model||c.model||'gemini-3.5-flash-lite';return '<details class="api-b2b-list" style="margin-top:12px" data-gemini-importer-mode><summary class="btn secondary">Modo Importador de Productos · '+esc(model)+'</summary><div class="stack" style="margin-top:10px"><p class="small muted">Usa esta misma conexión, clave, modelo y límites diarios de llamadas y gasto para redactar descripciones, SEO, medidas, marca y categorías al importar URLs.</p><div class="api-inline-block"><label>Instrucciones fijas para redactar productos</label><textarea data-gemini-instructions rows="4" placeholder="Ej.: Redacta siempre en español de España; líquidos de 10ml peso 0.03 kg y 3x3x8 cm; incluye advertencia TPD si lleva nicotina.">'+esc(inst)+'</textarea><div class="api-inline-actions"><button type="button" class="btn secondary" data-api="save-gemini-instructions">Guardar instrucciones</button></div></div><p class="small" role="status" aria-live="polite" data-gemini-probe-result hidden></p></div></details>';};
  const b2bCard=()=>{const rows=(b2bAccounts||[]).map(a=>'<div class="api-b2b-row"><div><b>'+esc(a.label||a.domain)+'</b> · <span class="small">'+esc(a.username)+'</span><div class="small muted">'+esc(a.login_url)+'</div></div><button type="button" class="btn secondary" data-api="delete-b2b-account" data-domain="'+esc(a.domain)+'">Eliminar</button></div>').join('');return '<section class="api-connection-card" data-b2b-card><div class="section-head"><div><h3>Accesos B2B de proveedores</h3><p class="small muted">Entra con tu cuenta de mayorista al importar productos</p></div><span class="badge '+(b2bAccounts.length?'ok':'info')+'">'+(b2bAccounts.length?b2bAccounts.length+' guardado(s)':'Sin accesos')+'</span></div><p class="small">Guarda aquí tu usuario y contraseña de proveedores (como Vaperalia) para leer tarifas privadas al importar por URL.</p>'+(rows?'<details class="api-b2b-list"><summary class="btn secondary">Ver cuentas B2B guardadas ('+b2bAccounts.length+')</summary><div class="api-b2b-scroll">'+rows+'</div></details>':'')+'<div class="api-b2b-form"><input type="text" data-b2b-domain placeholder="Dominio (ej. vaperalia.es)"><input type="url" data-b2b-login placeholder="URL de acceso (ej. https://vaperalia.es/iniciar-sesion)"><input type="text" data-b2b-user autocomplete="username" placeholder="Usuario / Email del proveedor"><input type="password" data-b2b-pass autocomplete="current-password" placeholder="Contraseña"></div><div class="api-connection-actions"><button type="button" class="btn primary" data-api="save-b2b-account">Guardar acceso B2B</button><button type="button" class="btn secondary" data-api="import-b2b-csv">Importar CSV de Chrome</button><input type="file" accept=".csv,text/csv" data-b2b-csv hidden></div><p class="small" role="status" aria-live="polite" data-b2b-result hidden></p></section>';};
  function paint(){
   const list=host.querySelector('[data-api-list]');
   const renderConn=c=>{const ps=c.protocol==='prestashop';const wi=ps?webInfo(c):null;const okConn=c.enabled&&c.verified_revision===c.revision&&!c.disconnected_at&&!managementApiPreset(c.endpoint);const pillTone=c.disconnected_at?'warn':okConn?'ok':c.enabled?'info':'warn';const isMainAi=!ps&&(data.active_ai_connection===c.id||['gemini','openai_compatible'].includes(c.protocol));return '<section class="api-connection-card"><div class="section-head"><div><h3>'+esc(c.name)+'</h3><p class="small muted">'+esc(API_PROTOCOLS.find(p=>p[0]===c.protocol)?.[1]||c.protocol)+'</p></div><span class="badge '+pillTone+'">'+(c.disconnected_at?'Desconectada':managementApiPreset(c.endpoint)?'Revisar dirección':c.enabled?'Activada':'Desactivada')+'</span></div><dl class="api-connection-facts"><div><dt>Qué hace</dt><dd>'+(ps?(wi.key?(wi.status==='active'?'Tienda conectada y activa':'Web '+wi.status):'Pendiente de vincular a tienda'):data.active_ai_connection===c.id&&c.enabled?'Responde en Chat, Burbuja, Zona IA e Importador de Productos':data.reader_connection===c.id&&c.enabled?'Lee PDF e imágenes':'Disponible para configurar')+'</dd></div><div><dt>Estado de prueba</dt><dd>'+(managementApiPreset(c.endpoint)?'Falta la dirección real de la API':(c.auth_kind==='none'||c.configured)?(c.verified_revision===c.revision?'Comprobada y lista':'Falta pulsar «Probar»'):'Falta guardar la clave')+'</dd></div>'+(ps?'<div><dt>Tienda y cajas</dt><dd>'+(wi.businessName?esc(wi.businessName)+' · '+wi.drawersCount+' caja(s)':'Sin establecimiento asignado')+'</dd></div>':'<div><dt>Cuenta vinculada</dt><dd>'+esc(data.actors.find(a=>a.email===c.actor_email)?.name||c.actor_email||'Sin asignar')+'</dd></div><div><dt>Lectura de PDF e imágenes'+fieldHelp('Lectura de PDF e imágenes','Cloudflare puede leer PDF e imágenes para otras IA si lo autorizas en Configurar.')+'</dt><dd>'+(c.protocol==='cloudflare'?'Lector disponible':c.allow_cloudflare_reader?'Usa lector de Cloudflare':'No activado')+'</dd></div>')+'<div><dt>Dirección o modelo</dt><dd>'+esc(c.model||c.endpoint||c.protocol)+'</dd></div><div><dt>Uso de hoy'+fieldHelp('Uso de hoy','Llamadas registradas hoy por Totus frente al límite diario configurado.')+'</dt><dd>'+(ps?c.calls_today+' consultas hoy':c.calls_today+' de '+c.daily_limit+' (quedan '+remaining(c)+')')+'</dd></div>'+(ps?'':'<div><dt>Texto procesado hoy</dt><dd>'+((c.input_tokens==null&&c.output_tokens==null)?'Sin datos':esc(c.input_tokens??'—')+' entrada · '+esc(c.output_tokens??'—')+' salida')+'</dd></div>')+'</dl><div class="api-connection-actions">'+button('Configurar','edit',c)+button('Probar','test',c)+button('Duplicar','duplicate',c)+button(c.disconnected_at?'Reconectar':c.enabled?'Desactivar':'Activar',c.disconnected_at?'reconnect':c.enabled?'disable':'activate',c)+(['cloudflare','openai_compatible','anthropic','gemini'].includes(c.protocol)?(c.enabled&&c.verified_revision===c.revision?button('Abrir chat','open_chat',c):'')+button('Usar por defecto','use_ai',c):'')+(c.protocol==='cloudflare'?button('Usar para leer PDF e imágenes','use_reader',c):'')+(ps?((!c.disconnected_at?button('Establecimiento y cajas','bind-store',c)+(c.enabled&&wi.key?button('Conector PrestaShop','connector-config',c,'primary')+button('Ver catálogo en Productos','open-prestashop',c)+button('Configurar TPV','open-tpv',c):''):'')+(!c.disconnected_at?button('Desconectar y conservar datos','disconnect',c):'')+button('Limpiar o eliminar datos…','cleanup-info',c)):button('Eliminar','delete',c,'danger'))+'</div><p class="small" role="status" aria-live="polite" data-api-probe-result hidden></p>'+(isMainAi?importerModeBlock(c):'')+'</section>';};
   const storeConns=data.connections.filter(c=>c.protocol==='prestashop');
   const aiConns=data.connections.filter(c=>['cloudflare','openai_compatible','anthropic','gemini'].includes(c.protocol));
   const otherConns=data.connections.filter(c=>!['prestashop','cloudflare','openai_compatible','anthropic','gemini'].includes(c.protocol));
   const aiBlock=aiConns.length?'<div class="stack" style="margin-top:16px"><div><h3>Inteligencia Artificial (Única IA)</h3><p class="small muted">Una sola conexión, una sola clave y un solo modelo para chat, burbuja, Zona IA e Importador de Productos.</p></div><div class="api-connection-list">'+aiConns.map(renderConn).join('')+'</div></div>':'';
   const storesBlock=storeConns.length?'<div class="stack" style="margin-top:16px"><div><h3>Tiendas online (PrestaShop)</h3><p class="small muted">Conexiones con tus webs para sincronizar catálogo, stock, pedidos y TPV.</p></div><div class="api-connection-list">'+storeConns.map(renderConn).join('')+'</div></div>':'';
   const otherBlock='<div class="stack" style="margin-top:16px"><div><h3>Proveedores B2B y otras integraciones</h3><p class="small muted">Accesos mayoristas para importar productos por URL y conexiones HTTP/GitHub.</p></div><div class="api-connection-list">'+otherConns.map(renderConn).join('')+b2bCard()+'</div></div>';
   list.innerHTML=goLivePanel()+((data.connections.length||checkGeminiStatus)?(renderQueues(storeConns)+aiBlock+storesBlock+otherBlock):'<div class="empty"><strong>Sin conexiones guardadas</strong><span>Pulsa «+ Nueva conexión» para conectar tu primera tienda o servicio.</span></div>');
  for(const pending of data.pending_users||[]){const item=document.createElement('p');item.className='note';item.append(document.createTextNode('Usuario pendiente: '+pending.name+' · '));const resume=document.createElement('button');resume.type='button';resume.className='btn secondary';resume.dataset.api='resume-user';resume.dataset.id=pending.id;resume.textContent='Completar creación';item.append(resume);list.append(item);}
 }
 function showForm(row=null){
  editing=row||{id:crypto.randomUUID(),revision:null};const c=row||{protocol:'http',auth_kind:'bearer',daily_limit:30,max_output_tokens:2048,actor_email:''};
  host.querySelector('[data-api-list]').hidden=true;const editor=host.querySelector('[data-api-editor]');editor.hidden=false;
  editor.innerHTML='<form data-api-form><div class="record-toolbar"><div><button type="button" class="btn link" data-api="cancel">← Volver a conexiones</button><h3>'+esc(row?'Configurar '+c.name:'Nueva conexión')+'</h3></div></div><div class="note"><div class="api-preset-controls"><label class="field">Configuración rápida<select name="api_preset"><option value="">Personalizada</option>'+API_PRESETS.map(p=>option(p.id,p.label,(managementApiPreset(c.endpoint)||API_PRESETS.find(p=>p.endpoint.replace(/\/$/,'')===String(c.endpoint||'').replace(/\/$/,'')))?.id)).join('')+'</select></label>'+button('Aplicar datos del proveedor','apply-preset')+'</div><p class="small">Completa la dirección y propone un modelo editable. Conserva la clave guardada; confirma tu cuota y prueba antes de activar.</p><div data-provider-guide class="small"></div></div><div class="form-grid">'+field('Nombre de la conexión','name',c.name||'','text','required maxlength="120"')+'<label>Tipo de conexión'+fieldHelp('Tipo de conexión','Una IA necesita un protocolo de generación compatible. HTTP comprueba un servicio, pero no convierte una web en un asistente.')+'<select name="protocol">'+API_PROTOCOLS.map(([v,l])=>option(v,l,c.protocol)).join('')+'</select></label><label>Usuario asignado'+fieldHelp('Usuario asignado','Identidad de Totus que firma las respuestas y acciones de esta conexión. Usa una cuenta técnica creada aquí; conserva los permisos que le asignes. Invítala a los canales donde vaya a trabajar.')+'<select name="actor_email" required>'+option('','Elige el usuario de esta conexión',c.actor_email)+option('__new__','Crear usuario propio automáticamente',c.actor_email)+data.actors.map(a=>option(a.email,(a.name||a.email)+' · '+a.role+(a.technical_ready===false?' · cuenta manual':''),c.actor_email)).join('')+'</select></label><div class="api-user-help"><label data-auto-role>Permisos del nuevo usuario<select name="actor_role">'+(data.roles||[{code:'admin',name:'Administración'}]).map(r=>option(r.code,r.name,'admin')).join('')+'</select></label><p>Para atención automática asigna una cuenta propia a esta conexión o elige «Crear usuario propio automáticamente». Sus permisos se gestionan en Administración.</p>'+button('Crear usuario de conexión','create-user')+button('Gestionar usuarios y permisos','users')+'</div>'+field('Dirección base HTTPS','endpoint',c.endpoint||'','url','placeholder="https://servicio.example/api"')+field('Modelo de IA','model',c.model||'','text','maxlength="200" placeholder="Identificador del proveedor"')+field('Máximo de tokens por respuesta','max_output_tokens',c.max_output_tokens??(/api.groq.com|openrouter.ai/.test(c.endpoint||'')?1024:8192),'number','min="64" max="32768" step="1" required')+field('Account ID · solo Cloudflare','account_id',c.account_id||'','text','maxlength="32"')+'<label>Autenticación'+fieldHelp('Autenticación','Método exigido por el proveedor. Los proveedores compatibles suelen usar Token Bearer; la configuración rápida lo prepara.')+'<select name="auth_kind">'+[['none','Sin clave'],['bearer','Token Bearer'],['basic','Basic (usuario:contraseña)'],['header','Cabecera privada']].map(([v,l])=>option(v,l,c.auth_kind)).join('')+'</select></label>'+field('Nombre de cabecera · si procede','auth_header',c.auth_header||'','text','placeholder="X-API-Key"')+field('Clave privada · vacía conserva la guardada','api_secret','','password','autocomplete="new-password" data-draft-ignore')+field('Límite local de peticiones por día','daily_limit',c.daily_limit,'number','min="1" step="1" required')+'<label class="wide check-field"><input type="checkbox" name="free_confirmed" '+(c.free_confirmed?'checked':'')+'>He comprobado que usaré cuota gratuita o incluida, sin activar pagos ni alternativas automáticas.</label><label class="wide check-field"><input type="checkbox" name="real_data_authorized" '+(c.real_data_authorized?'checked':'')+'>Autorizo el tratamiento de los datos que enviemos expresamente a este proveedor.</label><label class="wide check-field"><input type="checkbox" name="allow_cloudflare_reader" '+(c.allow_cloudflare_reader?'checked':'')+'>Permitir el lector de Cloudflare configurado para los PDF e imágenes de esta conexión.</label></div><p class="note">La prueba envía un mensaje ficticio a las IA o hace una lectura de comprobación de la API. No registra gastos ni modifica datos. Para IA compatible indica la dirección base, por ejemplo terminada en /v1; para PrestaShop, su ruta /api y la clave de servicio.</p><div class="form-actions"><button class="btn primary" type="submit">Guardar conexión</button>'+button('Cancelar','cancel')+'</div></form>';
  const form=editor.querySelector('form');const adjust=()=>{const selectedPreset=API_PRESETS.find(p=>p.id===form.elements.api_preset.value);form.querySelector('[data-provider-guide]').innerHTML=selectedPreset?'<a target="_blank" rel="noopener noreferrer" href="'+esc(selectedPreset.docs)+'">Abrir documentación oficial de '+esc(selectedPreset.label)+'</a><p>Usa la dirección de API indicada en esa documentación y un identificador exacto de modelo disponible en tu cuenta. «Aplicar datos del proveedor» prepara ambos campos; después guarda y prueba. El panel de claves o de administración no es la dirección base.</p>':'<p>Proveedor personalizado: abre su documentación oficial y busca «API», «OpenAI compatible» o «Chat Completions». Copia la Base URL y el Model ID. Elige el protocolo que documente; una web o el nombre de la empresa no identifica un modelo. Si usa un protocolo admitido no necesitas cambiar código.</p>';const protocol=form.elements.protocol.value;form.querySelector('[data-auto-role]').hidden=form.elements.actor_email.value!=='__new__';const ai=['cloudflare','openai_compatible','anthropic','gemini'].includes(protocol);const service=protocol==='prestashop';form.querySelector('.api-preset-controls').closest('.note').hidden=protocol!=='openai_compatible';for(const name of ['daily_limit','free_confirmed','allow_cloudflare_reader'])form.elements[name].closest('label').hidden=service;form.elements.daily_limit.required=!service;if(service){if(form.dataset.prevFree===undefined)form.dataset.prevFree=form.elements.free_confirmed.checked?'1':'0';form.elements.free_confirmed.checked=true;form.elements.allow_cloudflare_reader.checked=false;}else if(form.dataset.prevFree!==undefined){form.elements.free_confirmed.checked=form.dataset.prevFree==='1';delete form.dataset.prevFree;}form.elements.actor_email.closest('label').hidden=!ai;form.elements.actor_email.required=ai;form.querySelector('.api-user-help').hidden=!ai;for(const [name,visible] of [['endpoint',['http','prestashop','openai_compatible','github'].includes(protocol)],['model',ai],['max_output_tokens',ai],['account_id',protocol==='cloudflare'],['auth_kind',['http','openai_compatible'].includes(protocol)],['auth_header',['http','openai_compatible'].includes(protocol)&&form.elements.auth_kind.value==='header']])form.elements[name].closest('label').hidden=!visible;if(protocol==='cloudflare'&&!form.elements.model.value)form.elements.model.value='@cf/mistralai/mistral-small-3.1-24b-instruct';else if(protocol!=='cloudflare'&&form.elements.model.value.startsWith('@cf/'))form.elements.model.value='';form.elements.endpoint.placeholder=protocol==='prestashop'?'https://tutienda.com/api':protocol==='openai_compatible'?'https://api.proveedor.com/v1':protocol==='github'?'https://api.github.com/repos/organizacion/repositorio':'https://servicio.example/api';const lastProtocol=form.dataset.lastProto;if(['http','openai_compatible'].includes(protocol)&&lastProtocol&&!['http','openai_compatible'].includes(lastProtocol))form.elements.auth_kind.value='bearer';form.dataset.lastProto=protocol;if(!['http','openai_compatible'].includes(protocol))form.elements.auth_kind.value=protocol==='prestashop'?'basic':'bearer';for(const name of ['endpoint','model','account_id'])form.elements[name].required=!form.elements[name].closest('label').hidden;form.elements.api_secret.required=form.elements.auth_kind.value!=='none'&&!row?.configured;};adjust();form.onchange=adjust;
  dirty=false;baseline=formState();form.oninput=e=>{if(e?.target?.name!=='protocol')form.dataset.touched='1';dirty=changed();};form.elements.name.focus();
 }
 function closeEditor(){host.querySelector('[name=api_secret]')?.setAttribute('value','');const key=host.querySelector('[name=api_secret]');if(key)key.value='';host.querySelector('[data-api-editor]').replaceChildren();host.querySelector('[data-api-editor]').hidden=true;host.querySelector('[data-api-list]').hidden=false;editing=null;dirty=false;}
 async function mount(element){
  dispose();if(!element)return;if(!allowed()){element.hidden=true;return;}element.hidden=false;host=element;const generation=epoch,owner=actor(),current=()=>active(element,generation,owner),status=element.querySelector('[data-api-status]');
  const telegram=element.querySelector('[data-telegram-link]');
  if(telegram&&telegramLink){
   void mountTelegramLink(telegram,telegramLink,current);
  }
  const installer=element.querySelector('[data-telegram-installer]');
  if(installer&&telegramInstall){
   closeTelegramInstaller=mountTelegramInstaller(installer,telegramInstall,current);
  }
  const run=async action=>{if(busy||!current())return;busy=true;element.querySelectorAll('button,input,select').forEach(e=>e.disabled=true);try{await action();}catch(e){if(current())status.textContent=e.message||String(e);}finally{if(current()){busy=false;element.querySelectorAll('button,input,select').forEach(e=>{e.disabled=e.hasAttribute('data-keep-disabled');});}}};
  const loadWebMeta=async()=>{
   const [regRes,liveRes,gemRes,b2bRes]=await Promise.allSettled([rpc('totus_websites',{p_action:'manage'}),rpc('totus_go_live',{p_action:'status'}),checkGeminiStatus?checkGeminiStatus():Promise.resolve(null),supplierGateway.accounts()]);
   const websites=regRes.status==='fulfilled'?(regRes.value?.websites||[]):(data.websites||[]);
   const businesses=regRes.status==='fulfilled'?(regRes.value?.businesses||data.businesses||[]):(data.businesses||[]);
   data.websites=websites;data.businesses=businesses;
   goLive=liveRes.status==='fulfilled'?liveRes.value:null;
   geminiStatus=gemRes.status==='fulfilled'?gemRes.value:{configured:false};
   b2bAccounts=b2bRes.status==='fulfilled'?(b2bRes.value?.accounts||[]):b2bAccounts;
   return {websites,businesses};
  };
  const syncWebsiteRegistration=async conn=>{
   if(!conn||conn.protocol!=='prestashop'||!/\/api\/?$/i.test(conn.endpoint||''))return;
   const reg=await rpc('totus_websites',{p_action:'manage'});
   const existing=(reg?.websites||[]).find(w=>w.connection_id===conn.id);
   const nextStatus=existing?.status==='retired'?'retired':(conn.enabled?'active':'disabled');
   await rpc('totus_websites',{p_action:'save',p_data:{
    key:existing?.key||('web-'+conn.id),
    connection_id:conn.id,
    name:(conn.name||'Tienda PrestaShop').slice(0,100),
    status:nextStatus,
    include_in_totals:existing?.include_in_totals??false,
    business_id:existing?.business_id||null,
    ...(existing?{expected_revision:existing.revision}:{})
   }});
  };
  const refresh=async()=>{const [next,meta]=await Promise.all([rpc('totus_api_manager',{}),loadWebMeta()]);if(!current())return;data={...next,websites:meta.websites,businesses:meta.businesses};const queueKeys=queueStores(data.connections).map(([store])=>store);const queues=await Promise.allSettled(queueKeys.map(readConnectorStatus));if(!current())return;queueStates=new Map(queueKeys.map((store,index)=>[store,queues[index]]));paint();status.textContent=data.connections.length+' conexiones guardadas.';};
  element.onsubmit=e=>{if(!e.target.matches('[data-api-form]'))return;e.preventDefault();const form=e.target,values=new FormData(form),payload={};for(const k of ['name','protocol','endpoint','auth_kind','auth_header','model','account_id','actor_email'])payload[k]=String(values.get(k)||'').trim();payload.daily_limit=Number(values.get('daily_limit'));payload.max_output_tokens=Number(values.get('max_output_tokens'));for(const k of ['free_confirmed','real_data_authorized','allow_cloudflare_reader'])payload[k]=values.has(k);if(editing?.id){payload.id=editing.id;payload.expected_revision=editing.revision;}const secret=String(values.get('api_secret')||'')||null;void run(async()=>{if(['cloudflare','openai_compatible','anthropic','gemini'].includes(payload.protocol)&&payload.actor_email!=='__new__'&&data.actors.find(a=>a.email===payload.actor_email)?.technical_ready===false)throw Error('Para atención automática crea o selecciona un usuario técnico propio. La contraseña de una cuenta manual no se reutiliza.');if(payload.protocol==='cloudflare'&&!/^[a-f0-9]{32}$/.test(payload.account_id))throw Error('El Account ID de Cloudflare debe tener 32 caracteres hexadecimales.');if(payload.endpoint){const address=new URL(payload.endpoint);if(address.protocol!=='https:'||address.username||address.password||address.hash||[...address.searchParams.keys()].some(k=>/key|token|secret|password/i.test(k)))throw Error('Usa la dirección HTTPS de la API y guarda la clave únicamente en su campo privado.');if(managementApiPreset(payload.endpoint))throw Error('Has indicado una consola de claves. Aplica los datos del proveedor antes de guardar.');if(payload.protocol==='prestashop'){const basePath=address.pathname.replace(/\/+$/,'');if(!basePath)payload.endpoint=address.origin+'/api';else if(basePath==='/api')payload.endpoint=address.origin+'/api';else throw Error('Para PrestaShop indica la dirección raíz de la tienda o terminada en /api (ej. https://tutienda.com/api).');if(!/^https:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?\/api$/.test(payload.endpoint))throw Error('La dirección de PrestaShop debe ser HTTPS válida y terminar en /api.');}}if(payload.protocol==='prestashop')payload.actor_email='';if(payload.actor_email==='__new__'){const prepared=await invoke({action:'create_actor',request_id:editing.id,name:payload.name,role:String(values.get('actor_role')||'admin')});if(!current())return;payload.actor_email=prepared.actor.email;data.actors.push({...prepared.actor,technical_ready:true});form.elements.actor_email.innerHTML=option('__new__','Crear usuario propio automáticamente','')+data.actors.map(a=>option(a.email,(a.name||a.email)+' · '+a.role,payload.actor_email)).join('');status.textContent='Usuario propio creado. Guardando su conexión…';}const next=await rpc('totus_api_manager',{p_action:'save',p_data:payload,p_secret:secret});if(!current())return;data=next;if(payload.protocol==='prestashop'){const saved=data.connections?.find(x=>x.id===(data.changed_id||editing?.id));if(saved)await syncWebsiteRegistration(saved);await loadWebMeta();await onWebsites();}if(!current())return;closeEditor();paint();status.textContent='Conexión guardada. Prueba el proveedor antes de activarlo.';});};
  element.onchange=ev=>{
   const fileInp=ev.target.closest('[data-b2b-csv]');
   if(!fileInp||!fileInp.files?.[0])return;
   const file=fileInp.files[0];
   void run(async()=>{
    const fb=host.querySelector('[data-b2b-result]');
    if(fb){fb.hidden=false;fb.textContent='Analizando CSV y filtrando únicamente proveedores B2B…';}
    const text=await file.text();
    const lines=text.split(/\r?\n/).filter(Boolean);
    const parseRow=line=>{const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(ch===','&&!q){out.push(cur);cur='';}else cur+=ch;}out.push(cur);return out;};
    const hdr=parseRow(lines[0]||'').map(s=>s.trim().toLowerCase());
    const ui=hdr.indexOf('url'),ni=hdr.indexOf('name'),usi=hdr.indexOf('username'),pi=hdr.indexOf('password');
    if(ui<0||usi<0||pi<0){if(fb){fb.hidden=false;fb.textContent='CSV no reconocido (faltan columnas url, username, password).';}return;}
    const supRx=/vaperalia|hortitec|plantasur|hemptrading|gardenseed|1001cachimbas|chameleonhookah|coldsmoke|eciglogistica|fagon|fuzioncompany|inciensosalpormayor|lacapsula|leaflife|logistichookah|multi-i|naturalsystems|oil4vap|algarix|shishalogic|sweetseeds|tcisite|vaperdistribution|vapeodistro|zuloshishas|tiendasmayoristas/i;
    const loginScore=u=>/autenticacion|iniciar-sesion|inicio-sesion|login|logon|my-account|acceso|user|cuenta/i.test(u)?2:(/registro|signup|reset/i.test(u)?-1:1);
    const bestByDomain=new Map();
    for(let r=1;r<lines.length;r++){
     const cols=parseRow(lines[r]);
     const rawUrl=(cols[ui]||'').trim(),user=(cols[usi]||'').trim(),pass=(cols[pi]||''),label=(cols[ni]||'').trim();
     if(!/^https:\/\//i.test(rawUrl)||!user||!pass)continue;
     let hostName='';try{hostName=new URL(rawUrl).hostname.replace(/^www\./,'').toLowerCase();}catch{continue;}
     if(!supRx.test(hostName)&&!supRx.test(label))continue;
     const baseScore=loginScore(rawUrl);
     if(baseScore<0)continue;
     const score=baseScore+(/\S+@\S+\.\S+/.test(user)?10:0);
     const prev=bestByDomain.get(hostName);
     if(!prev||score>prev.score)bestByDomain.set(hostName,{domain:hostName,login_url:rawUrl,label:hostName,username:user,password:pass,score});
    }
    let savedCount=0;
    for(const item of bestByDomain.values()){
     try{await supplierGateway.saveAccount({p_domain:item.domain,p_login_url:item.login_url,p_label:item.label,p_username:item.username,p_password:item.password});savedCount++;}catch{}
    }
    const listRes=await supplierGateway.accounts();
    b2bAccounts=listRes?.accounts||[];
    if(!current())return;
    paint();
    const fb2=host.querySelector('[data-b2b-result]');
    if(fb2){fb2.hidden=false;fb2.textContent='Importados '+savedCount+' accesos B2B de proveedores cifrados en Vault.';}
   });
  };
  element.onclick=e=>{const el=e.target.closest('[data-api]');if(!el||busy)return;const action=el.dataset.api,c=data.connections.find(c=>c.id===el.dataset.id);
   if(action==='apply-preset'){const form=element.querySelector('[data-api-form]'),preset=API_PRESETS.find(p=>p.id===form.elements.api_preset.value);if(!preset){status.textContent='Elige un proveedor para aplicar sus datos.';return;}form.elements.protocol.value='openai_compatible';form.elements.endpoint.value=preset.endpoint;form.elements.model.value=preset.model;form.elements.auth_kind.value='bearer';form.dispatchEvent(new Event('change',{bubbles:true}));dirty=true;status.textContent='Datos de '+preset.label+' preparados. Comprueba el modelo y guarda; no se ha activado la conexión.';return;}
   if(action==='create-user'||action==='resume-user'){
    if(userDialog)return;const pending=(data.pending_users||[]).find(p=>p.id===el.dataset.id),requestId=pending?.id||crypto.randomUUID(),d=document.createElement('dialog');userDialog=d;d.className='api-user-dialog';d.innerHTML='<form><h3>Usuario propio de la conexión</h3><p>Tendrá una cuenta de Totus Central con el rol que elijas. Su credencial se guarda en el servidor; no usa ni cambia la contraseña de una persona.</p>'+field('Nombre','actor_name',pending?.name||'Totus IA · conexión','text','required maxlength="120"')+'<label>Rol<select name="actor_role">'+(data.roles||[{code:'admin',name:'Administración'}]).map(r=>option(r.code,r.name,pending?.role||'admin')).join('')+'</select></label><div class="form-actions"><button class="btn primary" type="submit">Crear usuario</button><button class="btn secondary" type="button" data-close-actor>Cancelar</button></div><p data-actor-status role="status"></p></form>';element.append(d);if(pending){d.querySelector('[name=actor_name]').readOnly=true;d.querySelector('[name=actor_role]').disabled=true;}d.showModal();const close=()=>{d.close();d.remove();if(userDialog===d)userDialog=null;};d.querySelector('[data-close-actor]').onclick=close;d.addEventListener('cancel',e=>{if(busy)e.preventDefault();else close();});
    d.querySelector('form').onsubmit=e=>{e.preventDefault();e.stopPropagation();const f=e.currentTarget,name=pending?.name||f.elements.actor_name.value.trim(),role=pending?.role||f.elements.actor_role.value;void run(async()=>{try{const result=await invoke({action:'create_actor',request_id:requestId,name,role});if(!current())return;data=await rpc('totus_api_manager',{});if(!current())return;const select=element.querySelector('[data-api-form] [name=actor_email]');if(select){select.innerHTML=data.actors.map(a=>option(a.email,(a.name||a.email)+' · '+a.role+(a.technical_ready===false?' · cuenta manual':''),result.actor.email)).join('');dirty=true;}else paint();close();status.textContent='Usuario técnico creado. Puedes ajustar todos sus privilegios en Administración → Usuarios.';}catch(e){if(current())d.querySelector('[data-actor-status]').textContent=e.message;throw e;}});};return;
   }
   void run(async()=>{
    if(['new','edit','refresh','cancel','users'].includes(action)){
     if(changed()&&!await confirm('¿Descartar los cambios de esta conexión?'))return;if(!current())return;
     if(action==='new'||action==='edit')showForm(action==='edit'?c:null);else if(action==='cancel')closeEditor();else if(action==='users'){dirty=false;onUsers();}else{closeEditor();await refresh();}return;
    }
    if(action==='import-b2b-csv'){
     const fileInp=host.querySelector('[data-b2b-csv]');
     if(fileInp){fileInp.value='';fileInp.click();}
     return;
    }
    if(action==='save-b2b-account'){
     const p_domain=String(host.querySelector('[data-b2b-domain]')?.value||'').trim();
     const p_login_url=String(host.querySelector('[data-b2b-login]')?.value||'').trim();
     const p_username=String(host.querySelector('[data-b2b-user]')?.value||'').trim();
     const p_password=String(host.querySelector('[data-b2b-pass]')?.value||'');
     const fb=host.querySelector('[data-b2b-result]');
     if(!p_domain||!p_username){if(fb){fb.hidden=false;fb.textContent='Indica al menos el dominio y tu usuario/email.';}return;}
     if(fb){fb.hidden=false;fb.textContent='Guardando acceso B2B cifrado en el servidor…';}
     await supplierGateway.saveAccount({p_domain,p_login_url,p_label:p_domain,p_username,p_password});
     const listRes=await supplierGateway.accounts();
     b2bAccounts=listRes?.accounts||[];
     if(!current())return;
     paint();
     const fb2=host.querySelector('[data-b2b-result]');
     if(fb2){fb2.hidden=false;fb2.textContent='Acceso B2B guardado en Vault para '+p_domain+'. Al importar URLs de este proveedor Totus iniciará sesión automáticamente.';}
     return;
    }
    if(action==='delete-b2b-account'){
     const dom=el.dataset.domain||'';
     if(!dom)return;
     await supplierGateway.removeAccount(dom);
     const listRes=await supplierGateway.accounts();
     b2bAccounts=listRes?.accounts||[];
     if(!current())return;
     paint();
     return;
    }
    if(action==='save-gemini-instructions'&&saveGeminiInstructions){
     const ta=host.querySelector('[data-gemini-instructions]');
     const textVal=String(ta?.value||'').trim();
     const fb=host.querySelector('[data-gemini-probe-result]');
     if(fb){fb.hidden=false;fb.textContent='Guardando instrucciones en el servidor…';}
     await saveGeminiInstructions(textVal);
     if(checkGeminiStatus)geminiStatus=await checkGeminiStatus();
     if(!current())return;
     paint();
     const fb2=host.querySelector('[data-gemini-probe-result]');
     if(fb2){fb2.hidden=false;fb2.textContent=textVal?'Instrucciones guardadas. Gemini las aplicará en todos los productos.':'Instrucciones vaciadas.';}
     return;
    }
    if(action==='save-gemini-key'&&saveGeminiKey){
     const inp=host.querySelector('[data-gemini-key-input]');
     const keyVal=String(inp?.value||'').trim();
     if(keyVal.length<20){const fb=host.querySelector('[data-gemini-probe-result]');if(fb){fb.hidden=false;fb.textContent='Pega una clave válida de Google AI Studio (AIza... o AQ....).';}return;}
     const fb=host.querySelector('[data-gemini-probe-result]');
     if(fb){fb.hidden=false;fb.textContent='Guardando y verificando clave en Google Gemini…';}
     await saveGeminiKey(keyVal);
     if(inp)inp.value='';
     if(checkGeminiStatus)geminiStatus=await checkGeminiStatus(true);
     if(!current())return;
     paint();
     const fb2=host.querySelector('[data-gemini-probe-result]');
     if(fb2){fb2.hidden=false;fb2.textContent=geminiStatus?.verified?'Clave guardada y verificada con '+String(geminiStatus.model||'gemini-3.5-flash-lite')+'.':(geminiStatus?.error?'Clave guardada, pero Google la rechazó: '+geminiStatus.error:'Clave guardada.');}
     return;
    }
    if(action==='test-gemini'&&checkGeminiStatus){
     const fb=host.querySelector('[data-gemini-probe-result]');
     if(fb){fb.hidden=false;fb.textContent='Probando conexión real con Google Gemini…';}
     geminiStatus=await checkGeminiStatus(true);
     if(!current())return;
     paint();
     const fb2=host.querySelector('[data-gemini-probe-result]');
     if(fb2){fb2.hidden=false;fb2.textContent=!geminiStatus?.configured?'Falta la clave de Gemini. Pégala arriba.':(geminiStatus?.verified?'Conexión real verificada con '+String(geminiStatus.model||'gemini-3.5-flash-lite')+'.':'Error en la clave de Gemini: '+String(geminiStatus?.error||'Google rechazó la clave. Pega una clave válida (AIza...).'));}
     return;
    }
    if(action==='go-live-enable'||action==='go-live-disable'){
     const enable=action==='go-live-enable',phrase=enable?'ACTIVAR PRODUCCION':'DESACTIVAR PRODUCCION';
      if(!await confirm(enable?'Las webs activas pasar\u00e1n a sumar en los totales de Inicio y Fiscalidad y el TPV las aceptar\u00e1 como destino. Es reversible con \u00abApagar modo producci\u00f3n\u00bb. No modifica ninguna web ni Producci\u00f3n.':'Las webs dejar\u00e1n de sumar en totales y volver\u00e1n al modo pruebas.',{phrase,title:enable?'Activar modo producci\u00f3n':'Apagar modo producci\u00f3n',acceptLabel:enable?'Activar':'Apagar',acceptTone:enable?undefined:'danger'})||!current())return;
     goLive=await rpc('totus_go_live',{p_action:enable?'enable':'disable',p_confirm:phrase});if(!current())return;
     await loadWebMeta();await onWebsites();if(!current())return;paint();status.textContent=enable?'Modo producción activado.':'Modo producción apagado.';return;
    }
    if(!c)return;
    if(action==='open-prestashop'){const wi=webInfo(c);await onOpenPrestashop(wi.key||('web-'+c.id));return;}
    if(action==='open-tpv'){await onOpenTpv(c.id);return;}
    if(action==='connector-config'){
     if(connectorDialog)return;
     const wi=webInfo(c);
     if(!wi.businessId)throw Error('Vincula primero esta web a un establecimiento en «Establecimiento y cajas».');
     const d=document.createElement('dialog');connectorDialog=d;d.className='api-user-dialog';d.style.maxWidth='760px';d.style.width='95vw';
     d.innerHTML='<div class="stack"><div class="section-head"><div><h3>Conector PrestaShop · '+esc(c.name)+'</h3><p class="small muted">Configura la sincronización bidireccional, avisos en tiempo real y cola de productos entre Central y PrestaShop.</p></div><button type="button" class="btn secondary" data-close-conn>Cerrar</button></div><div data-conn-body><p>Cargando estado del conector…</p></div><p data-conn-status role="status" class="small"></p></div>';
     element.append(d);d.showModal();
     const close=()=>{d.close();d.remove();if(connectorDialog===d)connectorDialog=null;};
     d.querySelector('[data-close-conn]').onclick=close;
     d.addEventListener('cancel',ev=>{if(busy)ev.preventDefault();else close();});
     const bodyEl=d.querySelector('[data-conn-body]'),connStatus=d.querySelector('[data-conn-status]');
     let permsNote='',generatedCode='';
     const renderConnector=async()=>{
      const [notifRes,cfgRes]=await readConnectorStatus(wi.businessId);
      if(!d.isConnected)return;
      const cfg=cfgRes?.config||{},q=cfgRes?.queue||{},jobs=cfgRes?.pendingJobs||[],dq=cfgRes?.directoryQueue||{},dirJobs=cfgRes?.pendingDirectoryJobs||[];
      const n=notifRes||{},instId=n.installationId||n.installation||'',shopId=n.shopId||n.shop||1,displayCode=n.code||generatedCode||'';
       const issues=Number(n.failed||0)+Number(n.conflicts||0)+Number(q.conflict||0)+Number(q.uncertain||0)+Number(q.needsConfiguration||0)+Number(dq.uncertain||0)+Number(dq.needsConfiguration||0);
       const waiting=Number(n.pending||0)+Number(q.pending||0)+Number(dq.pending||0);
       const level=!n.enabled?'warn':issues?'bad':waiting?'warn':'ok';
       const headline=!n.enabled?'⚠ Los avisos de la web están desactivados: actívalos para que los cambios de PrestaShop lleguen a Central.':issues?'✖ Hay '+issues+' cosa(s) que necesitan revisión. Pulsa «Reintentar pendientes y errores».':waiting?'⏳ Hay '+waiting+' cambio(s) en espera de enviarse.':'✔ Todo al día: Central y PrestaShop están sincronizados.';
       bodyEl.innerHTML=
        '<section class="note" data-conn-summary="'+level+'"><strong>Estado general</strong>'+
        '<p style="margin:6px 0;font-weight:600">'+esc(headline)+'</p>'+
        '<div class="inline-actions"><button type="button" class="btn primary" data-conn-act="retry-all">Reintentar pendientes y errores</button></div></section>'+
        '<section class="note" style="margin-top:10px"><strong>1. Avisos de la web (PrestaShop → Central)</strong>'+
        '<p class="small">Avisos: <b>'+(n.enabled?'Activados':'Desactivados')+'</b> · En espera: <b>'+Number(n.pending||0)+'</b> · Con diferencias: <b>'+Number(n.conflicts||0)+'</b> · Con error: <b>'+Number(n.failed||0)+'</b></p>'+
       (displayCode?'<div class="inline-actions" style="margin:6px 0"><input type="text" readonly value="'+esc(displayCode)+'" data-tcf-code style="flex:1;min-width:240px;font-family:monospace;font-size:12px"><button type="button" class="btn secondary" data-conn-act="copy-code">Copiar código</button></div><p class="small muted">Pega este código en PrestaShop → Módulos → Totus Central → Vincular avisos.</p>':'')+
       '<div class="inline-actions" style="margin-top:6px">'+
       '<button type="button" class="btn primary" data-conn-act="notif-enable">'+(n.enabled?'Generar código nuevo':'Activar avisos y generar código')+'</button>'+
       (n.enabled?'<button type="button" class="btn secondary" data-conn-act="notif-disable">Desactivar avisos</button>':'')+
       ((n.failed||n.conflicts)?'<button type="button" class="btn secondary" data-conn-act="notif-retry">Reintentar solo avisos con error</button>':'')+
       '<button type="button" class="btn secondary" data-conn-act="check-perms">Comprobar permisos de la web</button>'+
       '<button type="button" class="btn secondary" data-conn-act="prepare-native">Preparar catálogo nativo</button>'+
       '<button type="button" class="btn secondary" data-conn-act="open-import">Importar a Central</button>'+
       '</div>'+(permsNote?'<p class="small" style="margin-top:6px">'+esc(permsNote)+'</p>':'')+'</section>'+
       '<form class="stack" data-conn-form style="margin-top:10px"><strong>2. Cómo se sincroniza</strong><p class="small muted">Ya viene listo para trabajar (recomendado: en los dos sentidos). Cámbialo solo si lo necesitas.</p>'+
       '<div class="form-grid">'+
       '<label>Sentido de la sincronización<select name="syncDirection">'+
       [['bidirectional','En los dos sentidos (Central ↔ PrestaShop) · recomendado'],['central_to_web','Solo de Central a PrestaShop'],['web_to_central','Solo de PrestaShop a Central'],['manual','Solo cuando yo lo pida']].map(([v,l])=>option(v,l,cfg.syncDirection||'bidirectional')).join('')+
       '</select></label>'+
       '<label>Si un dato es distinto en Central y en la web<select name="conflictPolicy">'+
       [['ask','Avisarme antes de cambiar nada (recomendado)'],['prefer_central','Gana lo de Totus Central'],['prefer_web','Gana lo de PrestaShop']].map(([v,l])=>option(v,l,cfg.conflictPolicy||'ask')).join('')+
       '</select></label></div>'+
       '<div class="form-grid">'+
       '<label class="check-field"><input type="checkbox" name="autoSyncCreate" '+(cfg.autoSyncCreate!==false?'checked':'')+'> Sincronizar altas nuevas (Central → PrestaShop)</label>'+
       '<label class="check-field"><input type="checkbox" name="autoSyncEdit" '+(cfg.autoSyncEdit!==false?'checked':'')+'> Sincronizar modificaciones (Central → PrestaShop)</label>'+
       '<label class="check-field"><input type="checkbox" name="autoSyncDelete" '+(cfg.autoSyncDelete!==false?'checked':'')+'> Sincronizar eliminaciones (Central → PrestaShop)</label>'+
       '<label class="check-field"><input type="checkbox" name="syncStock" '+(cfg.syncStock!==false?'checked':'')+'> Sincronizar cambios de stock</label>'+
       '<label class="check-field"><input type="checkbox" name="syncPrices" '+(cfg.syncPrices!==false?'checked':'')+'> Sincronizar precios y ofertas</label>'+
       '</div><div class="inline-actions"><button type="submit" class="btn primary">Guardar preferencias</button></div></form>'+
       '<section class="note" style="margin-top:10px"><strong>3. Envíos de Central a PrestaShop</strong>'+
       '<p class="small">Productos — En espera: <b>'+Number(q.pending||0)+'</b> · Con diferencias: <b>'+Number(q.conflict||0)+'</b> · Sin confirmar: <b>'+Number(q.uncertain||0)+'</b> · Falta configurar: <b>'+Number(q.needsConfiguration||0)+'</b> · Enviados: <b>'+Number(q.completed||0)+'</b></p>'+
       '<p class="small">Marcas, proveedores y clientes — En espera: <b>'+Number(dq.pending||0)+'</b> · Sin confirmar: <b>'+Number(dq.uncertain||0)+'</b> · Falta configurar: <b>'+Number(dq.needsConfiguration||0)+'</b> · Enviados: <b>'+Number(dq.completed||0)+'</b></p>'+
       '<div class="inline-actions" style="margin:6px 0"><button type="button" class="btn secondary" data-conn-act="sync-now">Enviar cambios en espera ahora</button></div>'+
       (jobs.length?'<div class="stack" style="margin-top:6px;max-height:160px;overflow:auto">'+jobs.map(j=>'<div class="inline-actions" style="justify-content:space-between;border-top:1px solid var(--line,#ddd);padding-top:4px"><span class="small"><b>'+esc(j.status)+'</b> · '+esc(j.notice||j.product_id)+'</span><span class="inline-actions">'+(j.status==='needs_configuration'?'<button type="button" class="btn secondary" data-job-act="retry" data-job-id="'+esc(j.id)+'" data-job-upd="'+esc(j.updated_at)+'">Reintentar</button>':'')+(j.status==='uncertain'?'<button type="button" class="btn secondary" data-job-act="reconcile" data-job-id="'+esc(j.id)+'" data-job-upd="'+esc(j.updated_at)+'">Reencolar</button>':'')+(j.status==='conflict'?'<button type="button" class="btn secondary" data-job-act="force_central" data-job-id="'+esc(j.id)+'" data-job-upd="'+esc(j.updated_at)+'">Priorizar Central</button>':'')+(['conflict','needs_configuration'].includes(j.status)?'<button type="button" class="btn secondary" data-job-act="cancel" data-job-id="'+esc(j.id)+'" data-job-upd="'+esc(j.updated_at)+'">Cancelar</button>':'')+'</span></div>').join('')+'</div>':'<p class="small muted">Sin envíos pendientes ni incidencias de productos.</p>')+
       (dirJobs.length?'<div class="stack" style="margin-top:8px;max-height:140px;overflow:auto"><strong class="small">Directorio pendiente/incidencias:</strong>'+dirJobs.map(dj=>'<div class="inline-actions" style="justify-content:space-between;border-top:1px solid var(--line,#ddd);padding-top:4px"><span class="small"><b>'+esc(dj.kind)+' ('+esc(dj.operation)+') · '+esc(dj.status)+'</b> · '+esc(dj.notice||dj.record_id)+'</span><span class="inline-actions">'+(dj.status!=='running'?'<button type="button" class="btn secondary" data-dir-act="retry" data-dir-id="'+esc(dj.id)+'" data-dir-upd="'+esc(dj.updated_at)+'">Reintentar</button><button type="button" class="btn secondary" data-dir-act="cancel" data-dir-id="'+esc(dj.id)+'" data-dir-upd="'+esc(dj.updated_at)+'">Cancelar</button>':'')+'</span></div>').join('')+'</div>':'')+
       '</section>';
      bodyEl.querySelector('[data-conn-form]').onsubmit=ev=>{
       ev.preventDefault();ev.stopPropagation();
       const fd=new FormData(ev.currentTarget);
       const nextCfg={
        syncDirection:String(fd.get('syncDirection')||'bidirectional'),
        conflictPolicy:String(fd.get('conflictPolicy')||'ask'),
        autoSyncCreate:fd.has('autoSyncCreate'),autoSyncEdit:fd.has('autoSyncEdit'),autoSyncDelete:fd.has('autoSyncDelete'),
        syncStock:fd.has('syncStock'),syncPrices:fd.has('syncPrices')
       };
       void run(async()=>{await rpc('totus_prestashop_connector_config',{p_store:wi.businessId,p_action:'save',p_config:nextCfg});connStatus.textContent='Preferencias del conector guardadas.';await renderConnector();});
      };
      bodyEl.onclick=ev=>{
       const actBtn=ev.target.closest('[data-conn-act]'),jobBtn=ev.target.closest('[data-job-act]'),dirBtn=ev.target.closest('[data-dir-act]');
       if(actBtn){
        const ca=actBtn.dataset.connAct;
        if(ca==='copy-code'){const inp=bodyEl.querySelector('[data-tcf-code]');inp?.select();void navigator.clipboard?.writeText(inp?.value||'');connStatus.textContent='Código copiado al portapapeles.';return;}
        if(ca==='prepare-native'){
         void import('./website-native-catalogue-ui.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f').then(({openNativeWebsiteCatalogue})=>openNativeWebsiteCatalogue({rpc,website:wi.key,name:c.name})).then(sub=>{sub?.addEventListener('close',()=>{if(d.isConnected)void run(renderConnector);},{once:true});});
         return;
        }
        if(ca==='open-import'){
         void run(async()=>{
          const [disc,{openWebsiteImport}]=await Promise.all([invoke({action:'prestashop_discover',store:wi.key,id:c.id,revision:c.revision,call_id:crypto.randomUUID()}),import('./website-import-ui.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f')]);
          if(!d.isConnected)return;
          const sub=await openWebsiteImport({rpc,website:wi.key,name:c.name,resources:disc?.resources||[],current:()=>d.isConnected,onCreateStore:createStore});
          sub?.addEventListener('close',()=>{if(d.isConnected)void run(renderConnector);},{once:true});
         });
         return;
        }
        void run(async()=>{
          if(ca==='retry-all'){
           if(Number(n.failed||0)+Number(n.conflicts||0))await rpc('totus_catalogue_notifications',{p_store:wi.businessId,p_action:'retry'});
           const r=await invoke({action:'central_directory_sync',store_id:wi.businessId});
           const total=Number(r?.productsProcessed||0)+Number(r?.directoryProcessed||0);
           connStatus.textContent=total?('Listo: se han enviado '+r.productsProcessed+' productos y '+r.directoryProcessed+' fichas.'):'Revisado: no había nada pendiente de enviar.';
          }
          if(ca==='notif-enable'){const enRes=await rpc('totus_catalogue_notifications',{p_store:wi.businessId,p_action:'enable',p_installation:instId||undefined,p_shop:shopId||1});generatedCode=enRes?.code||enRes?.pairingCode||'';connStatus.textContent=generatedCode?'Avisos activados y código generado. Cópialo y pégalo en PrestaShop.':'Avisos activados y código generado.';}
         if(ca==='notif-disable'){await rpc('totus_catalogue_notifications',{p_store:wi.businessId,p_action:'disable'});generatedCode='';connStatus.textContent='Avisos desactivados.';}
         if(ca==='notif-retry'){await rpc('totus_catalogue_notifications',{p_store:wi.businessId,p_action:'retry'});connStatus.textContent='Avisos con error enviados de nuevo.';}
         if(ca==='sync-now'){const r=await invoke({action:'central_directory_sync',store_id:wi.businessId});const total=Number(r?.productsProcessed||0)+Number(r?.directoryProcessed||0);connStatus.textContent=total?('Sincronizados '+r.productsProcessed+' productos y '+r.directoryProcessed+' fichas de directorio.'):'No había cambios pendientes en las colas.';}
         if(ca==='check-perms'){
          const disc=await invoke({action:'prestashop_discover',store:wi.key,id:c.id,revision:c.revision,call_id:crypto.randomUUID()});
          const resList=disc?.resources||[],has=r=>resList.find(x=>x.name===r)?.permissions||{};
          const okRead=has('products').GET&&has('combinations').GET&&has('stock_availables').GET&&has('orders').GET&&has('customers').GET;
          const okWrite=has('products').POST&&has('products').PUT&&has('products').DELETE&&has('stock_availables').PUT&&has('manufacturers').POST&&has('suppliers').POST;
          const okOutbox=Boolean(has('totus_tpv_outbox').POST||has('totus_tpv_outbox').GET);
          permsNote=(okRead?'Lectura total: OK':'Falta lectura (catálogo/pedidos/clientes)')+' · '+(okWrite?'Escritura bidireccional: OK':'Faltan permisos POST/PUT/DELETE en catálogo/directorio')+' · '+(okOutbox?'Outbox nativo v0.2.15+: OK':'Módulo anterior a v0.2.15 (actualiza el ZIP en PrestaShop)');
          connStatus.textContent='Permisos comprobados en PrestaShop.';
         }
         await renderConnector();
        });
       }else if(jobBtn){
        void run(async()=>{
         await queue.control(wi.businessId,jobBtn.dataset.jobId,jobBtn.dataset.jobAct,jobBtn.dataset.jobUpd);
         connStatus.textContent='Estado del envío actualizado.';
         await renderConnector();
        });
       }else if(dirBtn){
        void run(async()=>{
         await queue.controlDirectory(wi.businessId,dirBtn.dataset.dirId,dirBtn.dataset.dirAct,dirBtn.dataset.dirUpd);
         connStatus.textContent='Estado del envío de directorio actualizado.';
         await renderConnector();
        });
       }
      };
     };
     await renderConnector();
     return;
    }
    if(action==='bind-store'){
     if(storeDialog)return;
     const reg=await rpc('totus_websites',{p_action:'manage'});if(!current())return;
     let web=(reg?.websites||[]).find(w=>w.connection_id===c.id);
     if(!web){await syncWebsiteRegistration(c);const reg2=await rpc('totus_websites',{p_action:'manage'});web=(reg2?.websites||[]).find(w=>w.connection_id===c.id);}
     const businesses=reg?.businesses||stores();
     const d=document.createElement('dialog');storeDialog=d;d.className='api-user-dialog';
     d.innerHTML='<form class="stack"><h3>Establecimiento y cajas · '+esc(c.name)+'</h3><p>Vincula esta tienda web a un establecimiento existente o crea uno nuevo con su caja inicial para trabajar en Central y TotusTPV.</p><label>Establecimiento existente<select name="business_id"><option value="">Selecciona un establecimiento</option>'+businesses.map(b=>'<option value="'+esc(b.id)+'" '+(web?.business_id===b.id?'selected':'')+'>'+esc(b.name)+'</option>').join('')+'</select></label><details><summary>+ O crear establecimiento nuevo ahora</summary><div class="form-grid" style="margin-top:8px"><label>Nombre<input name="new_name" maxlength="100" placeholder="Ej. '+esc(c.name)+'"></label><label>Código único<input name="new_code" maxlength="32" placeholder="Ej. TIENDA2"></label></div><label class="check-field"><input type="checkbox" name="create_drawer" checked> Crear caja inicial «Mostrador» para TotusTPV</label></details><div class="form-actions"><button type="submit" class="btn primary">Guardar y vincular</button><button type="button" class="btn secondary" data-close-store>Cancelar</button></div><p data-store-status role="status"></p></form>';
     element.append(d);d.showModal();
     const close=()=>{d.close();d.remove();if(storeDialog===d)storeDialog=null;};
     d.querySelector('[data-close-store]').onclick=close;
     d.addEventListener('cancel',e=>{if(busy)e.preventDefault();else close();});
     d.querySelector('form').onsubmit=ev=>{
      ev.preventDefault();ev.stopPropagation();
      const f=ev.currentTarget,newName=f.elements.new_name.value.trim(),newCode=f.elements.new_code.value.trim().toUpperCase(),selectedId=f.elements.business_id.value,createDrawer=!!f.elements.create_drawer.checked;
      void run(async()=>{
       try{
        let targetId=selectedId;
        if(newName||newCode){
         if(!newName||!newCode)throw Error('Indica tanto el nombre como el código del nuevo establecimiento.');
         if(createStore)targetId=await createStore({name:newName,code:newCode,createDrawer});
         else{const res=await rpc('totus_websites',{p_action:'create_store',p_data:{name:newName,code:newCode,create_drawer:createDrawer,website_key:web.key}});targetId=res?.created_store_id;}
        }
        if(!targetId)throw Error('Selecciona un establecimiento existente o crea uno nuevo.');
        await rpc('totus_websites',{p_action:'save',p_data:{key:web.key,connection_id:web.connection_id,name:web.name,status:web.status,include_in_totals:web.include_in_totals,business_id:targetId,expected_revision:web.revision}});
        await onWebsites();if(!current())return;
        await refresh();close();
        status.textContent='Establecimiento vinculado a «'+c.name+'».';
       }catch(err){if(d.isConnected)d.querySelector('[data-store-status]').textContent=err.message||String(err);throw err;}
      });
     };
     return;
    }
    if(action==='cleanup-info'){status.innerHTML='Para elegir datos o eliminar el establecimiento completo, abre <a href="/administracion">Administración → Negocios y cajas</a> y pulsa «Limpiar o eliminar» en su tienda. Primero se muestra el alcance; no se ha eliminado nada.';return;}
    if(action==='disconnect'||action==='reconnect'){const question=action==='disconnect'?'¿Desconectar «'+c.name+'»? Se retirará su clave de Final y desaparecerá de los destinos web. El catálogo, clientes, históricos y establecimiento se conservan. Su ficha queda disponible aquí para configurar una nueva clave y reconectar. No se modifica PrestaShop.':'¿Reconectar «'+c.name+'» con la clave ya guardada y comprobada? Se conservarán las identidades de sus datos. No se inicia una importación automática.';if(!await confirm(question)||!current())return;const next=await rpc('totus_web_connection_lifecycle',{p_action:action,p_id:c.id,p_expected_revision:c.revision});if(current()){data=next;await onWebsites();if(!current())return;paint();status.textContent=action==='disconnect'?'Web desconectada. Clave retirada; datos propios conservados.':'Web reconectada. Puedes continuar su importación o sincronización.';}return;}
    if(action==='open_chat'){await onChat(c.actor_email);return;}
    if(action==='test'){
     const testing=c.protocol==='prestashop'?'Comprobando el Webservice PrestaShop…':'Probando con datos ficticios…';
     status.textContent=testing;showProbeResult(c,testing);
     let result;
     try{result=await invoke({action:'test',id:c.id,revision:c.revision,call_id:crypto.randomUUID()});}
     catch(error){
      if(current()){
       try{await refresh();}catch{}
       showProbeResult(c,'Prueba fallida: '+(error.message||String(error)));
      }
      throw error;
     }
     if(current()){
      await refresh();
      const message=result.ok?'Conexión comprobada'+(Number.isSafeInteger(result.status)?' (HTTP '+result.status+')':'')+'. No se han modificado datos de trabajo.':'La prueba no se completó.';
      status.textContent=message;showProbeResult(c,message);
     }
     return;
    }
    const question=action==='use_ai'?'¿Usar esta conexión y su usuario para atender las peticiones de Totus IA en Chat? Su usuario debe estar invitado al canal.':action==='use_reader'?'¿Usar esta conexión de Cloudflare para leer documentos? Se enviarán únicamente los archivos que autoricemos para su procesamiento.':action==='delete'?'¿Eliminar la conexión «'+c.name+'» y su clave privada? Los documentos y datos de trabajo se conservan.':action==='duplicate'?'¿Duplicar la configuración sin copiar su clave? La copia quedará desactivada.':null;
    if(question&&!await confirm(question))return;if(!current())return;const next=await rpc('totus_api_manager',{p_action:action,p_data:{id:c.id,expected_revision:c.revision}});if(current()){data=next;if(c.protocol==='prestashop'){const updated=data.connections?.find(x=>x.id===c.id);if(updated&&['activate','disable'].includes(action))await syncWebsiteRegistration(updated);await loadWebMeta();await onWebsites();}if(!current())return;paint();status.textContent=action==='delete'?'Conexión y clave retiradas.':action==='duplicate'?'Copia creada sin clave y desactivada.':'Estado de conexión actualizado.';}
   });
  };
  await run(refresh);
 }
 return {mount,dispose,hasDraft:()=>changed()||!!userDialog||!!storeDialog||!!connectorDialog};
}

export async function mountTelegramLink(panel,request,current){
 panel.hidden=true;
 try{
  const status=await request(true);
  if(!current()||status?.eligible!==true)return;
 }catch{
  return;
 }
 panel.innerHTML='<h3>Telegram</h3><p class="small">Piloto privado de TotusIA · texto y solo lectura</p><button type="button" class="btn secondary">Vincular Telegram</button><p role="status"></p>';
 panel.hidden=false;
 const button=panel.querySelector('button');
 const result=panel.querySelector('[role=status]');
 let issuing=false;
 button.onclick=async()=>{
  if(issuing||button.disabled||!current())return;
  issuing=true;
  button.disabled=true;
  result.textContent='';
  try{
   const data=await request(false);
   if(!current())return;
   if(!/^[A-F0-9]{10}$/.test(data?.code||''))throw Error();
   result.textContent='Envía /vincular '+data.code+' por privado a @TotusCentralBot. El código caduca en 10 minutos.';
  }catch{
   if(current())result.textContent='No se pudo generar el código de Telegram.';
  }finally{
   issuing=false;
   if(current())button.disabled=false;
  }
 };
}

export function createTelegramInstallerRequest(client){
 return async action=>{
  const {data,error}=await client.functions.invoke('totus-telegram-install-once',{body:{action}});
  return error?null:data;
 };
}

function mountTelegramInstaller(panel,request,current){
 let closed=false;
 let expiry;
 let busy=false;
 const close=()=>{
  closed=true;
  clearTimeout(expiry);
  panel.hidden=true;
  panel.replaceChildren();
 };
 const active=()=>!closed&&current();
 void (async()=>{
  const status=await request('status').catch(()=>null);
  if(!active()||status?.state!=='operator_ready')return;
  const remaining=status.closes_at-Date.now();
  if(!Number.isFinite(remaining)||remaining<=0||remaining>600000)return;
  expiry=setTimeout(close,remaining);
  panel.innerHTML='<h3>Instalación temporal de Telegram</h3><button type="button" class="btn secondary">Registrar webhook de Telegram</button><p role="status"></p>';
  panel.hidden=false;
  const button=panel.querySelector('button');
  const feedback=panel.querySelector('[role=status]');
  button.onclick=async()=>{
   if(!active()||busy||Date.now()>=status.closes_at)return;
   busy=true;
   button.remove();
   feedback.textContent='Verificando el registro del webhook…';
   const answer=await request('install').catch(()=>null);
   if(active())feedback.textContent=answer?.state==='destination_verified'
    ?'Telegram confirmó el destino del webhook.'
    :'No se confirmó el registro. Comprueba el estado antes de intentar otra operación.';
  };
 })();
 return close;
}
