import {WEBSITE_CHOICES} from './website-registry.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';
import {esc} from './utils.js?v=5f847cdbe2961490618072c68ea8e67a0ae90c32';

const shops=()=>WEBSITE_CHOICES.map(s=>[s.key,s.name]);
const offline=['tpvtienda','bo_order','totuscentralconnector'];
export function headerWatchHtml(state,busy,headerData=null){
 if(headerData?.connector_mode){
  const active=Number(headerData.active_rules||0)>0;
  const lastSync=headerData.last_sync_at?new Date(headerData.last_sync_at).toLocaleString('es-ES'):'';
  return '<section class="header-watch"><strong>Conector PrestaShop · '+(active?'Activo en tiempo real':'Sin tiendas vinculadas')+'</strong><p class="small">'+(active?'Los pedidos online llegan al instante desde el conector de cada web, sin consultas periódicas al servidor.':'Vincula el conector PrestaShop en APIs para recibir pedidos online en tiempo real.')+'</p>'+(lastSync?'<small>Última sincronización del conector: '+esc(lastSync)+'</small>':'')+'</section>';
 }
 if(!state)return '<p class="small muted">Comprobando conector de pedidos…</p>';
 const watch=state.watch,active=watch?.enabled===true;
 return '<section class="header-watch"><strong>Conector PrestaShop · '+(active?'Activo':'Desactivado')+'</strong><p class="small">Los pedidos online llegan desde el conector de cada web.</p></section>';
}
export function headerWatchData(panel,state,{toggle=false,run=false}={}){
 const watch=state?.watch,stores=[...panel.querySelectorAll('[data-watch-store]:checked')].map(el=>el.dataset.watchStore);
 if(!stores.length)throw Error('Selecciona al menos una tienda para los avisos.');
 const offline_modules=Object.fromEntries(stores.map(store=>{
  const values=panel.querySelector('[data-watch-offline="'+store+'"]')?.value.split(',').map(v=>v.trim()).filter(Boolean)||offline;
  if(!values.length||values.some(v=>!/^[-a-zA-Z0-9_]{1,100}$/.test(v)))throw Error('Revisa los orígenes físicos de '+store+'.');
  return [store,[...new Set(values)]];
 }));
 return {enabled:toggle?!watch?.enabled:watch?.enabled===true,stores,offline_modules,interval_minutes:Number(panel.querySelector('[data-watch-minutes]')?.value||2),run_now:run};
}
