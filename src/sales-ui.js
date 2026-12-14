import {salesPeriod,salesPeriodBar,salesAddresses,SALES_COLUMN_WIDTHS} from './central-sales-layout.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';

import {centralSaleRow,centralSaleLines,centralSalesMargin,centralSalesDate,readCentralSalesPeriod} from './central-sales-data.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {chooseCentralStore,rememberCentralStore} from './central-store-data.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {websiteName} from './website-registry.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {concurrentRead} from './concurrent-read.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';

import {createOrdersTablePreferences,orderDefaultWidth,sortOrderRows,renderOrdersTable,attachOrdersTable} from './prestashop-orders-table.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {enhanceProductSelects} from './productos-controls.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {approximateOrderMargin} from './prestashop-margin.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {loadOrderSellers} from './prestashop-order-seller.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {listPage} from './prestashop-list-page.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {paymentFilterChoices,paymentFilterKey,matchesPaymentFilter} from './prestashop-payment-filter.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {PRESTASHOP_STORES as REGISTERED_STORES,storeConnection,PRESTASHOP_RESOURCES,prestashopProductImage} from './prestashop-readonly.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {PRESTASHOP_QUERY_RECIPES,withinDailyWindow} from './prestashop-queries.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {orderInsights,sourceCents,ticketSourceKey} from './prestashop-insights.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {esc,money,fmtDate,isoToday,csv,download} from './utils.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {tablePagination} from './table-pagination.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {interfaceIcon} from './interface-icons.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
import {fieldHelp} from './components.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';

