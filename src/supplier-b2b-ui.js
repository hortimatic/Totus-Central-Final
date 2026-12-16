import {esc} from './utils.js?v=7bf28fa2ac2dfc83a93ffd16330724e8319de8f9';
import {createSupplierB2BGateway} from './supplier-access.js?v=7bf28fa2ac2dfc83a93ffd16330724e8319de8f9';

export async function mountSupplierB2B(element,{rpc,probe,active}){
 const gateway=createSupplierB2BGateway({rpc,probe});
 let accounts=[];
 let editingDomain=null;
 let busy=false;

 element.innerHTML='<div class="section-head"><div><h3>Accesos B2B de proveedores</h3><p class="small muted">Crea, modifica, duplica o borra los accesos de tus proveedores. Usuario y contraseña se guardan cifrados en Vault y nunca vuelven al navegador.</p></div><button type="button" class="btn secondary" data-b2b-refresh>Actualizar lista</button></div>'
  +'<form data-b2b-credentials autocomplete="off">'
  +'<div class="b2b-form-grid">'
  +'<label>Nombre <input name="label" placeholder="Ej. Vaperalia"></label>'
  +'<label>Dominio <input name="domain" placeholder="ej. vaperalia.es" required></label>'
  +'<label>URL de acceso <input name="login" type="url" placeholder="https://vaperalia.es/autenticacion" required></label>'
  +'<label>Usuario o email <input name="username" placeholder="Vacío conserva el guardado" required></label>'
  +'<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px">'
  +'<label style="flex:0 1 250px;min-width:190px">Contraseña <div class="b2b-pass-wrap"><input name="password" type="password" autocomplete="new-password" placeholder="Vacía conserva la guardada" required><button type="button" class="btn secondary b2b-pass-toggle" data-b2b-toggle-pass aria-pressed="false" aria-label="Mostrar contraseña">👁 Mostrar</button></div></label>'
  +'<div class="b2b-form-actions" style="display:flex;align-items:center;gap:6px;margin:0">'
  +'<button class="btn primary" type="submit" data-b2b-submit>Guardar acceso B2B</button>'
  +'<button class="btn secondary" type="button" data-b2b-cancel hidden>Cancelar</button>'
  +'</div>'
  +'<input type="search" data-b2b-filter placeholder="Buscar proveedor…" aria-label="Buscar proveedor" style="flex:0 1 210px;min-width:150px">'
  +'<p role="status" class="small muted" style="margin:0;flex:1 1 180px;align-self:center;font-size:12px" data-b2b-credentials-status></p>'
  +'</div>'
  +'</div>'
  +'</form>'
  +'<div class="b2b-cards-grid" data-b2b-accounts></div>'
  +'<dialog class="tpv-stock-dialog" data-b2b-view-dialog aria-label="Detalle de acceso B2B" style="width:min(460px,94vw);padding:0;border:1px solid var(--line,#dbe4ee);border-radius:14px">'
  +'<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line,#e2e8f0)"><strong data-b2b-view-title style="font-size:16px">Acceso B2B</strong><button type="button" class="btn secondary" data-b2b-view-close style="min-height:30px;padding:4px 10px">×</button></div>'
  +'<div data-b2b-view-body style="padding:16px 18px;display:grid;gap:10px;font-size:13.5px"></div>'
  +'<div style="display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--line,#e2e8f0)"><button type="button" class="btn secondary" data-b2b-view-edit>Modificar</button><button type="button" class="btn primary" data-b2b-view-close>Cerrar</button></div>'
  +'</dialog>';

 const form=element.querySelector('[data-b2b-credentials]');
 const accountList=element.querySelector('[data-b2b-accounts]');
 const accountStatus=element.querySelector('[data-b2b-credentials-status]');
 const submitBtn=element.querySelector('[data-b2b-submit]');
 const cancelBtn=element.querySelector('[data-b2b-cancel]');
 const refreshBtn=element.querySelector('[data-b2b-refresh]');
 const togglePassBtn=element.querySelector('[data-b2b-toggle-pass]');
 const filterInput=element.querySelector('[data-b2b-filter]');
 const viewDialog=element.querySelector('[data-b2b-view-dialog]');
 const viewTitle=element.querySelector('[data-b2b-view-title]');
 const viewBody=element.querySelector('[data-b2b-view-body]');
 let viewingDomain=null;
 let filterQuery='';

 const setPasswordVisible=visible=>{
  const password=form.elements.password;
  if(password)password.type=visible?'text':'password';
  if(togglePassBtn){
   togglePassBtn.setAttribute?.('aria-pressed',visible?'true':'false');
   togglePassBtn.setAttribute?.('aria-label',visible?'Ocultar contraseña':'Mostrar contraseña');
   togglePassBtn.textContent=visible?'👁 Ocultar':'👁 Mostrar';
  }
 };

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
  setPasswordVisible(false);
  syncFormMode();
 };

 const renderAccounts=()=>{
  if(!accounts.length){
   accountList.innerHTML='<p class="small muted">No hay accesos B2B guardados todavía.</p>';
   return;
  }
  const q=filterQuery.trim().toLowerCase();
  const visible=q
   ? accounts.filter(row=>[row.label,row.domain,row.login_url].some(v=>String(v||'').toLowerCase().includes(q)))
   : accounts;
  if(!visible.length){
   accountList.innerHTML='<p class="small muted">Ningún proveedor coincide con «'+esc(filterQuery.trim())+'».</p>';
   return;
  }
  accountList.innerHTML=visible.map(row=>{
   const rawLabel=String(row.label||'').trim();
   const title=rawLabel&&rawLabel!==row.domain&&!rawLabel.startsWith('http')?rawLabel:row.domain;
   const loginUrl=row.login_url||'Sin URL';
   const hasCreds=row.has_username===undefined?true:Boolean(row.has_username&&row.has_password);
   const credBadge=hasCreds
    ?'<span style="display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0">✓ En Vault</span>'
    :'<span style="display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;background:#fffbeb;color:#b45309;border:1px solid #fde68a">Sin credenciales</span>';
   const btnStyle='padding:4px 7px;min-height:28px;font-size:11.5px;flex:1 1 0;white-space:nowrap;text-align:center';
   return '<section class="b2b-card" data-b2b-card="'+esc(row.domain)+'">'
    +'<div class="b2b-card-head" style="display:flex;align-items:center;justify-content:space-between;gap:6px"><strong title="'+esc(title)+'">'+esc(title)+'</strong>'+credBadge+'</div>'
    +'<div class="b2b-card-meta">'
    +'<span class="b2b-user muted"><strong>Dominio:</strong> '+esc(row.domain)+'</span>'
    +'<span class="b2b-url muted" title="'+esc(loginUrl)+'"><strong>URL:</strong> '+esc(loginUrl)+'</span>'
    +'</div>'
    +'<div class="inline-actions" style="display:flex;flex-wrap:nowrap;gap:5px;width:100%">'
    +'<button type="button" class="btn secondary" style="'+btnStyle+'" data-b2b-view="'+esc(row.domain)+'">Ver</button>'
    +'<button type="button" class="btn secondary" style="'+btnStyle+'" data-b2b-edit="'+esc(row.domain)+'">Modificar</button>'
    +'<button type="button" class="btn secondary" style="'+btnStyle+'" data-b2b-duplicate="'+esc(row.domain)+'">Duplicar</button>'
    +'<button type="button" class="btn danger" style="'+btnStyle+'" data-b2b-remove="'+esc(row.domain)+'">Borrar</button>'
    +'</div></section>';
  }).join('');
 };

 if(filterInput){
  filterInput.oninput=()=>{
   filterQuery=filterInput.value||'';
   renderAccounts();
  };
 }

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
  if(button===togglePassBtn||button.dataset?.b2bTogglePass!==undefined){
   setPasswordVisible(form.elements.password.type==='password');
   return;
  }
  if(button===refreshBtn){
   void loadAccounts();
   return;
  }
  if(button===cancelBtn){
   resetForm();
   accountStatus.textContent='Edición cancelada.';
   return;
  }
  if(button.dataset.b2bView){
   const row=accounts.find(a=>a.domain===button.dataset.b2bView);
   if(!row||!viewDialog)return;
   viewingDomain=row.domain;
   const rawLabel=String(row.label||'').trim();
   const title=rawLabel&&rawLabel!==row.domain&&!rawLabel.startsWith('http')?rawLabel:row.domain;
   const updatedTxt=row.updated_at?new Date(row.updated_at).toLocaleString('es-ES'):'—';
   if(viewTitle)viewTitle.textContent=title;
   if(viewBody){
    viewBody.innerHTML='<div class="small muted">Cargando credenciales desde Vault…</div>';
   }
   viewDialog.showModal?.();
   void (async()=>{
    try{
     const detail=await gateway.getAccount(row.domain);
     if(!active()||viewingDomain!==row.domain||!viewBody)return;
     const u=String(detail?.username||'');
     const p=String(detail?.password||'');
     viewBody.innerHTML=''
      +'<div><strong>Dominio:</strong> '+esc(row.domain)+'</div>'
      +'<div><strong>URL de acceso:</strong> '+(row.login_url?'<a href="'+esc(row.login_url)+'" target="_blank" rel="noopener noreferrer">'+esc(row.login_url)+' ↗</a>':'—')+'</div>'
      +'<div><strong>Usuario o email:</strong> '+(u?'<code>'+esc(u)+'</code>':'<span style="color:#b45309">No guardado</span>')+'</div>'
      +'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><strong>Contraseña:</strong> '+(p?'<code data-b2b-view-pass data-secret="'+esc(p)+'" data-shown="0">••••••••</code><button type="button" class="btn secondary" data-b2b-view-toggle style="min-height:26px;padding:2px 8px;font-size:11.5px">👁 Mostrar</button>':'<span style="color:#b45309">No guardada</span>')+'</div>'
      +'<div class="small muted"><strong>Actualizado:</strong> '+esc(updatedTxt)+'</div>';
    }catch(err){
     if(active()&&viewingDomain===row.domain&&viewBody){
      viewBody.innerHTML='<div style="color:#b91c1c">'+esc(err?.message||'No se pudieron leer las credenciales.')+'</div>';
     }
    }
   })();
   return;
  }
  if(button.hasAttribute('data-b2b-view-toggle')){
   const el=viewBody?.querySelector('[data-b2b-view-pass]');
   if(!el)return;
   const shown=el.getAttribute('data-shown')==='1';
   el.textContent=shown?'••••••••':(el.getAttribute('data-secret')||'');
   el.setAttribute('data-shown',shown?'0':'1');
   button.textContent=shown?'👁 Mostrar':'👁 Ocultar';
   return;
  }
  if(button.hasAttribute('data-b2b-view-close')){
   viewDialog?.close?.();
   return;
  }
  if(button.hasAttribute('data-b2b-view-edit')){
   const dom=viewingDomain;
   viewDialog?.close?.();
   if(dom){
    const editBtn=element.querySelector('[data-b2b-edit="'+CSS.escape(dom)+'"]');
    editBtn?.click();
   }
   return;
  }
  if(button.dataset.b2bEdit){
   const row=accounts.find(a=>a.domain===button.dataset.b2bEdit);
   if(!row)return;
   editingDomain=row.domain;
   const rawLabel=String(row.label||'').trim();
   form.elements.label.value=rawLabel&&!rawLabel.startsWith('http')?rawLabel:row.domain;
   form.elements.domain.value=row.domain;
   form.elements.login.value=row.login_url||'';
   form.elements.username.value='';
   form.elements.password.value='';
   setPasswordVisible(false);
   syncFormMode();
   accountStatus.textContent='Cargando credenciales de '+row.domain+'…';
   void (async()=>{
    try{
     const detail=await gateway.getAccount(row.domain);
     if(!active()||editingDomain!==row.domain)return;
     form.elements.username.value=String(detail?.username||'');
     form.elements.password.value=String(detail?.password||'');
     accountStatus.textContent='Editando '+row.domain+'.';
    }catch(err){
     if(active()&&editingDomain===row.domain){
      accountStatus.textContent=err?.message||'Editando '+row.domain+' (deja usuario/contraseña vacíos para conservar los guardados).';
     }
    }
   })();
   form.elements.login.focus?.();
   return;
  }
  if(button.dataset.b2bDuplicate){
   const row=accounts.find(a=>a.domain===button.dataset.b2bDuplicate);
   if(!row)return;
   editingDomain=null;
   const rawLabel=String(row.label||'').trim();
   const baseLabel=rawLabel&&!rawLabel.startsWith('http')?rawLabel:row.domain;
   form.elements.label.value=baseLabel+' (copia)';
   form.elements.domain.value='';
   form.elements.login.value=row.login_url||'';
   form.elements.username.value='';
   form.elements.password.value='';
   setPasswordVisible(false);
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
