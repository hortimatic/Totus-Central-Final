import {esc} from './utils.js?v=07604c8d2be6e9a85d53117a9eb70d71f5f5081c';
import {createSupplierB2BGateway} from './supplier-access.js?v=07604c8d2be6e9a85d53117a9eb70d71f5f5081c';

export async function mountSupplierB2B(element,{rpc,probe,active}){
 const gateway=createSupplierB2BGateway({rpc,probe});
 let accounts=[];
 let editingDomain=null;
 let busy=false;

 element.innerHTML='<div class="section-head"><div><h3>Accesos B2B de proveedores</h3><p class="small muted">Crea, modifica, duplica o borra los accesos de tus proveedores. Usuario y contraseña se guardan cifrados en Vault y nunca vuelven al navegador.</p></div><button type="button" class="btn secondary" data-b2b-refresh>Actualizar lista</button></div>'
  +'<form data-b2b-credentials autocomplete="off">'
  +'<div class="api-b2b-form">'
  +'<label>Nombre <input name="label" placeholder="Ej. Vaperalia"></label>'
  +'<label>Dominio <input name="domain" placeholder="ej. vaperalia.es" required></label>'
  +'<label>URL de acceso <input name="login" type="url" placeholder="https://vaperalia.es/autenticacion" required></label>'
  +'<label>Usuario o email <input name="username" placeholder="Vacío conserva el guardado" required></label>'
  +'<label>Contraseña <input name="password" type="password" autocomplete="new-password" placeholder="Vacía conserva la guardada" required></label>'
  +'</div>'
  +'<div class="inline-actions" style="margin-top:8px">'
  +'<button class="btn primary" type="submit" data-b2b-submit>Guardar acceso B2B</button>'
  +'<button class="btn secondary" type="button" data-b2b-cancel hidden>Cancelar</button>'
  +'</div>'
  +'</form>'
  +'<p role="status" data-b2b-credentials-status></p>'
  +'<div class="b2b-study-grid" data-b2b-accounts></div>';

 const form=element.querySelector('[data-b2b-credentials]');
 const accountList=element.querySelector('[data-b2b-accounts]');
 const accountStatus=element.querySelector('[data-b2b-credentials-status]');
 const submitBtn=element.querySelector('[data-b2b-submit]');
 const cancelBtn=element.querySelector('[data-b2b-cancel]');
 const refreshBtn=element.querySelector('[data-b2b-refresh]');

 const syncFormMode=()=>{
  const {domain,username,password}=form.elements;
  const isEditing=Boolean(editingDomain);
  domain.readOnly=isEditing;
  username.required=!isEditing;
  password.required=!isEditing;
  username.placeholder=isEditing?'Vacío conserva el guardado':'Usuario o email del proveedor';
  password.placeholder=isEditing?'Vacía conserva la guardada':'Contraseña del proveedor';
  submitBtn.textContent=isEditing?'Guardar cambios':'Guardar acceso B2B';
  cancelBtn.hidden=!isEditing;
 };

 const resetForm=()=>{
  editingDomain=null;
  form.reset();
  syncFormMode();
 };

 const renderAccounts=()=>{
  if(!accounts.length){
   accountList.innerHTML='<p class="small muted">No hay accesos B2B guardados todavía.</p>';
   return;
  }
  accountList.innerHTML=accounts.map(row=>{
   const title=row.label&&row.label!==row.domain?row.label:row.domain;
   return '<section class="api-connection-card" data-b2b-card="'+esc(row.domain)+'">'
    +'<h4>'+esc(title)+'</h4>'
    +'<p class="small"><strong>Dominio:</strong> '+esc(row.domain)+'</p>'
    +'<p class="small"><strong>URL:</strong> '+esc(row.login_url||'Sin URL')+'</p>'
    +'<div class="inline-actions">'
    +'<button type="button" class="btn secondary" data-b2b-edit="'+esc(row.domain)+'">Modificar</button>'
    +'<button type="button" class="btn secondary" data-b2b-duplicate="'+esc(row.domain)+'">Duplicar</button>'
    +'<button type="button" class="btn danger" data-b2b-remove="'+esc(row.domain)+'">Borrar</button>'
    +'</div></section>';
  }).join('');
 };

 async function loadAccounts(){
  accountStatus.textContent='Cargando accesos B2B…';
  try{
   const result=await gateway.accounts();
   if(!active())return;
   accounts=Array.isArray(result?.accounts)?result.accounts:[];
   renderAccounts();
   accountStatus.textContent=accounts.length+' acceso(s) B2B guardado(s).';
  }catch(err){
   if(active())accountStatus.textContent=err?.message||'No se pudieron cargar los accesos B2B.';
  }
 }

 async function runAction(action,successMsg){
  if(busy||!active())return;
  busy=true;
  submitBtn.disabled=true;
  refreshBtn.disabled=true;
  try{
   await action();
   if(!active())return;
   resetForm();
   await loadAccounts();
   if(active()&&successMsg)accountStatus.textContent=successMsg;
  }catch(err){
   if(active())accountStatus.textContent=err?.message||'No se pudo guardar el cambio. Comprueba el dominio, la URL HTTPS y los permisos.';
  }finally{
   if(active()){
    busy=false;
    submitBtn.disabled=false;
    refreshBtn.disabled=false;
   }
  }
 }

 form.onsubmit=event=>{
  event.preventDefault();
  event.stopPropagation();
  if(busy||!active())return;
  const {label,domain,login,username,password}=form.elements;
  const dom=domain.value.trim();
  const lbl=label.value.trim()||dom;
  const payload={
   p_domain:dom,
   p_label:lbl,
   p_login_url:login.value.trim(),
   p_username:username.value.trim(),
   p_password:password.value
  };
  username.value='';
  password.value='';
  const msg=editingDomain?'Acceso B2B actualizado para '+dom+'.':'Acceso B2B guardado en Vault para '+dom+'.';
  void runAction(()=>gateway.saveAccount(payload),msg);
 };

 element.onclick=event=>{
  if(!active())return;
  const button=event.target.closest('button');
  if(!button)return;
  if(button===refreshBtn){
   void loadAccounts();
   return;
  }
  if(button===cancelBtn){
   resetForm();
   accountStatus.textContent='Edición cancelada.';
   return;
  }
  if(button.dataset.b2bEdit){
   const row=accounts.find(a=>a.domain===button.dataset.b2bEdit);
   if(!row)return;
   editingDomain=row.domain;
   form.elements.label.value=row.label||row.domain;
   form.elements.domain.value=row.domain;
   form.elements.login.value=row.login_url||'';
   form.elements.username.value='';
   form.elements.password.value='';
   syncFormMode();
   accountStatus.textContent='Editando '+row.domain+' (deja usuario/contraseña vacíos para conservar los guardados).';
   form.elements.login.focus?.();
   return;
  }
  if(button.dataset.b2bDuplicate){
   const row=accounts.find(a=>a.domain===button.dataset.b2bDuplicate);
   if(!row)return;
   editingDomain=null;
   form.elements.label.value=(row.label||row.domain)+' (copia)';
   form.elements.domain.value='';
   form.elements.login.value=row.login_url||'';
   form.elements.username.value='';
   form.elements.password.value='';
   syncFormMode();
   accountStatus.textContent='Duplicando desde '+row.domain+': indica el nuevo dominio, su usuario y contraseña.';
   form.elements.domain.focus?.();
   return;
  }
  if(button.dataset.b2bRemove){
   const dom=button.dataset.b2bRemove;
   if(globalThis.confirm('¿Borrar el acceso B2B guardado para '+dom+'?')){
    void runAction(()=>gateway.removeAccount(dom),'Acceso B2B eliminado para '+dom+'.');
   }
  }
 };

 syncFormMode();
 await loadAccounts();
}
