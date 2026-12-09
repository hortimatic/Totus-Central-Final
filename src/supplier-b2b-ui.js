import {esc} from './utils.js?v=f25630f83109aa97c4e0add0cf6c0f3b0c29cb4e';
import {accessRecovery,recoveryText,createSupplierB2BGateway} from './supplier-access.js?v=f25630f83109aa97c4e0add0cf6c0f3b0c29cb4e';

const reasons={
 unlinked:'Sin acceso vinculado',profile_pending:'Falta verificar el formulario de acceso',
 unchecked:'Sin comprobar',in_progress:'Comprobación en curso',interrupted:'Comprobación interrumpida',
 confirmed:'Sesión B2B confirmada',no_credential:'Acceso sin contraseña en Vault',
 configuration_changed:'El acceso cambió durante la comprobación',
 policy_mismatch:'La URL de APIs no coincide con el perfil revisado',captcha:'La web pide CAPTCHA',
 rate_limited:'La web limita los intentos',login_form_missing:'No se encontró el formulario aprobado',
 blocked:'La web bloqueó la consulta',session_expired:'La sesión caducó',
 auth_failed:'La web rechazó el acceso',not_confirmed:'Sesión B2B sin confirmar',
 supplier_unavailable:'La web no respondió como se esperaba'
};
const localDate=new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'});
const formatDate=value=>Number.isFinite(Date.parse(value))?localDate.format(Date.parse(value)):'—';
const euro=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
const quote=value=>typeof value==='number'&&Number.isFinite(value)?euro.format(value)+' netos':'';
const studyItem=item=>'<li>'+esc([item.name,item.sku,quote(item.price_net_eur),
 item.previous_net_eur!=null?'antes '+quote(item.previous_net_eur):'',item.catalogue?'Totus · '+item.catalogue:'',item.expires?'hasta '+item.expires:''].filter(Boolean).join(' · '))+'</li>';

function studyMarkup(row,study,busy) {
 const summary=study?.summary;
 const collections=[
  ['Novedades',summary?.news,summary?.counts?.news],
  ['Ofertas y promociones',(study?.offers||[]).filter(o=>!o.expires||o.expires>=new Intl.DateTimeFormat('sv-SE',{
   timeZone:'Europe/Madrid'}).format(new Date())),null],
  ['Cambios de precio',summary?.price_changes,summary?.counts?.price_changes],
  ['Roturas de stock',summary?.out_of_stock,summary?.counts?.out_of_stock]
 ];
 const recovery=accessRecovery(study?.last_reason,row);
 const loginHelp=row.reason==='confirmed'?null:accessRecovery(row.reason,row);
 const attention=recovery||loginHelp;
 return '<p class="small">Último estudio: '+esc(formatDate(study?.study_at))+' · '+(study?.weekly?'Semanal':'Solo manual')+'</p>'
  +(study?.brands?.length?'<p class="small">Marcas y líneas: '+esc(study.brands.join(', '))+'</p>':'')
  +(attention?'<p class="small">'+esc(recoveryText(attention))+'</p>':'')
  +(summary?'<details><summary>Ver resumen</summary><p class="small">'+esc(summary.catalogue_count)+' referencias en catálogo · '
   +esc(summary.coverage.length)+' páginas revisadas</p>'+collections.map(([label,items=[],total])=>
    '<h5>'+esc(label)+' ('+esc(total??items.length)+')</h5>'+(items.length?'<ul>'+items.map(studyItem).join('')+'</ul>'
    :'<p class="small">Sin resultados en las páginas revisadas.</p>')).join('')+'</details>':'')
  +(study?.study_ready?'<details><summary>Sesión B2B manual</summary>'
   +'<label>Cookie de sesión de esta proveedora <input type="password" data-study-session autocomplete="off" maxlength="4000"></label></details>':'')
  +'<button type="button" class="btn primary" data-study="'+esc(row.supplier)+'"'
  +(study?.study_ready!==true||busy?' disabled':'')+'>Estudiar ahora</button>';
}

const MAIN_SUPPLIERS=['gardenseeds','gardenseedstrading','vaperalia','eciglogistica','lionking','lacapsula','shishalogic','coldsmoke'];
const supplierRank=s=>{const k=String(s?.supplier||s?.domain||s?.name||'').toLowerCase().replace(/[^a-z0-9]/g,'');const idx=MAIN_SUPPLIERS.findIndex(m=>k.includes(m));return idx===-1?999:idx;};

