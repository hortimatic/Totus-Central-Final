import {esc,fmtDateTime} from './utils.js?v=9a22b7b4fea5794a3da146c0a510d617e365c1d8';
import {createSyncQueueGateway} from './central-product-sync-client.js?v=9a22b7b4fea5794a3da146c0a510d617e365c1d8';
const h=value=>esc(String(value??''));
const labels={pending:'Pendiente',running:'Comprobando',conflict:'Conflicto: revisar',needs_configuration:'Requiere revisión',uncertain:'Resultado por comprobar',completed:'Comprobado en la web',cancelled:'Envío retirado'};
const formatDate=iso=>fmtDateTime(iso,{fallback:'',options:{timeZone:'Europe/Madrid'}});
export function createCentralProductSyncHistory({rpc,current,actor,canEdit}){
 const queue=createSyncQueueGateway({rpc});
 let state=null,version=0,from='',to='',scope='product';
 function guard(owner,generation){if(!current()||actor()!==owner||version!==generation)throw Error('La sesión o la tienda ha cambiado.');}
 return {
  setFilter(next={}){if(Object.hasOwn(next,'from'))from=String(next.from||'');if(Object.hasOwn(next,'to'))to=String(next.to||'');if(Object.hasOwn(next,'scope'))scope=next.scope==='store'?'store':'product';},
  getFilter(){return {from,to,scope};},
  isLoaded(store){return state?.storeId===store;},
  async load(store){const owner=actor(),generation=++version;state=null;const result=await queue.status(store);guard(owner,generation);if(result?.storeId!==store||!Array.isArray(result.items))throw Error('El historial no corresponde a esta tienda.');state=result;return result;},
  render(store,{busy=false,productId=null}={}){
   const raw=state?.storeId===store?state.items:null;
   const items=raw?raw.filter(item=>{
    if(productId&&scope==='product'&&String(item.productId)!==String(productId))return false;
    const day=String(item.updatedAt||item.createdAt||'').slice(0,10);
    if(from&&day&&day<from)return false;
    if(to&&day&&day>to)return false;
    return true;
   }):null;
   const scopeToggle=productId?'<label>Ámbito<select data-pr-history-scope><option value="product" '+(scope==='product'?'selected':'')+'>Solo este producto</option><option value="store" '+(scope==='store'?'selected':'')+'>Toda la tienda</option></select></label>':'';
   const allRaw=Array.isArray(raw)?raw:[];
   const pendingCount=allRaw.filter(i=>i.status==='pending').length;
   const stuckCount=allRaw.filter(i=>['running','uncertain','conflict','needs_configuration'].includes(i.status)).length;
   const cleanupBar=canEdit()?'<div class="prd-queue-cleanup" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin:10px 0;border:1px solid var(--line,#cbd5e1);border-radius:10px;background:var(--surface,#fff)"><div><strong>Limpieza rápida de colas</strong><p class="small" style="margin:2px 0 0">'+(raw?pendingCount+' pendientes · '+stuckCount+' atascados o con aviso. ':'Consulta o limpia envíos atascados. ')+'Los productos guardados en Central se conservan.</p></div><div class="inline-actions"><button type="button" class="btn secondary" data-pr-action="sync-queue-clean-stuck"'+(busy?' disabled':'')+'>Limpiar atascados</button><button type="button" class="btn secondary" data-pr-action="sync-queue-clean-all"'+(busy?' disabled':'')+'>Vaciar cola</button></div></div>':'';
   const filtersHtml='<div class="pm-filters prd-history-filters"><label>Desde<input type="date" data-pr-history-from value="'+h(from)+'"></label><label>Hasta<input type="date" data-pr-history-to value="'+h(to)+'"></label>'+scopeToggle+'<button type="button" class="btn secondary" data-pr-action="sync-history-clear">Limpiar fechas</button></div>';
   return '<section class="prd-history-timeline" aria-label="Modificaciones y envíos a la web"><div class="section-head"><div><h3>Modificaciones y envíos a la web</h3><p class="small">Cambios guardados en Central y su estado de sincronización con la tienda.</p></div><button type="button" class="btn secondary" data-pr-action="sync-history-load" '+(busy?'disabled':'')+'>Actualizar modificaciones</button></div>'+cleanupBar+filtersHtml+(!items?'<p>Pulsa «Actualizar modificaciones» para consultar los cambios registrados.</p>':!items.length?'<p>No hay modificaciones ni envíos registrados para este filtro.</p>':'<ul class="prd-history-list">'+items.map(item=>'<li><div class="prd-history-head"><span class="prd-history-badge prd-history-badge--'+h(item.status)+'">'+h(labels[item.status]||item.status)+'</span><time>'+h(formatDate(item.updatedAt||item.createdAt))+'</time></div><p>'+h(item.notice||'Cambio registrado pendiente de comprobación en la web.')+'</p><small>Producto '+h(item.productId)+(item.website?' · '+h(item.website):'')+'</small>'+(['pending','running','uncertain','conflict','needs_configuration'].includes(item.status)&&canEdit()?'<div class="inline-actions"><button type="button" class="btn secondary" data-pr-action="sync-history-cancel" data-pr-sync-job="'+h(item.id)+'"'+(busy?' disabled':'')+'>Eliminar de cola</button>'+(item.status==='needs_configuration'?'<button type="button" class="btn secondary" data-pr-action="sync-history-retry" data-pr-sync-job="'+h(item.id)+'"'+(busy?' disabled':'')+'>Reintentar tras corregir</button>':'')+(item.status==='uncertain'?'<button type="button" class="btn secondary" data-pr-action="sync-history-reconcile" data-pr-sync-job="'+h(item.id)+'"'+(busy?' disabled':'')+'>Reencolar comprobación</button>':'')+(item.status==='conflict'?'<button type="button" class="btn secondary" data-pr-action="sync-history-force" data-pr-sync-job="'+h(item.id)+'"'+(busy?' disabled':'')+'>Usar versión de Central</button>':'')+'</div>':'')+'</li>').join('')+'</ul>')+'</section>';
  },
  async control(store,id,action){if(!canEdit())throw Error('No tienes permiso para gestionar los envíos.');const item=state?.storeId===store&&state.items.find(row=>row.id===id);if(!item)throw Error('Actualiza el historial antes de continuar.');const owner=actor(),generation=version;const result=await queue.control(store,id,action,item.updatedAt);guard(owner,generation);if(result?.storeId!==store||result.id!==id||result.status!==(action==='cancel'?'cancelled':'pending'))throw Error('No se ha confirmado la acción. Actualiza el historial antes de repetirla.');state=null;return result;},
  async cleanup(store,{scope='stuck'}={}){if(!canEdit())throw Error('No tienes permiso para limpiar las colas.');const owner=actor(),generation=version;const result=await queue.cleanup(store,{scope});guard(owner,generation);state=null;return result;},
  dispose(){version++;state=null;}
 };
}
