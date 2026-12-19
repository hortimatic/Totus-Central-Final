import {WEBSITE_CHOICES,websiteName} from './website-registry.js?v=7baf54aff56be819921fd49e3505dba9b7d50e3f';
import {esc} from './utils.js?v=7baf54aff56be819921fd49e3505dba9b7d50e3f';
import {headerWatchHtml,headerWatchData} from './header-order-watch.js?v=7baf54aff56be819921fd49e3505dba9b7d50e3f';

// Header consumes the scheduler's confirmed online deliveries. No additional
// catalogue polling and no classification based on the payment description.
export function createOnlineOrderBell({rpc,actor,can,canEdit=()=>false,isHome=()=>false,onNavigate,onOpenOrder,onChangeOrderState=null}){
 let hiddenKeys=null,host=null,button=null,panel=null,owner='',epoch=0,timer=null,busy=false,data=null,error='',notice='',seenCount=null,watchState=null,settingsRequested=false;
 const valid=(who,n)=>host?.isConnected&&actor()===who&&owner===who&&epoch===n;
 const key=row=>row.store+':'+row.order_id;
 const filtered=()=>data?.config?.enabled===false?[]:(data?.rows||[]).filter(row=>(data.config.stores||[]).includes(row.store)&&(!isHome()||!hiddenKeys?.has(key(row))));
 async function dismiss(id){
  const who=owner,n=epoch;
  if(busy||!valid(who,n)||!isHome()||!can('ventas')||!hiddenKeys||!filtered().some(r=>key(r)===id))return;
  busy=true;render();
  try{
   // Never resubmit the whole preferences snapshot from a possibly stale tab.
   const next=await rpc('totus_home_notice_dismissals',{p_key:id});
   if(!valid(who,n))return;
   if(!Array.isArray(next?.keys)||!next.keys.includes(id))throw Error();
   hiddenKeys=new Set(next.keys);error='';
  }catch(e){if(valid(who,n))error=e?.code==='22023'?'No se pudo retirar el aviso. Comprueba el límite de 500 descartes.':'No se confirmó la retirada del aviso. Actualiza para comprobarlo.';}
  finally{if(valid(who,n)){busy=false;render();}}
 }
 async function changeOrderState(btn){
  const who=owner,n=epoch;
  if(busy||!valid(who,n)||!canEdit()||!onChangeOrderState)return;
  const card=btn.closest('.header-order-notice');
  const select=card?.querySelector('[data-online-order-state-select]');
  const emailInput=card?.querySelector('[data-online-order-state-email]');
  const store=btn.dataset.store,orderId=btn.dataset.order,nextStateId=select?.value,sendEmail=Boolean(emailInput?.checked);
  const currentState=btn.dataset.currentState||'';
  if(!store||!orderId||!nextStateId)return;
  if(String(currentState)===String(nextStateId)){error='';notice='El pedido ya tiene ese estado en PrestaShop.';render();return;}
  busy=true;error='';notice='';render();
  try{
   await onChangeOrderState({store,orderId,nextStateId,sendEmail});
   if(!valid(who,n))return;
   busy=false;
   await refresh();
   if(!valid(who,n))return;
   notice='Estado del pedido #'+orderId+' actualizado y stock sincronizado con PrestaShop.';
   render();
  }catch(e){
   if(valid(who,n)){error=e?.message||'No se pudo cambiar el estado del pedido.';busy=false;render();}
  }
 }
 function render(){
  if(!host)return;
  const rows=filtered(),seen=new Set(data?.config?.seen||[]),unread=rows.filter(r=>!seen.has(key(r))).length,settingsOpen=settingsRequested||panel.querySelector('[data-watch-settings]')?.open;
  const watchInputs=[...panel.querySelectorAll('[data-watch-store],[data-watch-offline],[data-watch-minutes]')].map(el=>({key:el.dataset.watchStore?'[data-watch-store="'+el.dataset.watchStore+'"]':el.dataset.watchOffline?'[data-watch-offline="'+el.dataset.watchOffline+'"]':'[data-watch-minutes]',value:el.value,checked:el.checked}));
  button.hidden=!can('ventas');button.setAttribute('aria-label','Pedidos online: '+(data?unread+' sin leer':'consulta pendiente'));button.title=error||button.getAttribute('aria-label');
  button.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg><span class="header-count '+(unread?'has-alert':'')+'">'+(data?(unread>99?'99+':unread):'—')+'</span>';
  if(seenCount!==null&&unread>seenCount)button.classList.add('has-new-order');seenCount=unread;
  panel.innerHTML='<header><strong>Pedidos online</strong><button type="button" data-online="close" aria-label="Cerrar pedidos online">×</button></header><p class="small muted">Los pedidos web de las tiendas aparecen aquí automáticamente vía conector PrestaShop. Cada aviso permite abrir su ficha completa.</p>'+headerWatchHtml(watchState,busy,data)+
   (error?'<p role="alert">'+esc(error)+'</p>':'')+(notice?'<p class="small header-order-feedback" role="status">'+esc(notice)+'</p>':'')+'<div class="header-order-options"><label><input type="checkbox" data-online-config="enabled" '+(data?.config?.enabled!==false?'checked':'')+'> Mostrar avisos</label>'+WEBSITE_CHOICES.map(s=>[s.key,s.name]).map(([id,name])=>'<label><input type="checkbox" data-online-store="'+id+'" '+(data?.config?.stores?.includes(id)?'checked':'')+'>'+name+'</label>').join('')+'</div><div class="header-order-actions"><button type="button" data-online="refresh" '+(busy?'disabled':'')+'>Actualizar</button><button type="button" data-online="seen" '+(!data||busy?'disabled':'')+'>Marcar leídos</button></div><p class="small" role="status">'+esc(busy?'Consultando avisos…':!data?'Consulta pendiente.':data.connector_mode?(data.active_rules>0?'Conector en tiempo real ('+data.active_rules+' tiendas) · '+unread+' sin leer · últimos 7 días':'Sin conectores activos · vincula la tienda en APIs.'):watchState?.watch?.enabled?'Detección automática activa · '+unread+' sin leer · últimos 7 días':data.active_rules===0?'Activa la detección automática para recibir los pedidos aquí, sin canal de chat.':data.active_rules+' reglas activas · '+unread+' sin leer · últimos 7 días')+'</p><div class="header-order-list">'+rows.map(row=>{
    const match=String(row.body||'').match(/Fecha: (\d{4}-\d{2}-\d{2})/),date=match?.[1]||'';
    const remove=isHome()&&hiddenKeys?'<button type="button" data-online="dismiss" data-notice="'+esc(key(row))+'" aria-label="Quitar aviso del pedido '+esc(row.order_id)+' de '+esc(websiteName(row.store))+'" '+(busy?'disabled':'')+'>×</button>':'';
    const storeStates=Array.isArray(data?.order_states?.[row.store])?data.order_states[row.store]:[];
    const currentState=row.current_state==null?'':String(row.current_state);
    const stateControl=canEdit()&&onChangeOrderState&&storeStates.length?'<div class="header-order-state-editor"><label>Estado en PrestaShop <select data-online-order-state-select data-store="'+esc(row.store)+'" data-order="'+esc(row.order_id)+'" '+(busy?'disabled':'')+'>'+storeStates.map(st=>'<option value="'+esc(st.id)+'" '+(String(st.id)===currentState?'selected':'')+'>'+esc(st.name)+'</option>').join('')+'</select></label><label class="header-order-state-email"><input type="checkbox" data-online-order-state-email '+(busy?'disabled':'')+'> Enviar email al cliente</label><button type="button" class="btn primary" data-online="change-order-state" data-store="'+esc(row.store)+'" data-order="'+esc(row.order_id)+'" data-current-state="'+esc(currentState)+'" '+(busy?'disabled':'')+'>Cambiar estado y sincronizar</button></div>':'';
    return '<article class="header-order-notice '+(!seen.has(key(row))?'is-unread':'')+'">'+remove+'<strong>'+esc(websiteName(row.store))+' · Pedido #'+esc(row.order_id)+'</strong><pre>'+esc(row.body)+'</pre>'+stateControl+'<button type="button" data-online="order" data-store="'+esc(row.store)+'" data-order="'+esc(row.order_id)+'" data-date="'+esc(date)+'" '+(!date?'disabled':'')+'>Ver pedido, datos e imágenes</button></article>';
   }).join('')+(data&&!rows.length?'<p>No hay avisos para las tiendas seleccionadas.</p>':'')+'</div>';
  if(settingsOpen&&panel.querySelector('[data-watch-settings]')){const settings=panel.querySelector('[data-watch-settings]');settings.open=true;if(settingsRequested){settings.querySelector('summary')?.focus({preventScroll:true});settingsRequested=false;}}
  for(const input of watchInputs){const el=panel.querySelector(input.key);if(el){el.value=input.value;if(el.type==='checkbox')el.checked=input.checked;}}
 }
 async function refresh(){
  if(busy||!host||!can('ventas')||document.visibilityState==='hidden')return;
  const who=owner,n=epoch;busy=true;render();
  try{const next=await rpc('totus_header_online_orders',{p_action:'read',p_data:{}});if(!valid(who,n))return;if(!Array.isArray(next?.rows)||!Array.isArray(next.config?.seen)||!Array.isArray(next.config?.stores))throw Error('Respuesta de avisos incompleta.');if(next.rows.some(r=>!WEBSITE_CHOICES.map(s=>s.key).includes(r.store)||!/^\d{1,15}$/.test(r.order_id)||typeof r.body!=='string'))throw Error('Aviso sin identidad verificable.');data=next;watchState=next.connector_mode?null:watchState;error='';
   if(isHome()){
    try{
     const result=await rpc('totus_home_notice_dismissals',{p_key:null});
     if(!valid(who,n))return;
     if(!Array.isArray(result?.keys))throw Error();
     hiddenKeys=new Set(result.keys);
    }catch{
     if(!valid(who,n))return;
     hiddenKeys=null;error='No se pudieron consultar los avisos retirados de Inicio.';
    }
   }else hiddenKeys=null;
  }
  catch(e){if(valid(who,n)){data=null;error='No se pudieron actualizar los avisos: '+(e.message||'revisa la conexión.');}}
  finally{if(valid(who,n)){busy=false;render();}}
 }
 async function save(config){
  if(busy||!data)return;const who=owner,n=epoch;busy=true;render();
  try{const next=await rpc('totus_header_online_orders',{p_action:'save',p_data:config});if(!valid(who,n))return;if(!next?.config||!Array.isArray(next.rows))throw Error('No se confirmó el guardado.');data=next;error='';}
  catch(e){if(valid(who,n))error='No se guardó la configuración: '+e.message;}
  finally{if(valid(who,n)){busy=false;render();}}
 }
 async function configureWatch(action){
  if(busy||!watchState?.can_configure)return;
  let payload;try{payload=headerWatchData(panel,watchState,{toggle:action==='watch-toggle',run:action==='watch-run'});}catch(e){error=e.message;render();return;}
  const who=owner,n=epoch;busy=true;render();
  try{const result=await rpc('totus_online_order_watch',{p_data:payload});if(!valid(who,n))return;watchState=result;error='';}
  catch(e){if(valid(who,n))error='No se guardó la detección: '+e.message;}
  finally{if(valid(who,n)){busy=false;render();}}
 }
 const close=()=>{if(panel){panel.hidden=true;button.setAttribute('aria-expanded','false');}};
 const outside=e=>{if(host&&!e.composedPath().includes(host))close();};
 const keyboard=e=>{if(e.key==='Escape'&&panel&&!panel.hidden){close();button.focus();}};
 return {start(container){this.stop();owner=actor();if(!owner||!can('ventas'))return;host=container;button=document.createElement('button');button.type='button';button.className='header-online-bell';button.setAttribute('aria-expanded','false');panel=document.createElement('div');panel.className='header-online-orders';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Avisos de pedidos online');host.append(button,panel);
   button.onclick=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));button.classList.remove('has-new-order');if(!panel.hidden)void refresh();};
   panel.onclick=e=>{const b=e.target.closest('[data-online]');if(!b||b.disabled)return;const action=b.dataset.online;if(action==='dismiss'){void dismiss(b.dataset.notice);return;}if(action==='change-order-state'){void changeOrderState(b);return;}if(action.startsWith('watch-')){void configureWatch(action);return;}if(action==='close'){close();return;}if(action==='refresh'){notice='';void refresh();return;}if(action==='seen'){void save({...data.config,seen:[...new Set([...(data.config.seen||[]),...filtered().map(key)])].slice(-500)});return;}if(action==='rules'){close();void onNavigate('automatizaciones');return;}if(action==='order'&&WEBSITE_CHOICES.map(s=>s.key).includes(b.dataset.store)&&/^\d{1,15}$/.test(b.dataset.order)&&/^\d{4}-\d{2}-\d{2}$/.test(b.dataset.date)){close();void onOpenOrder({store:b.dataset.store,order:b.dataset.order,date:b.dataset.date});}};
   panel.onchange=e=>{if(!data||busy)return;if(e.target.matches('[data-online-config],[data-online-store]'))void save({...data.config,enabled:panel.querySelector('[data-online-config]').checked,stores:[...panel.querySelectorAll('[data-online-store]:checked')].map(el=>el.dataset.onlineStore)});};
   document.addEventListener('click',outside);document.addEventListener('keydown',keyboard);render();void refresh();timer=setInterval(()=>void refresh(),60000);
  },open(){if(!host?.isConnected||owner!==actor()||!can('ventas'))throw Error('No tienes acceso a los avisos de pedidos.');panel.hidden=false;button.setAttribute('aria-expanded','true');button.classList.remove('has-new-order');render();void refresh();panel.querySelector('[data-online=close]')?.focus({preventScroll:true});},openSettings(){if(!host?.isConnected||!can('ventas'))throw Error('No tienes acceso a los avisos de pedidos.');if(watchState?.can_configure===false)throw Error('Administración configura la detección común de las tiendas.');settingsRequested=true;panel.hidden=false;button.setAttribute('aria-expanded','true');render();void refresh();},refresh,refreshAccess(){if(!isHome())hiddenKeys=null;if(!can('ventas')){data=null;watchState=null;if(button)button.hidden=true;close();}else if(host){button.hidden=false;void refresh();}},stop(){hiddenKeys=null;epoch++;clearInterval(timer);timer=null;document.removeEventListener('click',outside);document.removeEventListener('keydown',keyboard);button?.remove();panel?.remove();host=button=panel=null;owner='';data=null;watchState=null;error='';notice='';busy=false;seenCount=null;settingsRequested=false;}};
}
