import {sb} from './api.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
import {esc} from './utils.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
import {fieldHelp} from './components.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
import {WEBSITE_IMPORT_GROUPS} from './website-import-contract.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
import {openWebsiteDirectories} from './website-directory-adoption.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
import {openNativeWebsiteCatalogue} from './website-native-catalogue-ui.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
import {openWebsiteProducts} from './website-product-adoption.js?v=b3a32242bdc7c427cd568959dba3b9d766974dac';
export async function openWebsiteImport({rpc,website,name,resources,current=()=>true,onCreateStore=null}){
 const readable=new Set(resources.filter(r=>r.readable).map(r=>r.name));
 const dialog=document.createElement('dialog');dialog.className='api-user-dialog';
 let registry=null;let prune=null;let status=null,busy=false,stop=false,message='',creatingStore=false,requestId=crypto.randomUUID(),selection=WEBSITE_IMPORT_GROUPS.map(g=>g.key);
 const rpcArgs=action=>({p_website:website,p_action:action,p_job:status?.job?.id});
 const transient=error=>/fetch|network|timeout|timed out|connection closed|HTTP (502|503|504)/i.test(error?.message||String(error));
 const retryRead=async task=>{for(let attempt=0;attempt<3;attempt++)try{return await task();}catch(error){if(!transient(error)||attempt===2)throw error;await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));}};
 const load=async()=>{status=await retryRead(()=>rpc('totus_web_import',{p_website:website,p_action:'progress'}));if(status?.job?.state==='completed'&&!prune){try{prune=await rpc('totus_web_prune_obsolete',{p_website:website,p_apply:false});}catch{prune=null;}}};
 const active=()=>dialog.isConnected&&current();
 const mapping=()=>{
  const web=registry?.websites?.find(w=>w.key===website);
  if(!web)return '';
  const createBox=creatingStore?'<div class="card card-pad stack" style="margin-top:10px" data-import-create-box><h5>Crear establecimiento nuevo</h5><div class="form-grid"><label>Nombre del establecimiento<input type="text" data-import-new-store-name maxlength="100" placeholder="Ej. Mi Tienda Online" value="'+esc(name||'')+'"></label><label>Código único<input type="text" data-import-new-store-code maxlength="32" placeholder="Ej. TIENDA1"></label></div><label class="check-field"><input type="checkbox" data-import-new-store-drawer checked> Crear caja inicial «Mostrador» para usar en TotusTPV</label><div class="inline-actions"><button type="button" class="btn primary" data-import-create-save '+(busy?'disabled':'')+'>Crear y vincular</button><button type="button" class="btn secondary" data-import-create-cancel '+(busy?'disabled':'')+'>Cancelar</button></div></div>':'';
  return '<section><h4>Paso 1 · Establecimiento de Central</h4><p>El catálogo importado y las nuevas ventas se asignarán al establecimiento elegido.</p><label>Establecimiento<select data-import-store '+(busy?'disabled':'')+'><option value="">Selecciona un establecimiento</option>'+registry.businesses.map(b=>'<option value="'+esc(b.id)+'" '+(web.business_id===b.id?'selected':'')+'>'+esc(b.name)+'</option>').join('')+'</select></label><div class="inline-actions"><button type="button" class="btn secondary" data-import-bind '+(busy?'disabled':'')+'>Guardar correspondencia</button><button type="button" class="btn secondary" data-import-create-toggle '+(busy?'disabled':'')+'>+ Crear establecimiento</button><button type="button" class="btn secondary" data-import-refresh-stores '+(busy?'disabled':'')+'>Actualizar lista</button></div>'+createBox+(!web.business_id?'<p class="small">Asigna o crea un establecimiento para poder incorporar clientes, proveedores, marcas y catálogo propio en Central.</p>':'')+'</section>';
 };
 const pruneNote=()=>{const o=prune?.obsolete||{},n=Object.values(o).reduce((a,b)=>a+Number(b),0);return n?'<section class="note warn"><b>'+n+' registros de catálogo ya no existen en la web</b> ('+Object.entries(o).map(([k,v])=>esc(k)+': '+v).join(' · ')+'). Retíralos antes de preparar precios para evitar errores. No afecta a pedidos ni cobros.<div class="inline-actions"><button type="button" class="btn secondary" data-import-prune '+(busy?'disabled':'')+'>Retirar registros obsoletos</button></div></section>':'';};
 const paint=()=>{
  const job=status?.job,pending=job&&['running','paused'].includes(job.state),hasBusiness=Boolean(registry?.websites?.find(w=>w.key===website)?.business_id);
  dialog.innerHTML='<header><h3>Importar a Central · '+esc(name)+'</h3></header><p>Guarda en Central los registros accesibles de esta web. No modifica la web ni sustituye una copia de seguridad completa.</p>'+fieldHelp('Alcance de importación','Se conservan datos multidioma, SEO y relaciones disponibles en cada recurso. Las contraseñas y datos completos de tarjetas se excluyen. Las imágenes de producto conservan sus asociaciones; su descarga binaria y la integración operativa se verifican por separado.')+
   mapping()+'<form data-import-form><h4>Paso 2 · Leer y guardar datos de PrestaShop</h4><fieldset '+(pending||busy?'disabled':'')+'><legend>Información que quieres conservar</legend>'+WEBSITE_IMPORT_GROUPS.map(g=>{const available=g.resources.filter(r=>readable.has(r)),missing=g.resources.filter(r=>!readable.has(r));return '<label class="check-field"><input type="checkbox" name="groups" value="'+g.key+'" '+(selection.includes(g.key)?'checked':'')+' '+(!available.length?'disabled':'')+'>'+esc(g.name)+' · '+available.length+' recursos disponibles</label>'+(missing.length?'<details><summary>Recursos no disponibles ('+missing.length+')</summary><p>'+missing.map(esc).join(', ')+'</p></details>':'');}).join('')+'</fieldset>'+(!pending?'<button class="btn primary" type="submit" '+(busy?'disabled':'')+'>Iniciar importación</button>':'')+'</form>'+
   (job?'<section aria-label="Progreso de importación"><h4>'+({running:'Importación en curso',paused:'Importación pausada',completed:'Lectura y guardado de recursos completados',cancelled:'Importación cancelada'})[job.state]+'</h4><p>'+job.imported+' registros procesados · '+Math.min(job.resource_index-1,job.resources.length)+' / '+job.resources.length+' recursos</p>'+Object.entries(job.progress||{}).map(([resource,n])=>'<p>'+esc(resource)+': '+n+'</p>').join('')+(pending?'<p>Recurso actual: '+esc(job.resources[job.resource_index-1]||'')+'</p>':'')+'</section>':'')+
   '<p role="status">'+esc(message)+'</p>'+pruneNote()+'<section><h4>Paso 3 · Incorporar a Central</h4>'+(job?.state==='completed'?'<p class="small muted">Orden recomendado: 1) Clientes, proveedores y marcas · 2) Precios y combinaciones · 3) Catálogo propio.</p><div class="inline-actions"><button type="button" class="btn primary" data-import-directories '+(busy||!hasBusiness?'disabled':'')+'>1. Clientes, proveedores y marcas</button><button type="button" class="btn secondary" data-import-native>2. Precios y combinaciones</button><button type="button" class="btn secondary" data-import-products '+(busy||!hasBusiness?'disabled':'')+'>3. Catálogo propio</button></div>':'<p class="small muted">Completa primero la lectura de los recursos en el Paso 2 para habilitar la incorporación en Central.</p>')+'</section><footer class="inline-actions">'+(pending?'<button type="button" class="btn primary" data-import-resume '+(busy?'disabled':'')+'>Continuar importación</button><button type="button" class="btn secondary" data-import-pause '+(!busy?'disabled':'')+'>Pausar</button><button type="button" class="btn danger" data-import-cancel '+(busy?'disabled':'')+'>Cancelar importación</button>':'')+'<button type="button" class="btn secondary" data-import-close '+(busy?'disabled':'')+'>Cerrar</button></footer>';
 };
 const run=async task=>{if(busy)return;busy=true;message='';paint();try{await task();}catch(e){message=e.message||String(e);}finally{busy=false;if(active())paint();}};
 async function process(){
  stop=false;
  if(status.job.state==='paused')status=await rpc('totus_web_import',rpcArgs('resume'));
  while(active()&&!stop&&status.job?.state==='running'){
   const response=await retryRead(async()=>{const response=await sb.functions.invoke('totus-web-sync',{body:{website,job:status.job.id}});if(response.error&&transient(response.error))throw response.error;return response;});
   if(response.error||response.data?.error){let detail;try{detail=await response.error?.context?.json();}catch{}throw Error(response.data?.error||detail?.error||response.error?.message||'No se pudo guardar el lote. Puedes continuar sin repetir lo confirmado.');}
   await load();if(active())paint();
  }
  if(active()&&stop&&status.job?.state==='running')status=await rpc('totus_web_import',rpcArgs('pause'));
 }
 dialog.onsubmit=e=>{if(!e.target.matches('[data-import-form]'))return;e.preventDefault();selection=[...new FormData(e.target).getAll('groups')];const chosen=WEBSITE_IMPORT_GROUPS.filter(g=>selection.includes(g.key)).flatMap(g=>g.resources).filter(r=>readable.has(r));if(!chosen.length){message='Selecciona al menos un grupo con recursos disponibles.';paint();return;}void run(async()=>{status=await rpc('totus_web_import',{p_website:website,p_action:'start',p_job:requestId,p_resources:chosen});requestId=crypto.randomUUID();await process();});};
 dialog.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.hasAttribute('data-import-prune')){void run(async()=>{prune=await rpc('totus_web_prune_obsolete',{p_website:website,p_apply:true});message='Registros obsoletos retirados. Vuelve a preparar precios y combinaciones antes de incorporar el catálogo.';prune=null;});return;}if(button.hasAttribute('data-import-create-toggle')){creatingStore=!creatingStore;paint();return;}
  if(button.hasAttribute('data-import-create-cancel')){creatingStore=false;paint();return;}
  if(button.hasAttribute('data-import-create-save')){
   const storeName=dialog.querySelector('[data-import-new-store-name]')?.value.trim()||'';
   const storeCode=dialog.querySelector('[data-import-new-store-code]')?.value.trim().toUpperCase()||'';
   const createDrawer=!!dialog.querySelector('[data-import-new-store-drawer]')?.checked;
   if(!storeName||!storeCode){message='Indica nombre y código para el nuevo establecimiento.';paint();return;}
   const web=registry?.websites?.find(w=>w.key===website);
   void run(async()=>{
    let storeId=null;
    if(onCreateStore){
     storeId=await onCreateStore({name:storeName,code:storeCode,createDrawer});
     registry=await rpc('totus_websites',{p_action:'save',p_data:{key:web.key,connection_id:web.connection_id,name:web.name,status:web.status,include_in_totals:web.include_in_totals,business_id:storeId,expected_revision:web.revision}});
    }else{
     registry=await rpc('totus_websites',{p_action:'create_store',p_data:{name:storeName,code:storeCode,create_drawer:createDrawer,website_key:web.key}});
    }
    registry=await rpc('totus_websites',{p_action:'manage'});
    creatingStore=false;
    localStorage.setItem('totus-business-context-revision',String(Date.now()));
    message='Establecimiento creado y vinculado correctamente.';
   });
   return;
  }
  if(button.hasAttribute('data-import-refresh-stores')){void run(async()=>{registry=await rpc('totus_websites',{p_action:'manage'});message='Lista de establecimientos actualizada.';});return;}
  if(button.hasAttribute('data-import-products')){void openWebsiteProducts({rpc,website,name});return;}
  if(button.hasAttribute('data-import-native')){void openNativeWebsiteCatalogue({rpc,website,name});return;}
  if(button.hasAttribute('data-import-directories')){void openWebsiteDirectories({rpc,website,name});return;}
  if(button.hasAttribute('data-import-bind')){const target=dialog.querySelector('[data-import-store]').value;if(!target){message='Selecciona el establecimiento donde conservarás los datos.';paint();return;}const web=registry.websites.find(w=>w.key===website);void run(async()=>{registry=await rpc('totus_websites',{p_action:'save',p_data:{key:web.key,connection_id:web.connection_id,name:web.name,status:web.status,include_in_totals:web.include_in_totals,business_id:target,expected_revision:web.revision}});registry=await rpc('totus_websites',{p_action:'manage'});localStorage.setItem('totus-business-context-revision',String(Date.now()));message='Correspondencia guardada.';});return;}
  if(button.hasAttribute('data-import-pause')){stop=true;message='Terminando el lote actual para pausar sin perder datos.';paint();}
  else if(button.hasAttribute('data-import-resume'))void run(process);
  else if(button.hasAttribute('data-import-cancel'))void run(async()=>{status=await rpc('totus_web_import',rpcArgs('cancel'));message='Importación detenida. Los registros ya guardados se conservan.';});
  else if(button.hasAttribute('data-import-close')){dialog.close();dialog.remove();}
 };
 dialog.addEventListener('cancel',e=>{if(busy){e.preventDefault();stop=true;}else dialog.remove();});
 document.body.append(dialog);dialog.showModal();message='Consultando importaciones anteriores…';paint();try{registry=await rpc('totus_websites',{p_action:'manage'});await load();message='';if(active())paint();}catch(e){message=e.message;paint();}
 return dialog;
}
