import {esc} from './utils.js?v=6d69822add9b917e8e6eb8abdc7e10cacf65b13a';
import {directoryText} from './contact-directory-core.js?v=6d69822add9b917e8e6eb8abdc7e10cacf65b13a';
import {confirmProductDialog} from './productos-dialogs.js?v=6d69822add9b917e8e6eb8abdc7e10cacf65b13a';
import {createCategorySession} from './product-categories-session.js?v=6d69822add9b917e8e6eb8abdc7e10cacf65b13a';
import {categoryHierarchy,categoryDescendants} from './product-categories-core.js?v=6d69822add9b917e8e6eb8abdc7e10cacf65b13a';

export function createCategoriesWorkspace({rpc,invoke,actor,can,storeName,onChanged=()=>{},onState=()=>{}}){
 const session=createCategorySession({rpc,invoke,actor,can}),cache=new Map();
 let host=null,shop=null,owner=null,epoch=0,busy=false,message='',query='',statusFilter='all',direction='asc',sortField='name',data=null,editor=null;
 const valid=(el,n,who)=>host===el&&el?.isConnected&&epoch===n&&owner===who&&actor()===who;
 const language=()=>String((data?.languages.find(l=>l.iso_code==='es'&&String(l.active)==='1')||data?.languages.find(l=>String(l.active)==='1'))?.id||'');
 const localized=()=>{
  const tree=categoryHierarchy((data?.items||[]).map(row=>({...row,__label:directoryText(row.name,language())})),{query,direction,sortField});
  if(statusFilter==='active')return tree.filter(r=>['1',1].includes(r.active));
  if(statusFilter==='inactive')return tree.filter(r=>!['1',1].includes(r.active));
  return tree;
 };
 function renderTableBody(rows,editable,name){
  const tbody=host?.querySelector('.prd-category-table tbody');
  const countEl=host?.querySelector('[data-category-count]');
  const noticeEl=host?.querySelector('.prd-category-notice');
  if(!tbody)return false;
  const allItems=data?.items||[];
  const childCounts=new Map();for(const r of allItems){const p=String(r.id_parent||'0');childCounts.set(p,(childCounts.get(p)||0)+1);}
  if(countEl)countEl.textContent=rows.length+' de '+allItems.length+' categorías'+(data?.checkedAt?' · '+new Date(data.checkedAt).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}):'');
  if(noticeEl)noticeEl.textContent=busy?'Sincronizando las categorías de '+name+'…':message;
  const canDelete=!!data?.website&&editable&&(can('delete')||can('edit'));
  tbody.innerHTML=rows.map(row=>{
   const isRoot=String(row.id_parent)==='0'||String(row.is_root_category)==='1'||String(row.id)==='1'||String(row.id)==='2';
   const children=childCounts.get(String(row.id))||0;
   const active=['1',1].includes(row.active);
   const badges=(isRoot?'<span class="prd-cat-tag prd-cat-tag--root">Principal</span>':'')+(children?'<span class="prd-cat-tag">'+children+' subcat.</span>':'');
   const deleteBtn=canDelete&&!isRoot&&!children?'<button class="btn secondary" type="button" data-category-action="delete" data-id="'+esc(row.id)+'" '+(busy?'disabled':'')+' aria-label="Eliminar '+esc(row.label)+'">Eliminar</button>':'';
   return '<tr><td><span class="prd-category-name" style="--category-depth:'+Math.min(row.depth,12)+'" title="'+esc(row.path)+'">'+(row.depth?'<span class="prd-cat-branch" aria-hidden="true">↳ </span>':'')+'<strong>'+esc(row.label)+'</strong>'+badges+'</span></td><td>'+esc(row.id)+'</td><td><span class="prd-cat-status '+(active?'prd-cat-status--on':'prd-cat-status--off')+'">'+(active?'Activa':'Inactiva')+'</span></td><td><div class="inline-actions"><button class="btn secondary" type="button" data-category-action="edit" data-id="'+esc(row.id)+'" '+(busy||!editable||!can('edit')?'disabled':'')+' aria-label="Editar '+esc(row.label)+'">Editar</button><button class="btn secondary" type="button" data-category-action="child" data-id="'+esc(row.id)+'" '+(busy||!editable||!can('create')?'disabled':'')+' aria-label="Crear subcategoría de '+esc(row.label)+'">Subcategoría</button>'+deleteBtn+'</div></td></tr>';
  }).join('')+(rows.length?'':'<tr><td colspan="4">'+(query||statusFilter!=='all'?'No hay categorías para este filtro.':'Todavía no hay categorías en esta tienda.')+'</td></tr>');
  return true;
 }
 function render(partial=false){
  if(!host)return;
  const rows=localized(),allItems=data?.items||[],editable=!!data&&(!data.website||data.connected),name=storeName(shop);
  if(partial&&renderTableBody(rows,editable,name))return;
  const activeCount=allItems.filter(r=>['1',1].includes(r.active)).length,inactiveCount=allItems.length-activeCount,subCount=allItems.filter(r=>!['0','1','2'].includes(String(r.id_parent||'0'))).length;
  const heading=(field,label)=>'<th aria-sort="'+(sortField===field?(direction==='asc'?'ascending':'descending'):'none')+'"><button type="button" class="tc-sort-button" data-category-action="sort" data-field="'+field+'" aria-label="Ordenar categorías por '+label+'">'+label+' <span class="tc-sort-arrow" aria-hidden="true">'+(sortField===field?(direction==='asc'?'↑':'↓'):'↕')+'</span></button></th>';
  host.innerHTML='<section class="prd-categories" aria-label="Categorías y subcategorías"><header class="prd-category-heading"><div><h3>Categorías y subcategorías</h3><p>'+esc(name)+(data?.website?' · Web vinculada (sincronización bidireccional)':' · Tienda física')+'</p></div><div class="inline-actions"><button type="button" class="btn secondary" data-category-action="refresh" '+(busy?'disabled':'')+'>'+(data?.website?'Sincronizar con la web':'Actualizar')+'</button><button type="button" class="btn primary" data-category-action="create" '+(busy||!editable||!can('create')?'disabled':'')+'>Crear categoría</button></div></header><div class="prd-category-summary" aria-label="Resumen de categorías"><span>Total: <b>'+allItems.length+'</b></span><span>Activas: <b>'+activeCount+'</b></span><span>Inactivas: <b>'+inactiveCount+'</b></span><span>Subcategorías: <b>'+subCount+'</b></span></div><div class="prd-category-tools"><label>Buscar categoría<input type="search" data-category-query placeholder="Nombre, ID o ruta" value="'+esc(query)+'" '+(busy?'disabled':'')+'></label><label>Estado<select data-category-status '+(busy?'disabled':'')+'>'+[['all','Todas'],['active','Solo activas'],['inactive','Solo inactivas']].map(([v,l])=>'<option value="'+v+'" '+(statusFilter===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><span data-category-count>'+rows.length+' de '+allItems.length+' categorías'+(data?.checkedAt?' · '+new Date(data.checkedAt).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}):'')+'</span></div><p role="status" class="prd-category-notice">'+esc(busy?'Sincronizando las categorías de '+name+'…':message)+'</p><div class="prd-category-table"><table><thead><tr>'+heading('name','Nombre')+heading('id','ID')+heading('active','Estado')+'<th>Acciones</th></tr></thead><tbody></tbody></table></div><p class="small muted">'+(data?.website?'Los cambios se publican en '+esc(name)+' y se reflejan automáticamente aquí. Pulsa «Sincronizar con la web» para traer cambios hechos en PrestaShop.':'Estas categorías se guardan en '+esc(name)+' y están disponibles en sus productos.')+'</p></section>';
  renderTableBody(rows,editable,name);
 }
 async function refresh(sync=false,{autoSync=false}={}){
  if(busy||!host)return;const el=host,n=epoch,who=owner;busy=true;message='';render();
  try{let next=await session.load(shop);if(!valid(el,n,who))return;data=next;render();if((sync||autoSync)&&next.website&&next.connected){next=await session.synchronize();if(!valid(el,n,who))return;data=next;await onChanged(shop);}cache.set(shop,{...data,cachedAt:Date.now()});message=(sync||autoSync)&&data.website?'Categorías de la web verificadas y guardadas en '+storeName(shop)+'.':'';}
  catch(e){if(valid(el,n,who))message=e.message;}
  finally{if(valid(el,n,who)){busy=false;render();}}
 }
 async function removeCategory(id){
  if(busy||editor||!data)return;
  const el=host,n=epoch,who=owner,target=shop,row=data.items.find(r=>String(r.id)===String(id));
  if(!row)return;
  const label=directoryText(row.name,language())||'#'+id;
  if(!await confirmProductDialog(el,'¿Eliminar definitivamente la categoría «'+label+'» de '+storeName(target)+'? Solo se eliminará si no tiene subcategorías ni productos asociados.',{title:'Eliminar categoría',acceptLabel:'Eliminar'}))return;
  if(!valid(el,n,who)||shop!==target)return;
  busy=true;message='Eliminando categoría en '+storeName(target)+'…';render();
  try{
   await session.remove(id);if(!valid(el,n,who))return;
   data=await session.synchronize();if(!valid(el,n,who))return;
   cache.set(target,data);await onChanged(target);
   message='Categoría «'+label+'» eliminada y sincronizada en '+storeName(target)+'.';
  }catch(e){if(valid(el,n,who))message=e.message;}
  finally{if(valid(el,n,who)){busy=false;render();}}
 }
 async function edit(id=null,parentId=null){
  if(busy||editor||!data||!can(id?'edit':'create'))return;
  const el=host,n=epoch,who=owner,target=shop,website=data.website,revision=data.revision;
  const row=id?data.items.find(r=>String(r.id)===id):null;if(id&&!row)return;
  const root=!!website&&!!row&&(String(row.id_parent)==='0'||String(row.is_root_category)==='1');
  const excluded=id?categoryDescendants(data.items,id):new Set(),parents=categoryHierarchy(data.items.map(r=>({...r,__label:directoryText(r.name,language())}))).filter(r=>!excluded.has(r.id));
  const dialog=document.createElement('dialog');dialog.className='directory-dialog';editor=dialog;let dirty=false,publishing=false,saved=false;
  const value=field=>directoryText(row?.[field],language());
  dialog.innerHTML='<form><header><div><h3>'+(id?'Editar categoría':parentId?'Crear subcategoría':'Crear categoría')+'</h3><p>'+esc(storeName(target))+(website?' · Web vinculada':' · Tienda física')+'</p></div><button class="btn secondary" type="button" data-category-close aria-label="Cerrar editor de categoría">×</button></header><div class="directory-form-grid"><label>Nombre<input name="name" required maxlength="128" value="'+esc(value('name'))+'"></label><label>Categoría padre<select name="id_parent" '+(root?'disabled':'')+' data-preserve-option-order>'+(website?'<option value="">Selecciona una categoría padre</option>':'<option value="0">Sin categoría padre</option>')+(root?'<option value="'+esc(row.id_parent)+'" selected>Conservar ubicación actual</option>':'')+parents.map(p=>'<option value="'+esc(p.id)+'" '+(String(row?.id_parent??parentId??'')===p.id?'selected':'')+'>'+esc(p.path)+'</option>').join('')+'</select></label><label>Estado<select name="active" '+(root?'disabled':'')+'><option value="1" '+(value('active')!=='0'?'selected':'')+'>Activa</option><option value="0" '+(value('active')==='0'?'selected':'')+'>Inactiva</option></select></label><label>Dirección amigable<input name="link_rewrite" maxlength="128" value="'+esc(value('link_rewrite'))+'" placeholder="Se genera a partir del nombre"></label><label class="span-2">Descripción<textarea name="description" maxlength="100000">'+esc(value('description'))+'</textarea></label><label>Título SEO<input name="meta_title" maxlength="255" value="'+esc(value('meta_title'))+'"></label><label>Descripción SEO<textarea name="meta_description" maxlength="512">'+esc(value('meta_description'))+'</textarea></label></div>'+(website?'<p class="small muted">Editar conserva las demás traducciones y los productos asociados. Al crear se completa el texto en los idiomas de esta web.</p>':'')+'<p role="status" data-category-output></p><footer><button class="btn secondary" type="button" data-category-close>Cancelar</button><button class="btn primary" type="submit">'+(website?'Guardar y sincronizar':'Guardar categoría')+'</button></footer></form>';
  const form=dialog.querySelector('form'),output=dialog.querySelector('[data-category-output]');
  const close=async()=>{if(publishing)return;if(dirty&&!await confirmProductDialog(dialog,'¿Descartar los cambios de esta categoría?',{title:'Cambios sin guardar',acceptLabel:'Descartar'}))return;dialog.close();};
  dialog.oncancel=e=>{e.preventDefault();void close();};dialog.onclick=e=>{e.stopPropagation();if(e.target.closest('[data-category-close]'))void close();};
  form.oninput=e=>{e.stopPropagation();dirty=true;onState({dirty:true,publishing:false});};form.onchange=e=>{e.stopPropagation();dirty=true;onState({dirty:true,publishing:false});};
  dialog.onclose=()=>{dialog.remove();if(editor===dialog)editor=null;onState({dirty:false,publishing:false});};
  form.onsubmit=async e=>{
   e.preventDefault();e.stopPropagation();if(publishing||!valid(el,n,who)||shop!==target||data.website!==website||data.revision!==revision)return;
   const fields=Object.fromEntries(new FormData(form));if(root){fields.id_parent=String(row.id_parent);fields.active='1';}
   publishing=true;onState({dirty,publishing:true});for(const control of form.elements)control.disabled=true;output.textContent=website?'Publicando y verificando en '+storeName(target)+'…':'Guardando categoría…';
   try{const result=await session.save(id,fields);if(!valid(el,n,who))return;saved=true;dirty=false;dialog.close();message='Categoría guardada y verificada en '+storeName(target)+'.';
    if(result.webPublished){try{data=await session.synchronize();message='Categoría sincronizada y verificada en '+storeName(target)+'.';}catch(error){message='La web confirmó el guardado. Falta actualizar su copia en Central: '+error.message;}}
    else data=await session.load(target);
    if(valid(el,n,who)){cache.set(target,data);await onChanged(target);render();}
   }catch(error){if(dialog.isConnected)output.textContent=error.message;}
   finally{publishing=false;onState({dirty,publishing:false});if(!saved)for(const control of form.elements)control.disabled=false;if(root){form.elements.id_parent.disabled=true;form.elements.active.disabled=true;}}
  };
  el.append(dialog);dialog.showModal();form.elements.name.focus();
 }
 function mount(el,store){
  unmount();host=el;shop=store;owner=actor();data=cache.get(store)||null;busy=false;message='';query='';statusFilter='all';render();
  host.onclick=e=>{const b=e.target.closest('[data-category-action]');if(!b||b.disabled)return;e.stopPropagation();const a=b.dataset.categoryAction;if(a==='refresh')void refresh(true);if(a==='create')void edit();if(a==='edit')void edit(b.dataset.id);if(a==='child')void edit(null,b.dataset.id);if(a==='delete')void removeCategory(b.dataset.id);if(a==='sort'){const next=b.dataset.field;if(!['name','id','active'].includes(next))return;direction=sortField===next&&direction==='asc'?'desc':'asc';sortField=next;render();}};
  host.onchange=e=>{if(e.target.matches('[data-category-query]')){e.stopPropagation();query=e.target.value;render(true);}if(e.target.matches('[data-category-status]')){e.stopPropagation();statusFilter=e.target.value;render(true);}};
  host.oninput=e=>{if(e.target.matches('[data-category-query]')){e.stopPropagation();query=e.target.value;render(true);}};
  const cached=cache.get(store);
  if(!cached||!cached.cachedAt||(Date.now()-cached.cachedAt)>120000)void refresh(false,{autoSync:!cached});
 }
 function unmount(){epoch++;if(host){host.onclick=null;host.onchange=null;host.oninput=null;}host=null;busy=false;}
 function dispose(){unmount();editor?.close();editor=null;session.dispose();cache.clear();}
 return {mount,unmount,dispose,refresh,get dirty(){return !!editor;}};
}