export async function mountSupplierB2B(element,{rpc,probe,runStudy,browserReading=()=>null,openApis,active}){
 const gateway=createSupplierB2BGateway({rpc,probe,study:runStudy});
 let busy=false;
 let rows=[];
 const studies=new Map(),pending=new Map(), messages=new Map();
 element.innerHTML='<div class="section-head"><h3>Estudio de proveedoras</h3></div>'
  +'<p role="status" data-b2b-status>Cargando accesos B2B…</p><div class="b2b-study-grid" data-b2b-results></div>'
  +'<button type="button" class="btn secondary" data-b2b-refresh>Actualizar estado</button>';
 const status=element.querySelector('[data-b2b-status]');
 const results=element.querySelector('[data-b2b-results]');
 const refresh=element.querySelector('[data-b2b-refresh]');
 const render=()=>{
  const reading=browserReading();
  const ordered=[...rows].sort((a,b)=>supplierRank(a)-supplierRank(b));
  results.innerHTML=ordered.map(login=>{
   const study=studies.get(login.supplier);
   const mapped=study?.last_reason==='completed'?'confirmed':study?.last_reason;
   const row=Object.hasOwn(reasons,mapped||'')&&mapped!=='interrupted'&&mapped!=='in_progress'&&
    Date.parse(study.last_attempt_at)>Date.parse(login.checked_at||'1970-01-01')
    ?{...login,reason:mapped,checked_at:study.last_attempt_at}:login;
   const details=Object.hasOwn(reasons,row.reason)?reasons[row.reason]:'Estado B2B pendiente';
   const message=messages.get(row.supplier);
   return '<section class="api-connection-card b2b-study-card"><h4>'+esc(row.name)+'</h4>'
    +(reading?.supplier===row.supplier
     ?'<p data-b2b-browser-reading>Lectura desde tu navegador · '+esc(reading.title||reading.reference||'1 ficha')+' · '+esc(quote(reading.costNet))+'</p>'
      +'<p class="small muted">Cobertura actual: una ficha. Acceso del servidor: '+esc(details)+'.</p>'
     :'<p>'+esc(details)+' <span class="small muted">('+esc(row.reason)+')</span></p>')
    +(row.checked_at?'<p class="small">Última comprobación '+esc(formatDate(row.checked_at))+'</p>':'')
    +'<div class="inline-actions"><button type="button" class="btn secondary" data-b2b-apis>'
    +esc(row.domain?'Sistema > APIs · '+row.domain:'Abrir Sistema > APIs')+'</button>'
    +'<button type="button" class="btn secondary" data-b2b-probe="'+esc(row.supplier)+'"'
    +(row.ready!==true||busy?' disabled':'')+'>Comprobar login B2B</button></div>'
    +(runStudy?studyMarkup(row,study,busy):'')
    +(message?'<p class="small" role="status">'+esc(message)+'</p>':'')+'</section>';
  }).join('');
 };
 const loadStudies=async()=>{
  if(!runStudy)return;
  const list=await gateway.listStudies();
  if(!Array.isArray(list))throw Error('Respuesta inválida.');
  if(active())for(const study of list)studies.set(study.supplier,study);
 };
 async function update(supplier,study=false,cell){
  if(busy||!active())return;
  const pendingKey=(study?'study:':'login:')+supplier;
  const manual=cell?.value||'';
  if(cell)cell.value='';
  busy=true;
  refresh.disabled=true;
  results.querySelectorAll('[data-b2b-probe],[data-study]').forEach(button=>{button.disabled=true;});
  status.textContent=supplier?(study?'Estudiando la proveedora…':'Comprobando login B2B…'):'Cargando accesos B2B…';
  let message='';
  try{
   if(supplier){
    if(manual||!pending.has(pendingKey))pending.set(pendingKey,crypto.randomUUID());
    const request_id=pending.get(pendingKey);
    if(study){
     const result=await gateway.study(supplier,request_id,manual);
     if(!active())return;
     const guidance=accessRecovery(result.reason,{supplier,domain:result.domain});
     messages.set(supplier,result.reason==='completed'?'Estudio guardado y releído.':recoveryText(guidance));
     await loadStudies();
    }else{
     const res=await gateway.probe(supplier,request_id);
     if(!active())return;
     if(!Array.isArray(res.suppliers))throw Error('Respuesta inválida.');
     rows=res.suppliers;
     if(res.status==='busy')message='Ya hay una comprobación reciente o en curso. El estado se ha actualizado.';
    }
    pending.delete(pendingKey);
   }else{
    const list=await gateway.listProbes();
    if(!active())return;
    if(!Array.isArray(list))throw Error('Respuesta inválida.');
    rows=list;
    await loadStudies();
   }
   if(active())status.textContent=message;
  }catch(error){
   if(active())status.textContent=error?.recovery?recoveryText(error.recovery):supplier
    ?'No se pudo confirmar la comprobación. Actualiza el estado o vuelve a pulsar para recuperar el mismo intento.'
    :'No se pudieron cargar los accesos o estudios B2B. Comprueba los permisos y vuelve a abrir Zona IA.';
  }finally{
   if(active()){
    busy=false;
    refresh.disabled=false;
    render();
   }
  }
 }
 element.onclick=event=>{
  if(!active())return;
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-b2b-apis'))return void openApis();
  if(button===refresh)return void update();
  if(button.dataset.b2bProbe)return void update(button.dataset.b2bProbe);
  if(button.dataset.study)return void update(button.dataset.study,true,button.closest('section')?.querySelector('[data-study-session]'));
 };
 await update();
}