import {prestashopFlowStore,prestashopFlowRange} from './prestashop-flows.js?v=71c752b6b072d66ec1ed1be32e6a17d6bf6b20b3';
const tabs=[['summary','Resumen'],['orders','Pedidos y ventas'],['queries','Consultas']];
const labels={id:'ID',id_product:'Producto',id_product_attribute:'Variante',quantity:'Existencias',physical_quantity:'Unidades',sign:'Signo',date_add:'Fecha',id_stock_mvt_reason:'Motivo',id_employee:'Empleado',id_order:'Pedido',id_supply_order:'Pedido proveedor',id_shop:'Tienda origen'};
const amount=(value,code=null)=>{const cents=sourceCents(typeof value==='number'&&Number.isFinite(value)?value.toFixed(2):value);if(cents===null)return 'Sin importe válido';try{return code?new Intl.NumberFormat('es-ES',{style:'currency',currency:code}).format(cents/100):new Intl.NumberFormat('es-ES').format(cents/100)+' · moneda sin verificar';}catch{return 'Moneda no válida';}};
const button=(text,action,extra='',disabled=false)=>`<button type="button" class="btn secondary" data-prestashop-action="${action}" ${extra} ${disabled?'disabled':''}>${text}</button>`;
export function salesWorkspacePage(){
 return '<div class="page prestashop-page sales-page"><section id="salesRoot" aria-label="Ventas"><p role="status">Consultando las ventas guardadas en Central…</p></section></div>';
}
function prestashopReadiness(c){
 if(!c)return {ready:false,reason:'Sin conexión vinculada en APIs.'};
 if(!c.configured)return {ready:false,reason:'Falta la clave privada.'};
 if(!c.enabled)return {ready:false,reason:'Conexión desactivada.'};
 if(c.verified_revision!==c.revision)return {ready:false,reason:'Prueba de conexión pendiente o caducada.'};
 if(!c.real_data_authorized)return {ready:false,reason:'Lectura de datos reales pendiente de autorización.'};
 return {ready:true,reason:'API preparada para consultar'};
}
export function createSalesUI({rpc,invoke,actor,allowed,canEdit=()=>false,confirm=null,onBilling=()=>{},autoload=true,centralData=null}){
 let PRESTASHOP_STORES=REGISTERED_STORES;const salesCostCatalogues=new Map(),orderStatesByStore=new Map();
 const salesTable=Boolean(centralData);
 const salesWidth=id=>SALES_COLUMN_WIDTHS[id]||orderDefaultWidth(id);
 const displayStore=key=>centralData?PRESTASHOP_STORES.find(s=>s.key===key)?.name||'Tienda no disponible':websiteName(key);
 let stopRequested=false,pendingCentralStore='',requestDetail=null,orderTableCleanup=()=>{},orderControlsCleanup=()=>{},orderPreferences=null;const selectedOrders=new Set();
 let root=null,generation=0,connections=[],owner=null,busy=false,tab=salesTable?'orders':'summary',store='',status='Elige una tienda para comenzar.',errors=[];
 const initialFilter=()=>({from:isoToday(),to:isoToday(),start:'00:00',end:'23:59',sort:'newest',query:'',valid:'all',payment:[],product:'',daily:false,...(salesTable?{period:'day',anchor:isoToday()}: {})});
 const listPages=new Map();
 let filter=initialFilter(),density='comfortable',recipeGroup='all',recipeSearch='';
 let manualFlowsOpen=false,pagingReturn=null;
 let flows=[],flowRemove=null,requestedTab=null,requestedStore=null,deepLinkKey='';
 function flowStorage(){return prestashopFlowStore(localStorage,owner,PRESTASHOP_STORES);}
 function savedQueries(){return '<article class="card card-pad"><div class="ps-panel-title"><div><span class="eyebrow">Tu mesa de operaciones</span><h3>Consultas listas para repetir</h3><p>Guarda una consulta con su tienda, periodo móvil y horas. Ejecutarla recorre los datos reales del proveedor.</p></div><span class="badge">Ejecución manual</span></div><form data-ps-flow-form class="ps-flow-form"><label>Nombre<input name="name" required minlength="3" maxlength="100" placeholder="Revisar catálogo cada mañana"></label><label>Consulta<select name="recipe">'+PRESTASHOP_QUERY_RECIPES.filter(q=>q.target&&q.target==='orders').map(q=>'<option value="'+q.id+'">'+esc(q.name)+'</option>').join('')+'</select></label><label>Periodo<select name="period"><option value="today">Hoy</option><option value="week">Últimos 7 días</option><option value="month">Mes actual</option></select></label><label>Desde hora<input name="start" type="time" value="20:00" required></label><label>Hasta hora<input name="end" type="time" value="20:30" required></label><button class="btn primary">Guardar flujo para '+esc(displayStore(store))+'</button></form><p class="ps-scope">Las horas se aplican a la consulta de tramo horario. Se guardan preferencias de tu cuenta en este navegador, sin claves ni documentos; no son tareas programadas en el servidor.</p><div class="ps-flow-list">'+flows.map(f=>'<article><div><span class="badge">'+esc(displayStore(f.store))+'</span><h4>'+esc(f.name)+'</h4><p>'+esc(PRESTASHOP_QUERY_RECIPES.find(q=>q.id===f.recipe)?.name)+' · '+esc(({today:'Hoy',week:'Últimos 7 días',month:'Mes actual'})[f.period])+(f.recipe==='sales_window'?' · '+esc(f.start)+'–'+esc(f.end):'')+'</p></div><div class="inline-actions">'+button('Ejecutar','flow-run','data-flow="'+esc(f.id)+'"')+button('Duplicar','flow-copy','data-flow="'+esc(f.id)+'"')+button(flowRemove===f.id?'Confirmar retirada':'Retirar','flow-remove','data-flow="'+esc(f.id)+'"')+'</div></article>').join('')+(flows.length?'':empty('Prepara tu primera consulta habitual','El flujo recuerda la tienda y el alcance para que no tengas que configurarlo cada vez.'))+'</div></article>';}
 function savedQueriesPage(){return '<details class="ps-manual-flows" '+(manualFlowsOpen?'open':'')+'><summary>Consultas manuales guardadas</summary>'+savedQueries()+'</details>';}
 const customerCards=new Map(),sellerEmployees=new Map(),variantCards=new Map();
 const results=new Map(),details=new Map(),currencies=new Map(),opened=new Set(),productCards=new Map(),orderPreviews=new Map(),taxDefinitions=new Map(),detailAttempts=new Set();
 const CENTRAL_UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 async function hydrateCentralImages(chosen,lines){
  if(!centralData||typeof rpc!=='function'||!Array.isArray(lines)||!lines.length)return;
  const prefix=chosen+'|'+chosen+'|1|';
  const missing=[...new Set(lines.map(l=>String(l?.product_id||l?.productId||'').trim()).filter(id=>CENTRAL_UUID.test(id)&&!productCards.has(prefix+id)))];
  if(!missing.length)return;
  for(let start=0;start<missing.length;start+=200){
   const slice=missing.slice(start,start+200);
   try{
    const photos=await rpc('totus_home_product_media',{p_store:chosen,p_ids:slice});
    if(photos?.storeId!==chosen||!Array.isArray(photos.items))continue;
    for(const id of slice)if(!productCards.has(prefix+id))productCards.set(prefix+id,{imageUrl:''});
    for(const item of photos.items)if(item?.id)productCards.set(prefix+String(item.id),{imageUrl:item.imageUrl||''});
   }catch{}
  }
 }
 const imageFor=p=>{
  if(!p)return null;
  if(p.imageUrl)return p.imageUrl;
  try{return prestashopProductImage(p.__website||store,p?.id_default_image);}catch{return null;}
 };
 const productCard=id=>productCards.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+id);
 const previewFor=id=>orderPreviews.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+id);
 const thumbnail=(p,name='Producto')=>imageFor(p)?'<img class="ps-product-image" loading="lazy" src="'+esc(imageFor(p))+'" alt="'+esc(name)+'" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<span class=&quot;ps-product-image ps-image-empty&quot; aria-label=&quot;Imagen no disponible&quot;>Sin foto</span>\'">':'<span class="ps-product-image ps-image-empty" aria-label="Imagen no disponible">'+interfaceIcon('records')+'</span>';
 const orderThumbs=row=>{const preview=previewFor(row.id);return '<span class="ps-order-thumbs">'+(preview?.rows||[]).slice(0,3).map(l=>thumbnail(productCard(l.product_id),l.product_name)).join('')+(preview?.rows.length>3?'<small>+'+(preview.rows.length-3)+'</small>':'')+'</span>';};
 const key=resource=>store+'|'+resource;
 const connection=()=>centralData?{id:store,revision:1}:storeConnection(connections,store);
 const ready=()=>centralData?PRESTASHOP_STORES.some(s=>s.key===store):prestashopReadiness(connection()).ready;
 const owned=()=>!!root&&root.isConnected&&allowed()&&owner===actor();
 const get=resource=>{const r=results.get(key(resource)),c=connection();return r&&r.connectionId===c?.id&&r.revision===c?.revision?r:null;};
 const report=e=>{status=e?.message||String(e);errors.unshift({store,message:status,at:new Date().toISOString()});errors=errors.slice(0,20);};
 const readFilters=()=>{if(!root)return;const previousSort=filter.sort;for(const name of ['from','to','start','end','sort','query','valid','product']){const field=root.querySelector(`[data-ps-filter="${name}"]`);if(field)filter[name]=field.value;}if(salesTable&&orderPreferences&&previousSort!==filter.sort){orderPreferences.state.sort='date';orderPreferences.state.direction=filter.sort==='oldest'?1:-1;orderPreferences.save();}const payments=root.querySelector('[data-ps-payment-filter]');if(payments)filter.payment=[...payments.querySelectorAll('input:checked')].map(el=>el.value);const daily=root.querySelector('[data-ps-daily]');if(daily)filter.daily=daily.checked;};
 const listKey=resource=>store+'|'+resource;
 const pageFor=(resource,rows)=>{const p=listPage(rows,listPages.get(listKey(resource)));listPages.set(listKey(resource),{size:p.size,page:p.page});return p;};
 const resetList=resource=>{const before=listPages.get(listKey(resource))||{};listPages.set(listKey(resource),{...before,page:0});};
 const listControls=(resource,p)=>{const more=!!get(resource)?.possibly_more;return `<div class="ps-list-controls"><label>Mostrar<select data-ps-page-size="${resource}" aria-label="Resultados por página" ${busy?'disabled':''}>${[['10','10'],['20','20'],['50','50'],['100','100'],['all','Todos']].map(([v,label])=>'<option value="'+v+'" '+(p.size===v?'selected':'')+'>'+label+'</option>').join('')}</select></label><span role="status">${p.start}–${p.end} de ${p.total} ${more?'cargados · quedan datos por consultar':'resultados'}</span><label>Página<input type="text" inputmode="numeric" pattern="[1-9][0-9]*" autocomplete="off" enterkeyhint="go" data-draft-ignore value="${p.page+1}" data-ps-page-number="${resource}" aria-label="Número de página de ${resource==='orders'?'pedidos':resource==='products'?'productos':resource}" ${busy||p.size==='all'||!more&&p.pages===1?'disabled':''}>${more?'':' de '+p.pages}</label>${resource==='orders'?'':`<div class="inline-actions">${button('Página anterior','list-page',`data-resource="${resource}" data-page="${p.page-1}"`,busy||p.page===0)}${button('Página siguiente','list-page',`data-resource="${resource}" data-page="${p.page+1}"`,busy||(p.page+1>=p.pages&&!more))}</div>`}</div>`;};
 const coverage=r=>(r.possibly_more?'Consulta parcial · quedan páginas':'Fin de la consulta')+' · '+r.rows.length+' registros'+(r.dailyWindow?' del tramo · '+r.raw_count+' revisados':'')+' · '+esc(new Date(r.readAt).toLocaleTimeString('es-ES'));
 const empty=(title,text,action='')=>`<div class="ps-empty"><span aria-hidden="true">${interfaceIcon('records')}</span><h3>${title}</h3><p>${text}</p>${action}</div>`;
 const scope=()=>`<p class="ps-scope">Datos de origen · ${esc(displayStore(store))} · ${esc(get('orders')?.periodLabel||'Sin periodo consultado')}</p>`;
 const salesStoreLabel=s=>s?.name?(/\bonline\b/i.test(s.name)?s.name:s.name+' Online'):'Tienda';
 function salesStoreSelect(compact=false){return '<label'+(compact?'':' class="field"')+'>Tienda de trabajo <select data-central-sales-store aria-label="Tienda de trabajo">'+(PRESTASHOP_STORES.some(s=>s.key===store)?PRESTASHOP_STORES.map(s=>'<option value="'+esc(s.key)+'" '+(s.key===store?'selected':'')+'>'+esc(salesStoreLabel(s))+'</option>').join(''):'<option value="">Cargando tiendas…</option>')+'</select></label>';}
 function storeCards(){if(centralData)return salesTable&&tab==='orders'?'':'<div class="ps-connection-strip">'+salesStoreSelect()+'<span>Ventas y actividad del TPV</span></div>';return '<div class="ps-connection-strip"><span class="ps-instance-label">Tienda activa</span><div class="ps-store-grid">'+PRESTASHOP_STORES.map(s=>{const r=prestashopReadiness(storeConnection(connections,s.key));const brand=s.key.startsWith('web-')?'<span class="ps-store-brand" aria-hidden="true">'+interfaceIcon('prestashop')+'</span>':'<img class="ps-store-brand" src="'+new URL('../assets/branding/'+s.key+'.png',import.meta.url).href+'" alt="" onerror="this.style.display=\'none\'">';return `<button type="button" class="ps-store ${store===s.key?'selected':''}" data-prestashop-action="store" data-store="${s.key}" aria-pressed="${store===s.key}">${brand}<span><strong>${s.name}</strong><small>PrestaShop · API</small></span><span class="ps-dot ${r.ready?'ready':''}" aria-label="${esc(r.reason)}"></span></button>`;}).join('')+'</div><span class="ps-link-state '+(ready()?'ready':'')+'">'+interfaceIcon('prestashop')+esc(ready()?'Conexión preparada':prestashopReadiness(connection()).reason)+'</span></div>';}
 function salesFilters(){return `<form class="ps-summary-filters" data-ps-search><label>Desde<input type="date" data-ps-filter="from" value="${esc(filter.from)}" required></label><label>Hasta<input type="date" data-ps-filter="to" value="${esc(filter.to)}" required></label><button type="button" class="btn secondary" data-prestashop-action="today">Hoy</button><button type="button" class="btn secondary" data-prestashop-action="week">Últimos 7 días</button><button class="btn primary" ${busy||!ready()?'disabled':''}>Consultar ventas</button></form>`;}
 function salesChart(r){const s=orderInsights(r.rows);return `<article class="card card-pad ps-chart-card"><div class="ps-panel-title"><div><h3>Ventas por horas</h3><p>Pedidos válidos del periodo consultado</p></div><span class="ps-legend"><i></i>${esc(displayStore(store))}</span></div><div class="ps-chart" role="img" aria-label="Importe por hora de los pedidos válidos consultados">`+s.hours.map((v,h)=>`<div><span style="height:${v?Math.max(2,v/Math.max(1,...s.hours)*100):0}%" title="${h}:00 · ${money(v/100)}"></span><small>${String(h).padStart(2,'0')}</small></div>`).join('')+'</div><details class="ps-chart-values"><summary>Ver cifras por hora</summary>'+s.hours.map((v,h)=>`<div class="summary-row"><span>${h}:00</span><b>${money(v/100)}</b></div>`).join('')+'</details><footer class="ps-panel-footer">'+coverage(r)+'</footer></article>';}
 function rankingPanel(){
  const orders=get('orders'),lines=(orders?.rows||[]).filter(o=>o.valid==='1'&&o.currency_code==='EUR').flatMap(o=>previewFor(o.id)?.rows||[]),grouped=new Map();
  for(const l of lines){const key=l.product_id+'|'+l.product_attribute_id;let row=grouped.get(key);if(!row)grouped.set(key,row={...l,units:0,total:0});const qty=Number(l.product_quantity),cents=sourceCents(l.total_price_tax_incl);if(Number.isFinite(qty)&&qty>0&&cents!==null){row.units+=qty;row.total+=cents;}}
  const rows=[...grouped.values()].sort((a,b)=>b.units-a.units||b.total-a.total),complete=!!orders&&!orders.possibly_more&&orders.rows.every(o=>previewFor(o.id)&&!previewFor(o.id).possibly_more);
  return '<article class="card card-pad ps-ranking-card"><div class="ps-panel-title"><div><h3>Productos más vendidos</h3><p>Unidades de los pedidos consultados</p></div><span class="badge info">'+(complete?'Consulta completa':'Consulta parcial')+'</span></div><div class="ps-ranking">'+rows.slice(0,5).map((p,i)=>'<div><span class="ps-rank-number">'+(i+1)+'</span>'+thumbnail(productCard(p.product_id),p.product_name)+'<span><b>'+esc(p.product_name)+'</b><small>'+esc(p.product_reference||'Sin referencia')+'</small></span><strong>'+p.units+'<small>uds</small></strong></div>').join('')+(rows.length?'':empty('Sin ranking todavía','Consulta un periodo para cargar las líneas reales de sus pedidos.'))+'</div><footer class="ps-panel-footer">'+(complete?'Ordenado por unidades vendidas.':'Se identifica como parcial mientras falten pedidos o líneas.')+'</footer></article>';
 }
 function gainCard(result){
  const gain=result?centralSalesMargin(filteredOrders().filter(r=>r.valid!=='0').map(r=>r.__centralSale),salesCostCatalogues.get(store)||[]):null;
  const hasGain=gain&&(gain.complete||gain.revenueCents>0);
  return '<article class="card ps-kpi ps-native-summary"><div><span>Margen de ganancia</span>'+fieldHelp('Margen de ganancia','Venta sin impuestos menos coste actual del producto o variante, descontando devoluciones. Porcentaje sobre la venta neta sin impuestos. No descuenta gastos generales; si falta algún coste en alguna línea se indica como parcial.')+'</div><strong>'+(hasGain?money(gain.marginCents/100):gain?'Faltan costes':'—')+'</strong><small>Margen sobre venta: '+(gain?.percent==null?'—':gain.percent.toLocaleString('es-ES',{maximumFractionDigits:2})+' %')+(gain&&!gain.complete&&gain.revenueCents>0?` (parcial · faltan ${gain.missing} lín.)`:'')+'</small></article>';
 }
 function metrics(){
  const r=get('orders'),s=orderInsights(r?.rows||[]);
  const cards=[['Ventas consultadas',r?money(s.amount/100):'—',r?s.valid+' pedidos válidos en EUR':'Selecciona el periodo','informes'],['Pedidos',r?String(s.valid):'—',r?s.excluded+' no válidos excluidos':'Datos separados por tienda','facturacion'],['Ticket medio',r&&s.average!==null?money(s.average/100):'—','Margen orientativo en cada pedido','pricing']];
  return '<div class="ps-kpis">'+cards.map(([label,value,hint,icon],i)=>`<article class="card ps-kpi ps-kpi-${i}"><div><span>${label}</span><i>${interfaceIcon(icon)}</i></div><strong>${value}</strong><small>${hint}</small></article>`).join('')+(centralData?gainCard(r):'')+'</div>'+(r?'<p class="ps-scope ps-summary-scope">'+coverage(r)+' · '+s.unknown+' sin importe o moneda EUR verificada. No descuenta abonos ni sustituye el cierre TPV.</p>':'');
 }
 function activityPanel(result){
  if(!result?.activity)return '';
  const {refunds,movements}=result.activity;
  const refunded=refunds.reduce((sum,row)=>sum+row.cents,0);
  const gross=orderInsights(result.rows).amount;
  const cash=movements?.reduce((totals,row)=>{
   if(['in','cash-in'].includes(row.kind))totals.in+=row.cents;
   if(['out','cash-out'].includes(row.kind))totals.out+=row.cents;
   return totals;
  },{in:0,out:0});
  return '<section class="ps-order-totals" aria-label="Actividad del periodo"><div><strong>Actividad del periodo</strong><span>Devoluciones confirmadas <b>'+money(refunded/100)+'</b> · '+refunds.length+'</span><span>Ventas tras devoluciones <b>'+money((gross-refunded)/100)+'</b></span>'+
   (cash?'<span>Entradas de caja <b>'+money(cash.in/100)+'</b></span><span>Retiradas de caja <b>'+money(cash.out/100)+'</b></span><span>Movimientos de caja <b>'+movements.length+'</b></span>':'')+
   '</div></section>';
 }
 function summary(){const r=get('orders');return '<section class="ps-section-heading"><div><h3>Resumen de la tienda</h3><p>'+ 'Ventas de '+esc(displayStore(store))+'</p></div>'+salesFilters()+'</section>'+metrics()+activityPanel(r)+'<div class="ps-summary-grid">'+(r?salesChart(r):'<article class="card card-pad">'+empty('Ventas por horas','Consulta hoy o un periodo de fechas para ver la evolución real.',button('Consultar pedidos','tab','data-tab="orders"'))+'</article>')+rankingPanel()+'</div>'+(centralData?'':'<div class="ps-bottom-grid">'+'<article class="card card-pad ps-cost-note"><h3>Costes y márgenes de las ventas</h3>'+(r?orderTotals(filteredOrders(),r.possibly_more):'<p>Consulta las ventas para calcular su coste y margen.</p>')+'</article></div>');}
 const pager=resource=>{const r=get(resource);return r?`<div class="ps-footer"><span>${coverage(r)}</span><div class="inline-actions">${(resource==='orders')?'':button('Cargar siguiente página','more',`data-resource="${resource}"`,busy||!r.possibly_more)}${resource==='orders'?'':button('Exportar CSV','export',`data-resource="${resource}"`,busy||!r.rows.length)}</div></div>`:'';};
 function marginHtml(row,detail){
  const estimate=approximateOrderMargin(row,detail),format=value=>value===null?'No disponible':amount(value.toFixed(2),row.currency_code);
  return '<section class="ps-margin" aria-label="Margen aproximado del pedido"><strong>Margen sobre coste PrestaShop</strong><div class="ps-facts"><span>Ventas sin IVA · sin envío ni embalaje<strong>'+format(estimate.revenue)+'</strong></span><span>Coste PrestaShop sin IVA<strong>'+format(estimate.cost)+'</strong></span><span>Margen aproximado<strong>'+format(estimate.margin)+(estimate.percent===null?'':' · '+estimate.percent.toLocaleString('es-ES',{maximumFractionDigits:1})+' %')+'</strong></span></div><p class="small muted">Base de cálculo: costes registrados en PrestaShop (variante cuando tiene coste propio; si no, producto). No es beneficio neto; no descuenta comisiones, otros gastos ni devoluciones posteriores.'+(!estimate.complete?' Cálculo pendiente: '+(estimate.missing?estimate.missing+' líneas sin coste válido. ':'')+(detail?.possibly_more?'Faltan líneas por consultar. ':'')+(estimate.revenue===null?'Faltan importes sin IVA del pedido.':''):'')+'</p></section>';
 }
 const confirmedRefunds=sale=>(sale.refunds||[]).filter(item=>item.status==='confirmed'&&Number.isSafeInteger(item.total_cents)&&item.total_cents>=0);
 function refundMovementRows(result){
  const sales=new Map(result.rows.map(row=>[row.id,row]));
  return (result.activity?.refunds||[]).map(refund=>{
   const sale=sales.get(refund.sale_id);
   const saleReference=sale?.reference||refund.sale_reference||'';
   const reference=refund.reference||'Devolución';
   const methods=(refund.methods||[]).filter(Boolean).map(method=>({cash:'Efectivo',card:'Tarjeta',bizum:'Bizum',transfer:'Transferencia',voucher:'Vale'})[method]||method);
   return {id:'refund-'+refund.id,__refund:refund,refundSaleId:refund.sale_id,refundSaleReference:saleReference,reference,
    date_add:centralSalesDate(refund.at),total_paid_tax_incl:(-refund.cents/100).toFixed(2),currency_code:'EUR',valid:'1',
    current_state:'Devolución',payment:methods.length>1?'Mixto · '+methods.join(' + '):methods[0]||'',customer_name:sale?.customer_name||'',margin_value:null};
  });
 }
 function refundDetails(refunds,euro){
  if(!refunds.length)return '';
  return '<section class="ps-margin sales-order-refunds" aria-label="Devoluciones de este pedido"><h4>Devoluciones de este pedido</h4><ul>'+
   refunds.map((refund,index)=>{
    const date=refund.confirmed_at||refund.updated_at,reference=refund.ticket_number?.label||refund.reference;
    const lines=Array.isArray(refund.lines)?refund.lines:[];
    return '<li><div><strong>'+esc(reference?'Devolución '+reference:'Devolución '+(index+1))+'</strong><b>'+esc(euro(refund.total_cents))+'</b></div>'+
     (date?'<time datetime="'+esc(date)+'">'+esc(fmtDate(centralSalesDate(date)))+'</time>':'')+
     (lines.length?'<ul>'+lines.map(line=>'<li>'+esc(line.name||line.reference||'Artículo')+' · '+esc(line.qty??line.quantity??'')+' uds.</li>').join('')+'</ul>':'')+'</li>';
   }).join('')+'</ul></section>';
 }
 function refundMovementDetail(row){
  const refund=row.__refund,lines=refund.lines||[];
  const facts=[['Venta de origen',row.refundSaleReference||'Sin referencia'],['Fecha',row.date_add],['Importe devuelto',money(refund.cents/100)],['Medio',row.payment||'Sin registrar']];
  return '<section class="ps-order-detail sales-order-detail" aria-label="Detalle de la devolución"><div class="ps-facts">'+
   facts.map(([label,value])=>'<span>'+esc(label)+'<strong>'+esc(value)+'</strong></span>').join('')+'</div><p><strong>Motivo</strong><br><span>'+esc(refund.reason||'Sin motivo registrado')+'</span></p>'+
   (lines.length?'<h4>Artículos devueltos</h4><ul class="sales-order-lines">'+lines.map(line=>'<li>'+thumbnail(productCard(line.id),line.name)+
    '<strong>'+esc(line.name||'Artículo devuelto')+'</strong><span class="sales-line-reference">'+esc([line.reference,line.restock===true?'Repuesto en stock':line.restock===false?'Sin reposición de stock':''].filter(Boolean).join(' · '))+'</span>'+
    '<span class="sales-line-quantity">'+esc(line.quantity??'—')+' uds.</span><b class="sales-line-amount">'+(Number.isSafeInteger(line.cents)?esc(money(line.cents/100)):'—')+'</b></li>').join('')+'</ul>':'')+'</section>';
 }
 function orderDetail(row){
  if(row.__refund)return refundMovementDetail(row);
  if(row.__centralSale){
   const sale=row.__centralSale,refunds=confirmedRefunds(sale),returned=refunds.reduce((sum,item)=>sum+item.total_cents,0);
   const gain=centralSalesMargin([sale],salesCostCatalogues.get(store)||[]);
   const customer=sale.customer||details.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id)?.customer;
   const display=(label,value)=>'<span>'+esc(label)+'<strong>'+esc(value)+'</strong></span>';
   const euro=cents=>amount((cents/100).toFixed(2),row.currency_code);
   const facts=[['Referencia',row.reference],['Tienda',displayStore(store)],['Cliente origen',row.customer_name||customer?.invoice?.name||'Mostrador'],
    ...(row.prestashop_order_id?[['Estado en PrestaShop',row.state_name||('Estado #'+(row.current_state||'—'))]]:[]),
    ['Descuentos',Number.isSafeInteger(sale.snapshot.discountCents)?euro(sale.snapshot.discountCents):'—'],
    ['Ventas brutas',euro(sale.total_cents)],['Cobrado',euro(sale.paid_cents)],['Devoluciones confirmadas',euro(returned)]];
   const storeOrderStates=row.prestashop_order_id?(orderStatesByStore.get(store)||[]).filter(s=>!row.website_key||s.website_key===row.website_key):[];
   const deleteControl=row.prestashop_order_id&&canEdit()&&row.valid!=='1'?'<button type="button" class="btn secondary" data-prestashop-action="delete-order" data-sale-id="'+esc(row.id)+'" data-order-id="'+esc(row.prestashop_order_id)+'" data-website-key="'+esc(row.website_key)+'" '+(busy?'disabled':'')+'>Anular y eliminar pedido</button>':'';
   const stateControl=row.prestashop_order_id&&canEdit()&&(storeOrderStates.length||deleteControl)?'<section class="ps-margin" aria-label="Estado del pedido en PrestaShop"><strong>Estado en PrestaShop</strong><div class="ps-state-editor">'+(storeOrderStates.length?'<label>Nuevo estado <select data-sales-order-state-select data-order-id="'+esc(row.prestashop_order_id)+'" data-website-key="'+esc(row.website_key)+'">'+storeOrderStates.map(st=>'<option value="'+esc(st.id)+'" '+(String(st.id)===String(row.current_state)?'selected':'')+'>'+esc(st.name)+'</option>').join('')+'</select></label><label class="ps-daily-toggle"><input type="checkbox" data-sales-order-state-email> Enviar email al cliente</label><button type="button" class="btn primary" data-prestashop-action="change-order-state" data-sale-id="'+esc(row.id)+'" data-order-id="'+esc(row.prestashop_order_id)+'" data-website-key="'+esc(row.website_key)+'" '+(busy?'disabled':'')+'>Cambiar estado y sincronizar</button>':'')+deleteControl+'</div>'+(deleteControl?'<p class="small muted">Anular y eliminar cancela el pedido en PrestaShop para devolver las unidades reservadas al stock normal y sincroniza el stock en Totus Central.</p>':'')+'</section>':'';
   return '<section class="ps-order-detail sales-order-detail" aria-label="Detalle del pedido '+esc(row.reference)+'"><div class="ps-facts">'+facts.map(([label,value])=>display(label,value)).join('')+'</div>'+stateControl+refundDetails(refunds,euro)+
    '<section class="ps-margin" aria-label="Margen de la venta"><strong>Margen comercial</strong><div class="ps-facts">'+
    display('Venta neta sin IVA',gain.complete?euro(gain.revenueCents):'Sin verificar')+
    display('Coste sin IVA',gain.complete?euro(gain.revenueCents-gain.marginCents):'Faltan costes')+
    display('Margen',gain.complete?euro(gain.marginCents)+(gain.percent===null?'':' · '+gain.percent.toLocaleString('es-ES',{maximumFractionDigits:1})+' %'):'Pendiente de costes')+
    '</div></section>'+salesAddresses(customer,row.customer_name||customer?.invoice?.name)+
    '<h4>Líneas del pedido</h4><ul class="sales-order-lines">'+sale.snapshot.lines.map(line=>'<li>'+thumbnail(productCard(line.productId),line.name)+
     '<strong>'+esc(line.name)+'</strong><span class="sales-line-reference">'+esc(line.reference||'Sin referencia')+'</span><span class="sales-line-quantity">'+esc(line.qty)+' '+esc(line.quantityUnit&&line.quantityUnit!=='unit'?line.quantityUnit:'uds.')+'</span><b class="sales-line-amount">'+euro(line.totalCents)+'</b></li>').join('')+'</ul>'+
    '<h4>Cobros</h4><ul class="sales-order-payments">'+sale.payments.map(payment=>'<li>'+esc(({cash:'Efectivo',card:'Tarjeta',bizum:'Bizum',transfer:'Transferencia',cheque:'Cheque'})[payment.method]||payment.method)+' · '+euro(payment.amount_cents)+'</li>').join('')+'</ul></section>';
  }

  const d=details.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id)||previewFor(row.id);
  const address=(label,a)=>a?'<section><h4>'+label+'</h4><p>'+[a.company,[a.firstname,a.lastname].filter(Boolean).join(' '),a.address1,a.address2,[a.postcode,a.city].filter(Boolean).join(' '),a.phone_mobile||a.phone,a.vat_number||a.dni].filter(Boolean).map(esc).join('<br>')+'</p></section>':'';
  return `<div class="ps-order-detail"><div class="ps-facts"><span>Referencia<strong>${esc(row.reference||'—')}</strong></span><span>Cliente origen<strong>${esc(row.id_customer?'#'+row.id_customer:'No informado')}</strong></span><span>Factura origen<strong>${esc(row.invoice_number&&row.invoice_number!=='0'?'#'+row.invoice_number:'No informada')}</strong></span><span>Envío<strong>${amount(row.total_shipping_tax_incl,row.currency_code)}</strong></span><span>Descuentos<strong>${amount(row.total_discounts_tax_incl,row.currency_code)}</strong></span></div>`+(d?(d.detailWarnings?.length?'<p class="note warn">Detalle incompleto: '+d.detailWarnings.map(esc).join(' · ')+'</p>':'')+marginHtml(row,d)+'<div class="ps-customer-details">'+(d.customer?'<section><h4>Cliente</h4><p>'+esc([d.customer.firstname,d.customer.lastname].filter(Boolean).join(' '))+'<br>'+esc(d.customer.company||'')+'<br>'+esc(d.customer.email||'')+'</p></section>':'')+address('Facturación de origen',d.invoiceAddress)+address('Entrega de origen',d.deliveryAddress)+'</div>'+`<p class="small muted">${d.possibly_more?'Detalle parcial; hay más líneas.':'Líneas del pedido consultadas.'}</p><div class="ps-lines">`+d.rows.map(l=>`<div>${thumbnail(productCard(l.product_id),l.product_name)}<b>${esc(l.product_name||'Producto #'+l.product_id)}</b><span>${esc(l.product_reference||'Sin referencia')} · Variante #${esc(l.product_attribute_id||'0')}</span><span>${esc(l.product_quantity)} uds · ${amount(l.total_price_tax_incl,row.currency_code)}</span></div>`).join('')+'</div>':button('Leer productos del pedido','detail',`data-id="${esc(row.id)}"`,busy))+`<div class="ps-detail-actions">${d?.possibly_more?button('Más líneas','detail-more',`data-id="${esc(row.id)}"`,busy):''}${button('Preparar factura','invoice',`data-id="${esc(row.id)}"`,busy)}</div><p class="small muted">No se crea una factura ni una nueva venta al abrir este detalle.</p></div>`;
 }
 const orderFacts=row=>{
  if(salesTable&&row.__centralSale){
   const gain=centralSalesMargin([row.__centralSale],salesCostCatalogues.get(store)||[]);
   return {...row,margin_value:gain.complete?gain.marginCents/100:null};
  }
  const d=details.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id)||previewFor(row.id);
  const customer=d?.customer||customerCards.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id_customer);
  const customerName=[customer?.firstname,customer?.lastname].filter(Boolean).join(' ')||row.customer_name||'';
  const estimate=approximateOrderMargin(row,d);
  return {...row,customer_name:customerName,employee_name:row.employee_name||'',margin_value:estimate.margin};
 };
 const filteredOrders=({withRefunds=false}={})=>{const r=get('orders');return [...(r?.rows||[]).map(orderFacts),...(withRefunds&&r?.activity?refundMovementRows(r):[])].filter(row=>(filter.valid==='all'||row.valid===filter.valid)&&(matchesPaymentFilter(row.payment,filter.payment)||(salesTable&&row.payment.startsWith('Mixto · ')&&row.payment.slice(8).split(' + ').some(method=>filter.payment.includes(paymentFilterKey(method)))))&&(!filter.product||(previewFor(row.id)?.rows||[]).some(l=>[l.product_name,l.product_reference,l.product_id].some(v=>String(v||'').toLowerCase().includes(filter.product.toLowerCase()))))&&(!filter.query||[row.id,row.reference,row.refundSaleReference,row.payment,row.id_customer,row.customer_name,row.employee_name,row.invoice_number,...(previewFor(row.id)?.rows||[]).flatMap(l=>[l.product_name,l.product_reference,...(salesTable?[l.product_id]:[])])].some(v=>String(v||'').toLowerCase().includes(filter.query.toLowerCase()))));};
 function orderTotals(rows,partial,{showLinkedRefunds=true}={}){
  if(centralData){const validRows=rows.filter(r=>r.valid!=='0'),excludedCount=rows.length-validRows.length;const gain=centralSalesMargin(validRows.map(r=>r.__centralSale),salesCostCatalogues.get(store)||[]);const total=validRows.reduce((a,r)=>{const s=r.__centralSale;a.gross+=s.total_cents;a.paid+=s.paid_cents;a.returned+=(s.refunds||[]).filter(f=>f.status==='confirmed').reduce((n,f)=>n+f.total_cents,0);return a;},{gross:0,paid:0,returned:0});return '<section class="ps-order-totals" aria-label="Totales de ventas y margen"><span>Margen de ganancia <b>'+ (gain.complete?money(gain.marginCents/100):gain.revenueCents>0?money(gain.marginCents/100)+` (parcial · faltan ${gain.missing} lín.)`:'Faltan costes')+'</b></span><span>Margen sobre venta <b>'+(gain.percent===null?'—':gain.percent.toLocaleString('es-ES',{maximumFractionDigits:2})+' %')+'</b></span>'+fieldHelp('Margen de ganancia','Venta sin impuestos menos coste actual del producto o variante, descontando las devoluciones de estas ventas. Porcentaje sobre la venta neta sin impuestos. No descuenta gastos generales; si falta algún coste en alguna línea se indica como parcial.')+'<strong>'+validRows.length+' ventas'+(excludedCount?' · '+excludedCount+' pend./no válidas':'')+'</strong><span>Ventas brutas <b>'+money(total.gross/100)+'</b></span>'+(showLinkedRefunds?'<span>Devoluciones <b>'+money(total.returned/100)+'</b></span><span>Ventas netas <b>'+money((total.gross-total.returned)/100)+'</b></span>':'')+'<span>Cobrado antes de devoluciones <b>'+money(total.paid/100)+'</b></span></section>';}

  const groups=new Map();for(const row of rows){const key=row.currency_code||'unknown',g=groups.get(key)||{sales:0,margin:0,missing:0,count:0};const paid=sourceCents(String(row.total_paid_tax_incl));if(paid!==null)g.sales+=paid;if(typeof row.margin_value==='number'&&Number.isFinite(row.margin_value))g.margin+=row.margin_value;else g.missing++;g.count++;groups.set(key,g);}
  return '<section class="ps-order-totals" aria-label="Totales de ventas y margen">'+[...groups].map(([code,g])=>'<div><strong>'+g.count+' pedidos'+(code==='unknown'?' · moneda sin verificar':' · '+esc(code))+'</strong><span>Ventas <b>'+amount((g.sales/100).toFixed(2),code==='unknown'?null:code)+'</b></span><span>Margen sobre coste PrestaShop <b>'+(g.missing===g.count?'Pendiente de costes':amount(g.margin.toFixed(2),code==='unknown'?null:code))+'</b></span><small>'+(g.missing?g.missing+' pedidos pendientes de coste; margen parcial. ':'Margen calculado para todos estos pedidos. ')+(partial?'Quedan pedidos por consultar; no es el total del periodo.':'Total de todos los resultados filtrados consultados.')+' No es beneficio neto.</small></div>').join('')+'</section>';
 }
 function salesOrderFilters(){
  const custom=filter.period==='custom'||!filter.period;
  const rangeFields=['from','start','to','end'].map((key,index)=>'<label '+(!custom?'hidden':'')+'>'+['Desde','Hora inicial','Hasta','Hora final'][index]+'<input type="'+(index%2?'time':'date')+'" data-ps-filter="'+key+'" value="'+esc(filter[key])+'" '+(custom?'required':'')+'></label>').join('');
  const payment=paymentFilterChoices(get('orders')?.rows,filter.payment).map(([id,label])=>'<label><input type="checkbox" value="'+esc(id)+'" '+(filter.payment.includes(id)?'checked':'')+'>'+esc(label)+'</label>').join('');
  return '<form class="sales-order-filters" data-ps-search>'+salesPeriodBar(filter,busy)+
   '<div class="sales-range-fields" '+(!custom?'hidden':'')+'>'+rangeFields+
   '<label class="ps-daily-toggle"><input type="checkbox" data-ps-daily '+(filter.daily?'checked':'')+'>Aplicar este horario cada día</label></div>'+
   '<div class="sales-filter-grid"><label>Buscar<input type="search" data-ps-filter="query" value="'+esc(filter.query)+'" placeholder="Ticket, cliente, producto o referencia"></label>'+salesStoreSelect(true)+
   '<label>Validez<select data-ps-filter="valid"><option value="all">Todos</option><option value="1" '+(filter.valid==='1'?'selected':'')+'>Válidos</option><option value="0" '+(filter.valid==='0'?'selected':'')+'>No válidos</option></select></label>'+
   '<div class="sales-payment-field"><span id="sales-payment-label">Medios de pago</span><details class="ps-payment-filter" data-ps-payment-filter><summary aria-labelledby="sales-payment-label sales-payment-value"><span id="sales-payment-value">'+(filter.payment.length?filter.payment.length+' elegidos':'Todos')+'</span></summary><div role="group" aria-label="Medios de pago">'+payment+button('Todos los pagos','all-payments')+'</div></details></div>'+
   '<label>Densidad<select data-ps-density><option value="comfortable" '+(density==='comfortable'?'selected':'')+'>Cómoda</option><option value="compact" '+(density==='compact'?'selected':'')+'>Compacta</option></select></label>'+
   '<label>Orden<select data-ps-filter="sort"><option value="newest" '+(filter.sort==='newest'?'selected':'')+'>Más recientes</option><option value="oldest" '+(filter.sort==='oldest'?'selected':'')+'>Más antiguos</option></select></label>'+
   '<div class="inline-actions sales-filter-actions"><button type="submit" class="btn primary" '+(busy||!ready()?'disabled':'')+'>Aplicar</button>'+button('Limpiar','sales-reset','',busy)+'</div></div></form>';
 }
 function salesPagination(p){
  return tablePagination({
   label:'Paginación de ventas',classes:'sales-pagination',controls:listControls('orders',p),
   previous:{attributes:'data-prestashop-action="list-page" data-resource="orders" data-page="'+(p.page-1)+'"',disabled:busy||p.page===0},
   next:{attributes:'data-prestashop-action="list-page" data-resource="orders" data-page="'+(p.page+1)+'"',disabled:busy||p.page+1>=p.pages}
  });
 }
 function salesDetailDialog(rows){
  const row=rows.find(item=>opened.has(store+'|'+item.id));
  if(!row)return '';
  const title=(row.__refund?'Devolución ':'Pedido ')+row.reference;
  return '<dialog class="sales-detail-dialog" aria-labelledby="sales-detail-title" data-sales-detail-id="'+esc(row.id)+'">'+
   '<header><h3 id="sales-detail-title">'+esc(title)+'</h3><button type="button" class="btn secondary" data-sales-detail-close autofocus>Cerrar</button></header>'+
   '<div class="sales-detail-body">'+orderDetail(row)+'</div></dialog>';
 }
 function orders(){
  const r=get('orders'),rows=sortOrderRows(filteredOrders({withRefunds:salesTable}),orderPreferences.state);
  const visible=pageFor('orders',rows);
  const originalFilters=()=>`<div class="section-head"><div><h3>Pedidos y ventas</h3><p>Filtra el periodo y despliega cada pedido para consultar sus productos.</p></div><label class="ps-order-density">Densidad<select data-ps-density><option value="comfortable" ${density==='comfortable'?'selected':''}>Cómoda</option><option value="compact" ${density==='compact'?'selected':''}>Compacta</option></select></label></div><form class="ps-filters" data-ps-search><label>Desde<input type="date" data-ps-filter="from" value="${esc(filter.from)}" required></label><label>Hora inicial<input type="time" data-ps-filter="start" value="${esc(filter.start)}" required></label><label>Hasta<input type="date" data-ps-filter="to" value="${esc(filter.to)}" required></label><label>Hora final<input type="time" data-ps-filter="end" value="${esc(filter.end)}" required></label><label>Orden<select data-ps-filter="sort"><option value="newest" ${filter.sort==='newest'?'selected':''}>Más recientes</option><option value="oldest" ${filter.sort==='oldest'?'selected':''}>Más antiguos</option></select></label><label class="ps-daily-toggle"><input type="checkbox" data-ps-daily ${filter.daily?'checked':''}>Aplicar este horario cada día</label><button class="btn primary" ${busy||!ready()?'disabled':''}>Consultar periodo</button></form><div class="ps-local-filters"><label>Buscar en lo consultado<input type="search" data-ps-filter="query" value="${esc(filter.query)}" placeholder="Ticket, referencia, cliente ID o pago"></label><label>Validez<select data-ps-filter="valid"><option value="all">Todos</option><option value="1" ${filter.valid==='1'?'selected':''}>Válidos</option><option value="0" ${filter.valid==='0'?'selected':''}>No válidos</option></select></label><label>Producto o referencia<input type="search" data-ps-filter="product" value="${esc(filter.product)}" placeholder="Nombre, SKU o ID del producto"></label><details class="ps-payment-filter" data-ps-payment-filter><summary>Medios de pago · ${filter.payment.length?filter.payment.length+' seleccionados':'Todos'}</summary><div role="group" aria-label="Medios de pago">${paymentFilterChoices(r?.rows,filter.payment).map(([key,label])=>'<label><input type="checkbox" value="'+esc(key)+'" '+(filter.payment.includes(key)?'checked':'')+'>'+esc(label)+'</label>').join('')}<button type="button" class="btn secondary" data-prestashop-action="all-payments">Todos los pagos</button><small>Selecciona uno o varios y pulsa Aplicar búsqueda. Se filtran los pedidos consultados.</small></div></details><div class="inline-actions ps-local-filter-actions">${button('Aplicar búsqueda','filter')}${button('Limpiar búsqueda y filtros','orders-reset')}${button('Cargar datos de esta página','orders-basics','',busy)}</div></div>`;
  return (salesTable?'<article class="card card-pad sales-orders"><div class="section-head"><h3>Pedidos y ventas</h3></div>'+salesOrderFilters():'<article class="card card-pad">'+originalFilters()+`${scope()}<p class="small muted">${centralData?'Importes de la venta guardada; las devoluciones se muestran por separado.':'La moneda se comprueba en el recurso currencies. Los importes sin moneda verificada no se presentan como euros.'}</p>`) +(r?(salesTable?activityPanel(r):'')+orderTotals(rows.filter(row=>!row.__refund),r.possibly_more,{showLinkedRefunds:!r.activity})+(salesTable?'':listControls('orders',visible))+renderOrdersTable({...(salesTable?{pagination:salesPagination(visible),defaultWidth:salesWidth,detailDialog:true}:{}),rows:visible.rows,layout:orderPreferences.state,selected:selectedOrders,opened,store,busy,detail:orderDetail,cell:(row,key)=>({reference:row.__refund?esc(row.refundSaleReference||'—'):esc(row.reference||'—'),images:row.__refund&&!row.__refund.lines?.length?'—':orderThumbs(row),customer:esc(row.customer_name||(row.id_customer?(centralData?'Cliente asignado':'Cliente #'+row.id_customer):'No informado')),employee:row.employee_name?'<span title="'+esc(row.employee_source||'Empleado del registro inicial')+'">'+esc(row.employee_name)+'</span>':(row.is_online_order||row.prestashop_order_id)?'<span title="Pedido recibido en la tienda online">Tienda online</span>':'<span title="'+esc(r?.employeeWarning||'El historial inicial no identifica un empleado de forma inequívoca. No se asigna el autor de cambios posteriores.')+'">Sin vendedor vinculado</span>',time:esc(String(row.date_add||'').split(' ')[1]||'—'),margin:row.__refund?'—':row.margin_value===null?'<span title="Faltan costes válidos o líneas completas">Sin calcular</span>':'<span title="Margen estimado sin IVA, envío ni embalaje; no es beneficio neto. '+(salesTable?'Costes de la venta y del catálogo de Central.':'Costes del catálogo de PrestaShop.')+'">'+amount(row.margin_value,row.currency_code)+'</span>',total:row.__refund?'<strong class="sales-refund-amount">'+money(Number(row.total_paid_tax_incl))+'</strong>':amount(row.total_paid_tax_incl,row.currency_code),payment:'<span class="ps-order-payment">'+esc(row.payment||'No informado')+'</span>',state:salesTable?(row.__refund?'<span class="badge warn">Devolución</span>':row.prestashop_order_id&&row.state_name?'<span class="badge '+(['6','8','27'].includes(String(row.current_state))?'bad':row.state_paid||row.valid==='1'?'ok':'warn')+'" title="'+esc('PrestaShop #'+row.current_state)+'">'+esc(row.state_name)+'</span>':row.__centralSale.paid_cents>=row.__centralSale.total_cents?'<span class="badge ok">Cobrada</span>':'<span class="badge warn">Pendiente</span>'):'<span class="badge '+(row.valid==='1'?'ok':'warn')+'">'+esc((row.valid==='1'?'Válido':row.valid==='0'?'No válido':'Sin validar')+' · #'+(row.current_state||'—'))+'</span>',date:esc(fmtDate(row.date_add)),invoice:esc(row.invoice_number&&row.invoice_number!=='0'?'#'+row.invoice_number:'—'),shipping:amount(row.total_shipping_tax_incl,row.currency_code),discount:row.__refund?'—':amount(row.total_discounts_tax_incl,row.currency_code)})[key]||'—'})+(rows.length?'':'<p class="ps-empty">No hay pedidos que coincidan con esta búsqueda.</p>')+pager('orders')+(salesTable?salesDetailDialog(rows):''):empty('Elige el periodo','No se consultan todos los pedidos automáticamente.'))+'</article>';
 }
 function queries(){
  const recipes=PRESTASHOP_QUERY_RECIPES.filter(q=>q.target==='orders'),groups=[...new Set(recipes.map(q=>q.group))],rows=recipes.filter(q=>(recipeGroup==='all'||q.group===recipeGroup)&&(!recipeSearch||(q.name+' '+q.group).toLocaleLowerCase('es').includes(recipeSearch.toLocaleLowerCase('es'))));
  return '<article class="card card-pad"><div class="ps-panel-title"><div><h3>Consultas de tus tiendas</h3><p class="small muted">Elige qué necesitas comprobar. Se cargan los datos de la tienda seleccionada.</p></div></div><form class="ps-query-search" data-ps-query-search><input type="search" data-ps-query-name value="'+esc(recipeSearch)+'" placeholder="Buscar consulta: EAN, stock, ventas…" aria-label="Buscar consulta"><button class="btn secondary">Buscar</button></form><div class="ps-query-groups">'+[['all','Todas'],...groups.map(g=>[g,g])].map(([key,label])=>'<button type="button" data-prestashop-action="recipe-group" data-group="'+esc(key)+'" aria-pressed="'+(recipeGroup===key)+'">'+esc(label)+'</button>').join('')+'</div><div class="ps-query-list">'+rows.map(q=>'<article><span class="ps-query-symbol">'+interfaceIcon(q.group==='Ventas'?'informes':q.group==='Cajas'?'cajas':'pricing')+'</span><div><h4>'+esc(q.name)+'</h4><p>'+esc(q.description||q.needs||'Consulta completa con resultados de la tienda y exportación disponible.')+'</p></div>'+button(q.target?'Consultar':'Ver conexión necesaria',q.target?'recipe':'recipe-needs','data-recipe="'+q.id+'"')+'</article>').join('')+'</div></article>';
 }
 function render(){
  if(root?.classList.contains('prd-column-resizing'))return;
  const pagingFocus=(!busy&&pagingReturn)||(root?.contains(document.activeElement)&&document.activeElement.hasAttribute('data-ps-page-number')?{resource:document.activeElement.dataset.psPageNumber,x:window.scrollX,y:window.scrollY}:null);
  const orderMenuOpen=!!root?.querySelector('.ps-order-columns[open]'),oldViewport=root?.querySelector('.ps-orders-table-viewport');
  const tableOffset=oldViewport?.scrollLeft||0,tableTop=oldViewport?.scrollTop||0;
  const columnTop=root?.querySelector('.tc-settings-list')?.scrollTop||0;
  const previousDialog=root?.querySelector('.sales-detail-dialog'),detailTop=previousDialog?.querySelector('.sales-detail-body').scrollTop||0;
  orderTableCleanup();orderControlsCleanup();
  if(root?.querySelector('.ps-manual-flows'))manualFlowsOpen=root.querySelector('.ps-manual-flows').open;
  if(!owned())return;if(!PRESTASHOP_STORES.some(s=>s.key===store))store=PRESTASHOP_STORES[0]?.key||'';if(!tabs.some(([key])=>key===tab))tab=tabs[0][0];root.classList.add('ps-workspace');root.setAttribute('aria-busy',String(busy));
  root.innerHTML=`${storeCards()}<nav class="ps-tabs" aria-label="Secciones de Ventas">`+tabs.map(([k,l])=>`<button type="button" data-prestashop-action="tab" data-tab="${k}" aria-pressed="${tab===k}">${interfaceIcon(({summary:'inicio',orders:'facturacion',queries:'informes',})[k])}${l}</button>`).join('')+`</nav><p class="ps-live-status" role="status">${esc(busy?'Consultando '+displayStore(store)+'…':status)}${busy?button('Detener consulta','stop'):''}</p><div class="ps-content">${({summary,orders,queries:()=>queries()+savedQueriesPage()}[tab])()}</div>`;
  if(tab==='orders'){if(orderMenuOpen&&root.querySelector('.ps-order-columns'))root.querySelector('.ps-order-columns').open=true;const viewport=root.querySelector('.ps-orders-table-viewport');if(viewport){viewport.scrollLeft=tableOffset;viewport.dataset.density=density;}orderTableCleanup=attachOrdersTable(root,{...(salesTable?{defaultWidth:salesWidth}:{}),rpc,current:owned,preferences:orderPreferences,selected:selectedOrders,rows:()=>filteredOrders({withRefunds:salesTable}),render,onExpand:id=>{
    const key=store+'|'+id;
    if(salesTable){opened.clear();opened.add(key);}
    else if(opened.has(key))opened.delete(key);else opened.add(key);
    render();
    if(opened.has(key)&&!String(id).startsWith('refund-'))requestDetail?.(id);
   }});const releaseSelects=enhanceProductSelects(root);
   if(salesTable&&viewport){
    const syncWidth=()=>viewport.style.setProperty('--sales-viewport',viewport.clientWidth+'px');
    const observer=new ResizeObserver(syncWidth);
    observer.observe(viewport);syncWidth();viewport.scrollTop=tableTop;
    if(orderMenuOpen)requestAnimationFrame(()=>{const list=root?.querySelector('.tc-settings-list');if(list)list.scrollTop=columnTop;});
    orderControlsCleanup=()=>{observer.disconnect();releaseSelects();};
   }else orderControlsCleanup=releaseSelects;
   const dialog=root.querySelector('.sales-detail-dialog');
   if(dialog){
    const id=dialog.dataset.salesDetailId;
    const close=()=>{
     opened.delete(store+'|'+id);dialog.close();dialog.remove();
     root.querySelector('[data-ps-table-action=expand][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
    };
    dialog.querySelector('[data-sales-detail-close]').onclick=close;
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    dialog.showModal();
    if(previousDialog?.dataset.salesDetailId===id)dialog.querySelector('.sales-detail-body').scrollTop=detailTop;
   }
  }
  root.querySelectorAll('h3').forEach(h=>h.insertAdjacentHTML('beforeend',fieldHelp(h.textContent,({receipts:'Se abre el registro único de Recepciones de esta tienda. El cotejo local compara líneas documentadas y conserva las diferencias y el historial; no cambia el stock.',orders:'La consulta mantiene su tienda y periodo. Los pedidos se despliegan con sus líneas y fotos; una lectura parcial se indica y puede continuarse.',catalog:'Las comprobaciones distinguen producto y variante. El coste de compra y el beneficio no se utilizan porque todavía requieren validación.',cash:'Un cierre TPV debe verificarse contra su fuente original. No se crea un cierre real sumando pedidos incompletos.',queries:'Elige una consulta y revisa la tienda y el rango. Las consultas completan sus páginas antes de presentar un diagnóstico completo.'})[tab]||'Comprueba la tienda, el periodo y el alcance de los datos. Una conexión verificada no implica que todos los módulos TPV estén disponibles.')));
  root.querySelectorAll('img.ps-product-image').forEach(img=>img.onerror=()=>{const placeholder=document.createElement('span');placeholder.className='ps-product-image ps-image-empty';placeholder.setAttribute('aria-label','Imagen no disponible');placeholder.innerHTML=interfaceIcon('records');img.replaceWith(placeholder);});
  if(pagingFocus&&!busy){root.querySelector('[data-ps-page-number="'+pagingFocus.resource+'"]')?.focus({preventScroll:true});window.scrollTo(pagingFocus.x,pagingFocus.y);pagingReturn=null;}
  root.querySelectorAll('[data-ps-order]').forEach(el=>el.ontoggle=()=>{const k=store+'|'+el.dataset.psOrder;if(el.open){opened.add(k);requestDetail?.(el.dataset.psOrder);}else opened.delete(k);});
 }
  function dispose(){salesCostCatalogues.clear();orderStatesByStore.clear();orderTableCleanup();orderControlsCleanup();generation++;root=null;requestDetail=null;busy=false;pagingReturn=null;if(owner!==actor()){results.clear();flows=[];flowRemove=null;deepLinkKey='';details.clear();customerCards.clear();sellerEmployees.clear();variantCards.clear();currencies.clear();opened.clear();productCards.clear();orderPreviews.clear();taxDefinitions.clear();detailAttempts.clear();connections=[];errors=[];filter=initialFilter();listPages.clear();density='comfortable';recipeGroup='all';recipeSearch='';tab=salesTable?'orders':'summary';store='';status='Elige una tienda para comenzar.';}}
 async function mount(element){
  dispose();if(!element||!allowed())return;if(requestedTab){tab=requestedTab;requestedTab=null;}if(tab==='queries')flows=flowStorage().read();if(requestedStore){store=requestedStore;requestedStore=null;}root=element;owner=actor();orderPreferences=createOrdersTablePreferences(localStorage,owner,{cloud:{load:key=>rpc('totus_orders_table_layout',{p_owner:key,p_layout:null}),save:(layout,key)=>rpc('totus_orders_table_layout',{p_owner:key,p_layout:layout})},onStatus:message=>{if(owned()){const label=root?.querySelector('[data-ps-order-layout-status]');if(label)label.textContent=message;}}});density=orderPreferences.state.density;for(const shop of PRESTASHOP_STORES)listPages.set(shop.key+'|orders',{size:orderPreferences.state.pageSize,page:0});selectedOrders.clear();const link=new URLSearchParams({...history.state?.totusOrderLink,...Object.fromEntries(new URLSearchParams(location.search))}),linkKey=owner+'|'+link.get('ps_store')+'|'+link.get('ps_order')+'|'+link.get('ps_date');if(deepLinkKey!==linkKey&&PRESTASHOP_STORES.some(s=>s.key===link.get('ps_store'))&&/^\d{1,15}$/.test(link.get('ps_order')||'')&&/^\d{4}-\d{2}-\d{2}$/.test(link.get('ps_date')||'')){store=link.get('ps_store');tab='orders';filter={...initialFilter(),from:link.get('ps_date'),to:link.get('ps_date'),query:link.get('ps_order'),...(salesTable?{anchor:link.get('ps_date')}:{})};opened.add(store+'|'+link.get('ps_order'));deepLinkKey=linkKey;}const epoch=generation,node=element,active=()=>owned()&&generation===epoch&&root===node;
  const salesStoresKey=()=>owner?'totus.sales-stores.v1:'+owner:'';
  const salesCacheKey=(chosen,from,to)=>owner&&chosen?'totus.sales-cache.v1:'+owner+':'+chosen+':'+from+':'+to:'';
  const readSalesStores=()=>{try{const raw=localStorage.getItem(salesStoresKey());const parsed=raw?JSON.parse(raw):null;return Array.isArray(parsed)&&parsed.length?parsed:null;}catch{return null;}};
  const writeSalesStores=list=>{try{const k=salesStoresKey();if(k&&Array.isArray(list)&&list.length)localStorage.setItem(k,JSON.stringify(list.map(s=>({id:s.id,key:s.key,name:s.name,label:s.label}))));}catch{}};
  const readSalesSnapshot=(chosen,from,to)=>{try{const raw=localStorage.getItem(salesCacheKey(chosen,from,to));const parsed=raw?JSON.parse(raw):null;return parsed&&Array.isArray(parsed.rows)?parsed:null;}catch{return null;}};
  const writeSalesSnapshot=(chosen,from,to,payload)=>{try{const k=salesCacheKey(chosen,from,to);if(k)localStorage.setItem(k,JSON.stringify(payload));}catch{}};
  function hydrateCachedSales(chosen){
   if(!centralData||!chosen)return false;
   const from=filter.from+' '+(filter.daily?'00:00':filter.start)+':00',to=filter.to+' '+(filter.daily?'23:59':filter.end)+':59';
   const cached=readSalesSnapshot(chosen,from,to);
   if(!cached)return false;
   for(const row of cached.rows){const lines=row.__centralSale?centralSaleLines(row.__centralSale):[];orderPreviews.set(chosen+'|'+chosen+'|1|'+row.id,{rows:lines,possibly_more:false});}
   results.set(chosen+'|orders',{rows:cached.rows,possibly_more:false,page:0,raw_count:cached.rows.length,connectionId:chosen,revision:1,readAt:cached.readAt||new Date().toISOString(),periodLabel:filter.from+' → '+filter.to,__central:true,activity:cached.activity??null});
   status=cached.rows.length+' ventas guardadas · Actualizando…';
   return true;
  }
  async function refresh({keepCache=false}={}){
   if(centralData){const [storesList]=await Promise.all([centralData.stores(),orderPreferences.load().catch(()=>{})]);if(!active())return;PRESTASHOP_STORES=storesList;writeSalesStores(PRESTASHOP_STORES);store=chooseCentralStore(actor(),PRESTASHOP_STORES,store);if(!keepCache){results.clear();details.clear();opened.clear();}for(const shop of PRESTASHOP_STORES)listPages.set(shop.key+'|orders',{size:orderPreferences.state.pageSize,page:0});if(!keepCache)status='Ventas registradas en Central, independientes de la conexión web.';return;}

   const [,response]=await Promise.all([orderPreferences.load().catch(()=>{}),rpc('totus_sales_context',{})]);
   if(!active())return;
   density=orderPreferences.state.density;for(const shop of PRESTASHOP_STORES)listPages.set(shop.key+'|orders',{size:orderPreferences.state.pageSize,page:0});

   PRESTASHOP_STORES=REGISTERED_STORES;connections=(response?.connections||[]).filter(c=>c.protocol==='prestashop');status='Diagnóstico actualizado. Una prueba de API no valida los cierres del TPV.';
  }
  async function mirrorLookup(shop,{customers=[],products=[],combinations=[]}={}){
   if(typeof rpc!=='function')return null;
   const valid=list=>[...new Set(list.map(String).filter(id=>/^[1-9]\d{0,14}$/.test(id)))].map(Number);
   const cIds=valid(customers),pIds=valid(products),vIds=valid(combinations);
   if(!cIds.length&&!pIds.length&&!vIds.length)return null;
   try{
    const data=await rpc('totus_prestashop_mirror_lookup',{p_website:shop,p_customer_ids:cIds,p_product_ids:pIds,p_combination_ids:vIds});
    return data&&data.website===shop?data:null;
   }catch{return null;}
  }
  async function applyCurrentCosts(c,shop,lines,{skipMirror=false}={}){
   const prefix=shop+'|'+c.id+'|'+c.revision+'|';
   const ids=[...new Set(lines.map(line=>String(line.product_attribute_id||'0')).filter(id=>/^[1-9]\d{0,14}$/.test(id)))];
   const uncached=ids.filter(id=>!variantCards.has(prefix+id));
   if(uncached.length&&!skipMirror){
    const mirror=await mirrorLookup(shop,{combinations:uncached});
    if(!active()||shop!==store)return;
    for(const item of mirror?.combinations||[])if(item?.id)variantCards.set(prefix+String(item.id),item);
   }
   const missing=ids.filter(id=>!variantCards.has(prefix+id));
   await concurrentRead(missing,async variantId=>{
    if(!active()||shop!==store||stopRequested)return;
    try{const data=await invoke({action:'prestashop_item_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource:'combinations',record_id:variantId});if(!active()||shop!==store)return;if(data?.ok&&data.item)variantCards.set(prefix+variantId,data.item);}catch{}
   });
   if(!active()||shop!==store)return;
   for(const line of lines){
    const product=productCards.get(prefix+line.product_id);let cost=product?.wholesale_price;
    const variant=variantCards.get(prefix+String(line.product_attribute_id||'0'));
    if(variant&&String(variant.id_product)===String(line.product_id)&&Number(variant.wholesale_price)>0)cost=variant.wholesale_price;
    if(cost!==null&&cost!==undefined&&String(cost).trim()!==''&&Number.isFinite(Number(cost))&&Number(cost)>=0){line.current_wholesale_price=String(cost);line.cost_basis='Catálogo PrestaShop consultado';}
   }
  }
  async function readPreviews(c,shop,orders){
   if(!orders.length)return;
   const prefix=shop+'|'+c.id+'|'+c.revision+'|';
   const orderIds=orders.map(o=>String(o.id)),lines=[],seen=new Set();let page=0,more=false;
   try{
    do{
     const value=await invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource:'order_details',page,page_size:100,order_ids:orderIds});
     if(!active()||shop!==store)return;
     if(!value?.ok||value.store!==shop||value.resource!=='order_details'||value.page!==page||!Array.isArray(value.rows)||value.rows.some(l=>!orderIds.includes(String(l.id_order))))throw Error('Las líneas no corresponden a estos pedidos.');
     for(const line of value.rows){if(seen.has(String(line.id)))throw Error('Las líneas cambiaron entre páginas. Vuelve a consultar el periodo.');seen.add(String(line.id));lines.push(line);}
     more=value.possibly_more;page++;
    }while(more&&!stopRequested);
    const needProducts=[...new Set(lines.map(l=>String(l.product_id)).filter(id=>/^\d{1,15}$/.test(id)&&!productCards.has(prefix+id)))];
    const needVariants=[...new Set(lines.map(l=>String(l.product_attribute_id||'0')).filter(id=>/^[1-9]\d{0,14}$/.test(id)&&!variantCards.has(prefix+id)))];
    if(needProducts.length||needVariants.length){
     const mirror=await mirrorLookup(shop,{products:needProducts,combinations:needVariants});
     if(!active()||shop!==store)return;
     for(const p of mirror?.products||[])if(p?.id)productCards.set(prefix+String(p.id),p);
     for(const v of mirror?.combinations||[])if(v?.id)variantCards.set(prefix+String(v.id),v);
    }
    const productIds=needProducts.filter(id=>!productCards.has(prefix+id));
    for(let start=0;start<productIds.length&&!stopRequested;start+=100){
     const ids=productIds.slice(start,start+100),products=await invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource:'products',page:0,page_size:100,product_ids:ids});
     if(!active()||shop!==store)return;
     if(!products?.ok||products.store!==shop||products.resource!=='products'||!Array.isArray(products.rows)||products.rows.some(p=>!ids.includes(String(p.id))))throw Error('Imágenes de otro catálogo.');
     for(const p of products.rows)productCards.set(prefix+p.id,p);
    }
    await applyCurrentCosts(c,shop,lines,{skipMirror:true});if(!active()||shop!==store)return;
    for(const id of orderIds)orderPreviews.set(prefix+id,{rows:lines.filter(l=>String(l.id_order)===id),possibly_more:more});
   }catch(e){if(active())return e.message;}
  }
  async function read(resource,more=false,orderId=null){
   if(centralData){const chosen=store;if(!ready())throw Error('Selecciona una tienda.');const from=filter.from+' '+(filter.daily?'00:00':filter.start)+':00',to=filter.to+' '+(filter.daily?'23:59':filter.end)+':59';
    if(!filter.from||!filter.to||!filter.start||!filter.end||to<from)throw Error('Revisa el periodo de consulta.');
    const {base,activity:rawActivity,items:sales}=await readCentralSalesPeriod(centralData,{store:chosen,from,to});
    if(Array.isArray(base?.__orderStates))orderStatesByStore.set(chosen,base.__orderStates);
    if(sales.length&&!salesCostCatalogues.has(chosen)){if(base.__costMap)salesCostCatalogues.set(chosen,base.__costMap);else{salesCostCatalogues.set(chosen,null);void centralData.all({store:chosen,kind:'products'}).then(all=>{if(active()&&chosen===store){salesCostCatalogues.set(chosen,all);render();}}).catch(()=>{});}}if(!active()||chosen!==store)return;
    if(orderId){const sale=sales.find(s=>s.id===orderId);if(!sale)throw Error('La venta ya no está disponible en esta tienda.');const lines=centralSaleLines(sale);await hydrateCentralImages(chosen,lines);let customer=null;
     if(salesTable&&sale.drawer_id&&sale.source!=='connected'){try{
      const document=await rpc('totus_tpv_local_document',{p_drawer:sale.drawer_id,p_sale:sale.id});
      if(document?.sale_id===sale.id)customer=document.customer||null;
     }catch{/* The sale remains available when the operator cannot read its billing document. */}}
     if(!active()||chosen!==store)return;details.set(chosen+'|'+chosen+'|1|'+orderId,{rows:lines,possibly_more:false,__centralSale:sale,customer});return;}
    if(resource!=='orders')throw Error('Esta consulta requiere su fuente de datos de Central.');
    const rows=sales.map(centralSaleRow).filter(r=>r.date_add>=from&&r.date_add<=to&&(!filter.daily||withinDailyWindow(r.date_add,filter.start+':00',filter.end+':59')));
    rows.sort((a,b)=>filter.sort==='oldest'?a.date_add.localeCompare(b.date_add):b.date_add.localeCompare(a.date_add));
    const allLines=[];
    for(const row of rows){const lines=centralSaleLines(row.__centralSale);orderPreviews.set(chosen+'|'+chosen+'|1|'+row.id,{rows:lines,possibly_more:false});allLines.push(...lines);}
    for(const refund of rawActivity?.refunds||[]){
     const lines=(refund.lines||[]).map(line=>({product_id:line.id,product_name:line.name||'Artículo devuelto',product_reference:line.reference||''}));
     orderPreviews.set(chosen+'|'+chosen+'|1|refund-'+refund.id,{rows:lines,possibly_more:false});allLines.push(...lines);
    }
    void hydrateCentralImages(chosen,allLines).then(()=>{if(active()&&chosen===store)render();});
    const inDailyWindow=row=>!filter.daily||withinDailyWindow(centralSalesDate(row.at),filter.start+':00',filter.end+':59');
    const activityFiltered=rawActivity?{refunds:rawActivity.refunds.filter(inDailyWindow),movements:rawActivity.movements?.filter(inDailyWindow)??null}:null;
    const readAt=new Date().toISOString();
    results.set(key(resource),{rows,possibly_more:false,page:0,raw_count:rows.length,connectionId:chosen,revision:1,readAt,periodLabel:filter.from+' → '+filter.to,__central:true,activity:activityFiltered});
    writeSalesSnapshot(chosen,from,to,{rows,activity:activityFiltered,readAt});
    status=rows.length+' ventas de Central consultadas · '+PRESTASHOP_STORES.find(s=>s.key===chosen)?.name;return;
   }
   if(!ready())throw Error(prestashopReadiness(connection()).reason);
   const c=connection(),shop=store,cache=orderId?details.get(shop+'|'+c.id+'|'+c.revision+'|'+orderId):get(resource),page=more?(cache?.page??-1)+1:0,pageSize=['products','combinations','categories','product_options','product_option_values','stock_availables','stock_movements'].includes(resource)?100:25;
   let query={};if(resource==='orders'){
    if(!filter.from||!filter.to||!filter.start||!filter.end)throw Error('Completa fechas y horas.');
    query=more?cache?.query:{from:filter.from+' '+(filter.daily?'00:00':filter.start)+':00',to:filter.to+' '+(filter.daily?'23:59':filter.end)+':59',sort:filter.sort};
    if(!query||query.to<query.from)throw Error('El fin debe ser posterior al inicio.');
   }
   const dailyWindow=resource==='orders'?(more?cache?.dailyWindow:filter.daily?{start:filter.start+':00',end:filter.end+':59'}:null):null;
   const response=await invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource,page,page_size:pageSize,...query,...(orderId?{order_id:orderId}:{})});
   if(!active()||shop!==store)return;
   if(!response?.ok||response.store!==shop||response.resource!==resource||response.page!==page||!Array.isArray(response.rows))throw Error('Respuesta de tienda o recurso no verificable.');
   if(orderId&&response.rows.some(r=>String(r.id_order)!==orderId))throw Error('El detalle pertenece a otro pedido.');
   const rawCount=response.rows.length;
   if(dailyWindow)response.rows=response.rows.filter(row=>withinDailyWindow(row.date_add,dailyWindow.start,dailyWindow.end));
   if(resource==='orders'){
    for(const id of [...new Set(response.rows.map(r=>String(r.id_currency||'')))]){
     const currencyKey=shop+'|'+c.id+'|'+c.revision+'|'+id;
     if(!/^\d{1,15}$/.test(id)||currencies.has(currencyKey))continue;
     try{const value=await invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource:'currencies',page:0,page_size:1,record_id:id});if(!active())return;const row=value?.rows?.[0];if(!value?.ok||value.store!==shop||value.resource!=='currencies'||String(row?.id)!==id||!/^[A-Z]{3}$/.test(row?.iso_code||''))throw Error('Moneda de origen no verificable.');currencies.set(currencyKey,row.iso_code);}catch{if(!active())return;}
    }
    response.rows=response.rows.map(row=>({...row,currency_code:currencies.get(shop+'|'+c.id+'|'+c.revision+'|'+row.id_currency)||null}));
   }
   const rows=[...(more?cache?.rows||[]:[]),...response.rows],ids=new Set();for(const row of rows){if(ids.has(String(row.id)))throw Error('La consulta cambió entre páginas. Vuelve a consultar para evitar duplicados.');ids.add(String(row.id));}
   const result={...response,...(more&&orderId?{customer:cache?.customer,invoiceAddress:cache?.invoiceAddress,deliveryAddress:cache?.deliveryAddress}:{}),rows,page,query,dailyWindow,raw_count:(more?cache?.raw_count||0:0)+rawCount,readAt:new Date().toISOString(),periodLabel:query.from?query.from+' → '+query.to+(dailyWindow?' · cada día '+dailyWindow.start+'–'+dailyWindow.end:''):'',connectionId:c.id,revision:c.revision};
   if(orderId){await applyCurrentCosts(c,shop,result.rows);if(!active()||shop!==store)return;}
   if(orderId&&!more){
    const order=get('orders')?.rows.find(r=>String(r.id)===orderId);
    const related=async(resource,id)=>{try{if(!/^\d{1,15}$/.test(String(id||''))||String(id)==='0')return null;const value=await invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource,page:0,page_size:1,record_id:String(id)});if(!active())return null;if(!value?.ok||value.store!==shop||value.resource!==resource||!Array.isArray(value.rows)||value.rows.some(r=>String(r.id)!==String(id)))throw Error('El detalle del cliente no corresponde al pedido.');return value.rows[0]||null;}catch(e){if(active()){result.detailWarnings=(result.detailWarnings||[]).concat(resource+': '+(e.message||String(e)));}return null;}};
    for(const taxId of [...new Set(result.rows.flatMap(l=>l.associations?.taxes||[]))]){const key=shop+'|'+c.id+'|'+c.revision+'|'+taxId;if(!taxDefinitions.has(key)){const tax=await related('taxes',taxId);if(tax&&/^\d+(?:\.\d+)?$/.test(tax.rate||''))taxDefinitions.set(key,Number(tax.rate));}}
    result.rows=result.rows.map(l=>({...l,tax_rates:(l.associations?.taxes||[]).map(id=>taxDefinitions.get(shop+'|'+c.id+'|'+c.revision+'|'+id))}));
    const sharedAddress=String(order?.id_address_delivery)===String(order?.id_address_invoice);
    [result.customer,result.invoiceAddress,result.deliveryAddress]=await Promise.all([related('customers',order?.id_customer),related('addresses',order?.id_address_invoice),sharedAddress?Promise.resolve(null):related('addresses',order?.id_address_delivery)]);
    if(sharedAddress)result.deliveryAddress=result.invoiceAddress;
    if(!active())return;
   }
   if(resource==='products')for(const p of response.rows)productCards.set(shop+'|'+c.id+'|'+c.revision+'|'+p.id,p);
   if(resource==='orders'){
    const prefix=shop+'|'+c.id+'|'+c.revision+'|';
    const uncachedCustomers=[...new Set(response.rows.map(row=>String(row.id_customer||'')).filter(id=>/^[1-9]\d{0,14}$/.test(id)))].filter(customerId=>!customerCards.has(prefix+customerId));
    if(uncachedCustomers.length){
     const mirror=await mirrorLookup(shop,{customers:uncachedCustomers});
     if(!active()||shop!==store)return;
     for(const cust of mirror?.customers||[])if(cust?.id)customerCards.set(prefix+String(cust.id),cust);
    }
    const customerIds=uncachedCustomers.filter(customerId=>!customerCards.has(prefix+customerId));
    if(!orderId){results.set(key(resource),result);render();}
    const loadMissingCustomers=concurrentRead(customerIds,async customerId=>{
     if(!active()||shop!==store||stopRequested)return;
     const customerKey=prefix+customerId;
     try{const data=await invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),resource:'customers',record_id:customerId,page:0,page_size:1});if(!active()||shop!==store)return;const customer=data?.rows?.[0];if(data?.ok&&data.store===shop&&data.resource==='customers'&&String(customer?.id)===customerId)customerCards.set(customerKey,customer);}catch{}
    });
    const loadSellers=(async()=>{
     try{
      const employeeKey=shop+'|'+c.id+'|'+c.revision;
      if(!sellerEmployees.has(employeeKey))sellerEmployees.set(employeeKey,new Map());
      const sellers=await loadOrderSellers({orders:response.rows,store:shop,employees:sellerEmployees.get(employeeKey),current:()=>active()&&shop===store&&!stopRequested,invoke:args=>invoke({action:'prestashop_read',store:shop,id:c.id,revision:c.revision,call_id:crypto.randomUUID(),...args})});
      if(!active()||shop!==store)return;
      for(const row of response.rows){const seller=sellers?.get(String(row.id));if(seller){row.employee_name=seller.name;row.employee_source=seller.source;}}
     }catch(e){result.employeeWarning=e.message;}
    })();
    const [,,previewWarning]=await Promise.all([loadMissingCustomers,loadSellers,readPreviews(c,shop,response.rows)]);
    if(!active()||shop!==store)return;
    result.previewWarning=previewWarning;
   }
   if(!active()||shop!==store)return;
   if(orderId)details.set(shop+'|'+c.id+'|'+c.revision+'|'+orderId,result);else results.set(key(resource),result);
   status='Lectura real completada · '+displayStore(shop)+' · '+rows.length+' registros.'+(result.previewWarning?' Miniaturas pendientes: '+result.previewWarning:'')+' No se ha modificado contabilidad ni stock.';
  }
  async function scan(resource){stopRequested=false;await read(resource);while(active()&&!stopRequested&&get(resource)?.possibly_more){render();await read(resource,true);}if(stopRequested&&active())status='Consulta detenida. Se conservan '+get(resource)?.rows.length+' registros; resultado parcial.';}
  function moveListPage(resource,requested){
   if(busy||!active())return;
   if(salesTable&&resource==='orders'){const viewport=root.querySelector('.ps-orders-table-viewport');if(viewport)viewport.scrollTop=0;}
   if(document.activeElement?.matches('[data-ps-page-number]'))pagingReturn={resource,x:window.scrollX,y:window.scrollY};
   readFilters();const previous=listPages.get(listKey(resource))||{},size=previous.size||'20';
   if(!(resource==='orders')){listPages.set(listKey(resource),{...previous,page:requested});render();return;}
   const rows=filteredOrders({withRefunds:salesTable}),current=listPage(rows,previous),more=!!get(resource)?.possibly_more;
   const page=Math.max(0,Math.min(more?current.pages:current.pages-1,requested)),preferences={...previous,size,page};
   if(more&&size!=='all'&&rows.length<(page+1)*Number(size)){void run(async()=>{await fillList(resource,page,size);if(active())listPages.set(listKey(resource),preferences);});return;}
   listPages.set(listKey(resource),preferences);render();
  }
  async function fillList(resource,page,size){
   const target=size==='all'?Infinity:(page+1)*Number(size);
   const count=()=>filteredOrders({withRefunds:salesTable}).length;
   while(active()&&!stopRequested&&get(resource)?.possibly_more&&count()<target)await read(resource,true);
  }
  async function run(fn){if(busy||!active())return;stopRequested=false;busy=true;render();try{await fn();}catch(e){if(active())report(e);}finally{if(active()){busy=false;if(pendingCentralStore){const next=pendingCentralStore;pendingCentralStore='';store=next;void run(()=>scan('orders'));return;}render();}}}
  requestDetail=id=>{const key=store+'|'+connection()?.id+'|'+connection()?.revision+'|'+id;if(busy||!active()||details.has(key)||detailAttempts.has(key))return;detailAttempts.add(key);void run(()=>read('order_details',false,String(id)));};
  node.onsubmit=event=>{if(event.target.matches('[data-ps-flow-form]')){event.preventDefault();const data=new FormData(event.target);void run(async()=>{const f={id:crypto.randomUUID(),store,...Object.fromEntries(data)};flows=flowStorage().write([...flowStorage().read(),f]);status='Flujo guardado para tu cuenta en este navegador.';});return;}if(event.target.matches('[data-ps-query-search]')){event.preventDefault();recipeSearch=root.querySelector('[data-ps-query-name]')?.value||'';render();return;}if(!event.target.matches('[data-ps-search]'))return;event.preventDefault();readFilters();resetList('orders');void run(async()=>{if(salesTable){if(tab!=='orders')filter.period='custom';await scan('orders');}else if(tab==='orders'){await read('orders');await fillList('orders',0,listPages.get(listKey('orders'))?.size||'20');}else await scan('orders');});};
  node.onkeydown=event=>{if(event.key==='Enter'&&event.target.hasAttribute('data-ps-page-number')){event.preventDefault();event.stopPropagation();const resource=event.target.dataset.psPageNumber;event.target.dispatchEvent(new Event('change',{bubbles:true}));root.querySelector('[data-ps-page-number="'+resource+'"]')?.focus({preventScroll:true});}};
  node.onchange=event=>{if(event.target.matches('[data-central-sales-store]')){const nextStore=event.target.value;rememberCentralStore(actor(),nextStore);selectedOrders.clear();if(busy){pendingCentralStore=nextStore;stopRequested=true;status='Cambiando a '+displayStore(nextStore)+'…';return;}store=nextStore;void run(()=>scan('orders'));return;}if(!node.contains(event.target))return;if(event.target.hasAttribute('data-ps-page-size')){readFilters();const resource=event.target.dataset.psPageSize,size=event.target.value;listPages.set(listKey(resource),{size,page:0});if(resource==='orders'){if(salesTable){const viewport=root.querySelector('.ps-orders-table-viewport');if(viewport)viewport.scrollTop=0;}orderPreferences.state.pageSize=size;orderPreferences.save();}if((resource==='orders'))void run(()=>fillList(resource,0,size));else render();return;}const payments=event.target.closest('[data-ps-payment-filter]');if(payments){const count=payments.querySelectorAll('input:checked').length;const value=payments.querySelector('#sales-payment-value');if(value)value.textContent=count?count+' elegidos':'Todos';else payments.querySelector('summary').textContent='Medios de pago · '+(count?count+' seleccionados':'Todos');}if(event.target.hasAttribute('data-ps-page-number')){const resource=event.target.dataset.psPageNumber;if(!/^[1-9][0-9]*$/.test(event.target.value)||!Number.isSafeInteger(Number(event.target.value))){render();return;}moveListPage(resource,Number(event.target.value)-1);return;}if(event.target.hasAttribute('data-ps-density')){readFilters();density=event.target.value;orderPreferences.state.density=density;orderPreferences.save();render();}};
  node.onclick=event=>{
   const b=event.target.closest('[data-prestashop-action]');if(!b||!active())return;if(b.dataset.prestashopAction==='stop'){stopRequested=true;status='Deteniendo tras la lectura actual…';return;}if(busy)return;const a=b.dataset.prestashopAction;
   if(salesTable&&a==='sales-period'){
    readFilters();
    const mode=b.dataset.period||filter.period;
    if(mode==='custom'){filter={...filter,period:'custom'};render();return;}
    const anchor=filter.period==='custom'&&!(filter.anchor>=filter.from&&filter.anchor<=filter.to)?filter.to:filter.anchor;
    const dates=salesPeriod(mode,/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(anchor||'')?anchor:isoToday(),Number(b.dataset.offset||0));
    filter={...filter,...dates,period:mode,start:'00:00',end:'23:59',daily:false};resetList('orders');
    void run(()=>scan('orders'));return;
   }
   if(salesTable&&a==='sales-reset'){filter=initialFilter();selectedOrders.clear();resetList('orders');void run(()=>scan('orders'));return;}
   if(salesTable&&a==='change-order-state'){
    const dialog=root.querySelector('.sales-detail-dialog');
    const select=dialog?.querySelector('[data-sales-order-state-select]');
    const emailInput=dialog?.querySelector('[data-sales-order-state-email]');
    const orderId=b.dataset.orderId,websiteKey=b.dataset.websiteKey,nextStateId=select?.value,sendEmail=Boolean(emailInput?.checked);
    const currentRow=get('orders')?.rows?.find(r=>String(r.prestashop_order_id)===String(orderId)&&r.website_key===websiteKey);
    if(!orderId||!websiteKey||!nextStateId)return;
    if(currentRow&&String(currentRow.current_state)===String(nextStateId)){status='El pedido ya tiene ese estado en PrestaShop.';render();return;}
    void run(async()=>{
     const ctx=await rpc('totus_sales_edit_context',{});
     const conn=(ctx?.connections||[]).find(c=>c.store_key===websiteKey&&c.enabled);
     if(!conn)throw Error('No se encontró una conexión PrestaShop activa para esta tienda.');
     await invoke({action:'prestashop_order_state_change',store:websiteKey,id:conn.id,revision:conn.revision,call_id:crypto.randomUUID(),order_id:orderId,order_state_id:nextStateId,send_email:sendEmail});
     try{const from=filter.from+' '+(filter.daily?'00:00':filter.start)+':00',to=filter.to+' '+(filter.daily?'23:59':filter.end)+':59';localStorage.removeItem(salesCacheKey(store,from,to));}catch{}
     await scan('orders');
     status='Estado del pedido #'+orderId+' actualizado y stock sincronizado con PrestaShop.';
    });
    return;
   }
   if(salesTable&&a==='delete-order'){
    const orderId=b.dataset.orderId,websiteKey=b.dataset.websiteKey,saleId=b.dataset.saleId;
    const currentRow=get('orders')?.rows?.find(r=>String(r.prestashop_order_id)===String(orderId)&&r.website_key===websiteKey);
    if(!orderId||!websiteKey)return;
    void (async()=>{
     const label=currentRow?.reference?`${currentRow.reference} (#${orderId})`:`#${orderId}`;
     if(confirm){
      const ok=await confirm(`¿Anular y eliminar el pedido ${label}? Primero se cancelará en PrestaShop para devolver las unidades reservadas a su stock normal y se sincronizará Totus Central.`,{title:'Anular y eliminar pedido',acceptLabel:'Anular y eliminar'});
      if(!ok||!active())return;
     }
     await run(async()=>{
      const ctx=await rpc('totus_sales_edit_context',{});
      const conn=(ctx?.connections||[]).find(c=>c.store_key===websiteKey&&c.enabled);
      if(!conn)throw Error('No se encontró una conexión PrestaShop activa para esta tienda.');
      const res=await invoke({action:'prestashop_order_delete',store:websiteKey,id:conn.id,revision:conn.revision,call_id:crypto.randomUUID(),order_id:orderId});
      try{const from=filter.from+' '+(filter.daily?'00:00':filter.start)+':00',to=filter.to+' '+(filter.daily?'23:59':filter.end)+':59';localStorage.removeItem(salesCacheKey(store,from,to));}catch{}
      if(res?.deleted)opened.delete(store+'|'+saleId);
      await scan('orders');
      status=res?.message||(res?.deleted?'Pedido #'+orderId+' eliminado y stock restaurado en PrestaShop y Central.':'Pedido #'+orderId+' anulado y stock restaurado.');
     });
    })();
    return;
   }
   readFilters();if(centralData&&a==='orders-basics'){status='Los artículos y cobros ya están disponibles en el detalle de cada venta de Central.';render();return;}

   if(a==='today'||a==='week'){filter=initialFilter();if(a==='week'){if(salesTable)filter.period='custom';const d=new Date(filter.from+'T12:00:00');d.setDate(d.getDate()-6);filter.from=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}void run(()=>scan('orders'));return;}
   if(a==='flow-copy'||a==='flow-remove'||a==='flow-run'){const f=flows.find(f=>f.id===b.dataset.flow);if(!f)return;void run(async()=>{if(a==='flow-copy'){flows=flowStorage().write([...flows,{...f,id:crypto.randomUUID(),name:f.name.slice(0,93)+' · copia'}]);return;}if(a==='flow-remove'){if(flowRemove!==f.id){flowRemove=f.id;return;}flows=flowStorage().write(flows.filter(row=>row.id!==f.id));flowRemove=null;return;}const q=PRESTASHOP_QUERY_RECIPES.find(q=>q.id===f.recipe&&q.target&&q.target==='orders');if(!q)throw Error('Esta consulta no pertenece a Ventas.');store=f.store;if(!ready()){throw Error('Verifica la conexión de '+store+' antes de ejecutar el flujo.');}filter={...initialFilter(),...prestashopFlowRange(f,isoToday(),PRESTASHOP_STORES),...(salesTable?{period:'custom'}:{})};tab='orders';for(const resource of q.resources||['orders']){if(!active()||stopRequested)return;await scan(resource);}status='Flujo '+f.name+' ejecutado · '+status;});return;}if(a==='tab'){if(!tabs.some(([key])=>key===b.dataset.tab))return;tab=b.dataset.tab;render();if(tab==='queries')void run(async()=>{flows=flowStorage().read();});return;}if(a==='store'){selectedOrders.clear();store=b.dataset.store;status='Tienda seleccionada: '+displayStore(store)+'.';render();if(autoload&&ready()&&!get('orders'))void run(()=>scan('orders'));return;}
   if(a==='recipe-group'){recipeGroup=b.dataset.group;recipeSearch=root.querySelector('[data-ps-query-name]')?.value||'';render();return;}
   if(a==='recipe'){const q=PRESTASHOP_QUERY_RECIPES.find(x=>x.id===b.dataset.recipe&&x.target==='orders');if(!q)return;tab='orders';if(salesTable)filter.period='custom';filter.daily=true;filter.start='20:00';filter.end='20:30';results.delete(key('orders'));render();return;}if(a==='list-page'){moveListPage(b.dataset.resource,Number(b.dataset.page));return;}if(a==='orders-reset'){filter={...filter,query:'',product:'',valid:'all',payment:[]};selectedOrders.clear();resetList('orders');render();return;}if(a==='orders-basics'){const pageRows=pageFor('orders',filteredOrders()).rows;void run(async()=>{for(const row of pageRows){if(!active()||stopRequested)return;const detailKey=store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id;if(!details.has(detailKey))await read('order_details',false,String(row.id));}status='Datos de la página consultados. Los empleados no publicados por la tienda aparecen como no informados.';});return;}if(a==='all-payments'){filter.payment=[];resetList('orders');render();return;}if(a==='filter'){resetList('orders');void run(()=>fillList('orders',0,listPages.get(listKey('orders'))?.size||'20'));return;}if(a==='billing'){onBilling();return;}
   if(a==='invoice'){const row=get('orders')?.rows.find(r=>String(r.id)===b.dataset.id);if(!row)return;const reference=ticketSourceKey(store,row);void run(async()=>{let detail=details.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id);if(!detail){await read('order_details',false,String(row.id));detail=details.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id);}while(active()&&detail?.possibly_more){await read('order_details',true,String(row.id));detail=details.get(store+'|'+connection()?.id+'|'+connection()?.revision+'|'+row.id);}if(active())await onBilling({store,order:row,reference,detail});});return;}
   if(a==='export'){const r=get(b.dataset.resource);if(!r)return;const fields=PRESTASHOP_RESOURCES[b.dataset.resource];download(new Blob(['\ufeff'+csv(r.rows,fields.map(f=>({label:labels[f]||f,get:row=>row[f]})))],{type:'text/csv;charset=utf-8'}),'prestashop-'+store+'-'+b.dataset.resource+'-'+isoToday()+'.csv');return;}
   void run(async()=>{if(a==='refresh')await refresh();else if(a==='read'&&b.dataset.resource==='orders'){resetList('orders');await scan('orders');}else if(a==='more'&&b.dataset.resource==='orders')await read('orders',true);else if(a==='detail'||a==='detail-more')await read('order_details',a==='detail-more',b.dataset.id);});
  };
  let hasWarmCache=false;
  if(centralData){const cachedStores=readSalesStores();if(cachedStores){PRESTASHOP_STORES=cachedStores;store=chooseCentralStore(actor(),PRESTASHOP_STORES,store);for(const shop of PRESTASHOP_STORES)listPages.set(shop.key+'|orders',{size:orderPreferences.state.pageSize,page:0});hasWarmCache=hydrateCachedSales(store);}}
  render();if(hasWarmCache){void (async()=>{try{await refresh({keepCache:true});if(!active())return;if(autoload&&ready())await scan('orders');}catch(e){if(active())report(e);}finally{if(active())render();}})();return;}
  await run(async()=>{await refresh();if(autoload&&ready()&&!get('orders'))await (centralData?scan('orders'):read('orders'));});
 }
 return {mount,dispose,hasDraft:()=>false,discardDraft:()=>{},selectTab(key){if(key==='saved_queries'){key='queries';manualFlowsOpen=true;}if(tabs.some(([k])=>k===key)){tab=key;requestedTab=key;}},selectStore(key){if(typeof key==='string'&&key){store=key;requestedStore=key;}}};
}
