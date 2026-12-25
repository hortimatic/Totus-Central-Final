import {localCategories,categoryFilterIds} from './local-categories.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
import {paymentOptions as normalizeLocalPayments} from './payment-options.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
/** Normal-session adapter for Central-owned sales. No website identity is invented. */
import {catalogueSearchFields} from './search-preferences.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
import {createCentralCatalogueStore} from './offline-source-store.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
const need=(ok,message)=>{if(!ok)throw Error(message);};
const copy=value=>structuredClone(value);
const LOCAL_PAYMENT_METHODS=Object.freeze(['cash','card','bizum','transfer','cheque']);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const esCollator=new Intl.Collator('es',{numeric:true});
function localOrderDateKey(value){if(!value)return '';const d=new Date(value);if(Number.isNaN(d.getTime()))return '';return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function localOrderLookupInput(value){const text=String(value??'').trim();if(!text)return {};if(!/^R:/i.test(text)&&/^[0-9]+$/.test(text)){const orderId=Number(text);need(Number.isSafeInteger(orderId)&&orderId>0&&orderId<=999999999,'Escribe un número de venta válido.');return {orderId};}const reference=text.replace(/^R:/i,'').toUpperCase();need(/^[A-Z0-9/_-]{1,21}$/.test(reference),'Escribe una referencia de venta válida.');return {reference};}
export function createLocalTpvAdapter({invoke,actorId,currentActor,storage,provePrice,proveOperator,nativeIdentifiers=false,catalogueStoreFactory=createCentralCatalogueStore,uuid=()=>crypto.randomUUID()}){
 need(typeof invoke==='function'&&actorId&&typeof currentActor==='function'&&storage,'Falta la sesión de Central.');
 let context=null,selected=null,session=null,customer=null,workspace=null,activeDraft=null,categoryTree=[];
 let workspaceInflight=null,mappedCache=null,searchCache=new Map();
 const catalogueSnapshots=new Map(),catalogueRevalidating=new Map();
 const guard=()=>need(currentActor()===actorId,'La cuenta ha cambiado. Vuelve a abrir el mostrador.');
 const invalidateVersion=()=>{for(const [k,v]of catalogueSnapshots)catalogueSnapshots.set(k,{...v,checkedAt:0});};
 const call=async(name,args={})=>{guard();let result;try{result=await invoke(name,copy(args));}catch(error){if(typeof error?.message==='string'&&error.message.startsWith(name+': '))error.message=error.message.slice(name.length+2);throw error;}guard();if(name==='totus_tpv_local_finish'||name==='totus_tpv_local_tax_apply')invalidateVersion();return result;};
 const station=()=>{guard();need(selected,'Selecciona una caja de Central.');return selected;};
 const active=()=>{station();need(session?.status==='open','Abre una caja de Central.');return session;};
 const key=id=>'totus:tpv:central-operation:'+actorId+':'+id;
 const remember=(id,request)=>{const prior=storage.getItem(key(id));if(prior){let value;try{value=JSON.parse(prior);}catch{throw Error('La solicitud guardada no se puede leer; no se sobrescribirá.');}need(same(value,request),'Este cobro ya tiene otros datos guardados. Recupera su resultado.');return;}storage.setItem(key(id),JSON.stringify(request));};
 const sale=row=>{need(row?.storeId===station().storeId&&Number.isSafeInteger(row.totalCents)&&row.totalCents>=0&&Number.isSafeInteger(row.paidCents)&&row.paidCents>=0&&row.paidCents<=row.totalCents&&row.outstandingCents===row.totalCents-row.paidCents,'No se han podido verificar los importes de la venta.');return {...row,...(row.feeCents===0&&Number.isSafeInteger(row.productsNetCents)?{totalTaxExclCents:row.productsNetCents}:{}),mode:'central',createdAt:Date.parse(row.createdAt)||row.createdAt,changeCents:(row.initialPayments||row.payments||[]).reduce((n,p)=>n+(p.method==='cash'?(p.receivedCents??p.amountCents)-p.amountCents:0),0)};};
 const normalizeCashSummary=result=>{const pt=result?.paymentTotals||{},rt=result?.refundTotals||{};return {...result,currency:'EUR',cashCents:pt.cash||0,refundCashCents:result?.refundCashCents||0,payments:pt,refunds:rt,cashSalesCents:pt.cash||0,cardSalesCents:pt.card||0,bizumSalesCents:pt.bizum||0,transferSalesCents:pt.transfer||0,cashInCents:result?.cashInCents??result?.inCents??0,cashOutCents:result?.cashOutCents??result?.outCents??0,refundCents:result?.refundCents||0,unresolved:result?.unresolved||0};};
 const pendingKey=()=>key('pending-'+station().id);
 const quoteView=row=>({...row,status:'ready',quoteExpiresAt:Date.parse(row.expiresAt),createdAt:Date.now(),paymentMethods:row.method==='credit'?[]:row.method.startsWith('mixed-')?['cash',row.method.slice(6)]:[row.method],paymentLabels:normalizeLocalPayments(workspace?.payments,LOCAL_PAYMENT_METHODS).labels,referencePolicy:normalizeLocalPayments(workspace?.payments,LOCAL_PAYMENT_METHODS).referencePolicy,...(row.feeCents===0?{totalTaxExclCents:row.productsNetCents}:{})});
 async function workspaceOptions(preferences=null){
  const id=station().id,args={p_drawer:id};
  if(preferences!==null){
   need(preferences&&Object.keys(preferences).every(k=>['initialCategoryId','presentation','stockPolicy'].includes(k)),'Revisa los ajustes del mostrador.');
   if(Object.hasOwn(preferences,'stockPolicy')){const rule=preferences.stockPolicy;need(rule&&['allowOutOfStock','allowInactive'].every(k=>typeof rule[k]==='boolean')&&Object.keys(rule).every(k=>['allowOutOfStock','allowInactive','allowRoundingTolerance'].includes(k)),'Revisa la política de existencias.');args.p_stock_policy=copy(rule);}
   else{need(Number.isSafeInteger(preferences.initialCategoryId)&&preferences.initialCategoryId>=0&&preferences.initialCategoryId<=2147483647,'Selecciona una categoría inicial válida.');args.p_initial_category=preferences.initialCategoryId;if(preferences.presentation)args.p_presentation=copy(preferences.presentation);}
   const rpcName=Object.hasOwn(preferences,'stockPolicy')?'totus_tpv_local_stock_policy':'totus_tpv_local_workspace_save';
   const result=await call(rpcName,args);need(station().id===id&&result?.drawerId===id,'La caja cambió durante la lectura de sus ajustes.');
   need(Object.hasOwn(preferences,'stockPolicy')?result.stockPolicy&&['allowOutOfStock','allowInactive'].every(k=>result.stockPolicy[k]===preferences.stockPolicy[k]):result.initialCategoryId===preferences.initialCategoryId,'No se han confirmado los ajustes de esta caja.');
   workspace=result;workspaceInflight=null;return copy(result);
  }
  if(workspace&&workspace.drawerId===id)return copy(workspace);
  if(workspaceInflight&&workspaceInflight.id===id)return copy(await workspaceInflight.promise);
  const promise=call('totus_tpv_local_workspace',args).then(result=>{need(station().id===id&&result?.drawerId===id,'La caja cambió durante la lectura de sus ajustes.');workspace=result;return result;}).finally(()=>{if(workspaceInflight?.id===id)workspaceInflight=null;});
  workspaceInflight={id,promise};
  return copy(await promise);
 }
 async function page(kind,options={}){const drawerId=station().id,all=[],size=kind==='catalogue'?1500:200,batch=kind==='catalogue'?4:1;
  const read=offset=>call('totus_tpv_local_read',{p_drawer:drawerId,p_kind:kind,p_search:options.search||'',p_limit:size,p_offset:offset});
  const first=await read(0);
  need(station().id===drawerId,'La caja ha cambiado durante la consulta.');
  need(Array.isArray(first?.items),'No se han podido leer los datos de Central.');
  all.push(...first.items);
  if(!first.hasMore)return all;
  for(let offset=size;offset<=1000000;offset+=size*batch){
   const results=await Promise.all(Array.from({length:batch},(_,i)=>read(offset+i*size)));
   need(station().id===drawerId,'La caja ha cambiado durante la consulta.');
   for(const result of results){need(Array.isArray(result?.items),'No se han podido leer los datos de Central.');all.push(...result.items);if(!result.hasMore)return all;}
  }
  throw Error('El catálogo supera el límite de lectura. Ajusta la búsqueda.');}
 // Catálogo de la caja: copia completa una sola vez y después solo los
 // cambios (totus_tpv_local_catalogue_changes). Una ráfaga de sincronización
 // de la web ya no obliga a volver a descargar miles de artículos.
 const DEVICE_SNAPSHOT_MAX_AGE=20*24*60*60*1000;
 const transient=error=>globalThis.navigator?.onLine===false||/fetch|network|timeout|timed out|offline|failed to fetch/i.test(error?.message||'');
 const missingRpc=error=>/PGRST202|Could not find the function|does not exist|404/i.test(String(error?.code||'')+' '+String(error?.message||''));
 function applyCatalogueChanges(items,delta){
  const removed=new Set((delta.removed||[]).map(String)),changed=new Map();
  for(const row of delta.items||[]){need(row&&typeof row.id==='string','No se han podido leer los cambios del catálogo.');changed.set(row.id,row);}
  if(!removed.size&&!changed.size)return items;
  const next=[];
  for(const row of items){if(removed.has(String(row.id))&&!changed.has(row.id))continue;if(changed.has(row.id)){next.push(changed.get(row.id));changed.delete(row.id);}else next.push(row);}
  for(const row of changed.values())next.push(row);
  return next;
 }
 async function storeSnapshot(cacheKey,snapshot,device,itemsChanged){
  catalogueSnapshots.set(cacheKey,snapshot);
  if(itemsChanged){mappedCache=null;searchCache.clear();}
  try{await device?.put(snapshot);}catch{}
  return snapshot.items;
 }
 async function syncCatalogueSnapshot(drawer,cacheKey,cached,device){
  if(catalogueRevalidating.has(cacheKey))return catalogueRevalidating.get(cacheKey);
  const task=(async()=>{
   if(cached?.items&&typeof cached.cursor==='string'&&typeof cached.base==='string'&&Date.now()-(cached.savedAt||0)<DEVICE_SNAPSHOT_MAX_AGE){
    let delta=null;
    try{delta=await call('totus_tpv_local_catalogue_changes',{p_drawer:drawer.id,p_since:cached.cursor,p_base:cached.base});}
    catch(error){
     if(transient(error)){const refreshed={...cached,checkedAt:Date.now()};catalogueSnapshots.set(cacheKey,refreshed);return refreshed.items;}
     if(!missingRpc(error))throw error;
    }
    if(selected?.id!==drawer.id||selected?.storeId!==drawer.storeId)return cached.items;
    if(delta){
     need(delta.storeId===drawer.storeId&&typeof delta.cursor==='string'&&typeof delta.base==='string','No se pudo verificar el catálogo de esta tienda.');
     if(delta.reload!==true){
      need(Array.isArray(delta.items)&&Array.isArray(delta.removed),'No se han podido leer los cambios del catálogo.');
      const items=applyCatalogueChanges(cached.items,delta);
      return storeSnapshot(cacheKey,{revision:'v5:'+delta.base+':'+delta.cursor,base:delta.base,cursor:delta.cursor,items,checkedAt:Date.now(),savedAt:cached.savedAt||Date.now()},device,items!==cached.items);
     }
    }
   }
   let version;
   try{version=await call('totus_tpv_local_read',{p_drawer:drawer.id,p_kind:'catalogue-version'});}
   catch(error){
    if(cached?.items&&transient(error)){const refreshed={...cached,checkedAt:Date.now()};catalogueSnapshots.set(cacheKey,refreshed);return refreshed.items;}
    throw error;
   }
   if(selected?.id!==drawer.id||selected?.storeId!==drawer.storeId)return cached?.items;
   need(version?.storeId===drawer.storeId&&typeof version.revision==='string','No se pudo verificar la versión del catálogo de esta tienda.');
   if(cached?.items&&cached.revision===version.revision){const fresh={...cached,checkedAt:Date.now(),...(typeof version.cursor==='string'?{cursor:version.cursor,base:version.base,savedAt:cached.savedAt||Date.now()}:{})};return storeSnapshot(cacheKey,fresh,device,false);}
   const items=await page('catalogue');
   need(station().id===drawer.id,'La caja ha cambiado durante la consulta.');
   if(typeof version.cursor!=='string'){
    // Servidor sin lectura incremental: se conserva la comprobación anterior.
    const after=await call('totus_tpv_local_read',{p_drawer:drawer.id,p_kind:'catalogue-version'});
    need(station().id===drawer.id&&after?.storeId===drawer.storeId&&after.revision===version.revision,'El catálogo ha cambiado durante la lectura. Vuelve a consultar.');
   }
   // Con corte: lo que cambie durante la lectura llega en la siguiente consulta de cambios.
   return storeSnapshot(cacheKey,{revision:version.revision,...(typeof version.cursor==='string'?{base:version.base,cursor:version.cursor}:{}),items,checkedAt:Date.now(),savedAt:Date.now()},device,true);
  })().finally(()=>{catalogueRevalidating.delete(cacheKey);});
  catalogueRevalidating.set(cacheKey,task);
  return task;
 }
 async function catalogue({force=false}={}){
  const drawer=station(),cacheKey=JSON.stringify([drawer.storeId,drawer.id]);
  let cached=catalogueSnapshots.get(cacheKey),device;
  if(cached?.items&&!force&&cached.checkedAt&&(Date.now()-cached.checkedAt)<15000)return cached.items;
  try{device=catalogueStoreFactory({scope:{actorId,storeId:drawer.storeId,drawerId:drawer.id}});if(!cached)cached=await device.get();}catch{}
  guard();need(station().id===drawer.id,'La caja ha cambiado durante la consulta.');
  if(cached?.items&&!force){
   catalogueSnapshots.set(cacheKey,cached);
   if(!cached.checkedAt||(Date.now()-cached.checkedAt)>=15000){
    void syncCatalogueSnapshot(drawer,cacheKey,cached,device).catch(()=>{});
   }
   return cached.items;
  }
  const items=await syncCatalogueSnapshot(drawer,cacheKey,cached,device);
  guard();need(station().id===drawer.id,'La caja ha cambiado durante la consulta.');return items;
 }

 const catalogueRows=options=>catalogue(options);
 async function readHistory(){const rows=await page('sales'),refunds=await call('totus_tpv_local_refund',{p_drawer:station().id});return rows.map(row=>({...sale(row),refunds:refunds.items.filter(r=>r.sale_id===row.id).map(r=>({...r,totalCents:r.total_cents}))}));}
 async function draftCommand(action,{draftId=null,version=null,data={}}={}){const s=active(),markerKey=key('pending-draft-'+station().id),pending=JSON.parse(storage.getItem(markerKey)||'null');const fresh={p_id:uuid(),p_session:s.id,p_action:action,p_draft:draftId,p_version:version,p_data:data};if(pending)need(pending.p_session===s.id&&pending.p_action===action&&pending.p_draft===draftId&&(action!=='save'||same(pending.p_data,data)),'Recupera primero la operación pendiente del ticket aparcado.');const request=pending||fresh;storage.setItem(markerKey,JSON.stringify(request));try{const result=await call('totus_tpv_local_draft',request);need(result?.id===(draftId||request.p_id)&&Number.isSafeInteger(result.version),'No se ha verificado el ticket aparcado.');storage.removeItem(markerKey);return result;}catch(error){if(/^TPV_LOCAL_(DRAFT_|PARKING_DISABLED|CUSTOMER_INVALID|FORBIDDEN)/.test(error.message))storage.removeItem(markerKey);throw error;}}
 return Object.freeze({mode:'central',invalidateCatalogue:invalidateVersion,workspaceOptions,
  async productInformation(itemId){const drawer=station();let centralId=itemId;if(nativeIdentifiers){const entries=await catalogue();const item=String(itemId).startsWith('product:')?entries.find(p=>p.metadata?.sourceWebsite===drawer.sourceWebsite&&String(p.metadata.sourceProductId)===String(itemId).slice(8)):entries.find(p=>p.metadata?.sourceWebsite===drawer.sourceWebsite&&p.metadata.sourceProductId+':'+(p.metadata.sourceVariantId||0)===itemId);need(item,'El artículo no pertenece a la web seleccionada.');centralId=item.id;}const value=await call('totus_tpv_local_product_information',{p_drawer:drawer.id,p_item:centralId});need(station().id===drawer.id&&value?.itemId===centralId&&value.storeId===drawer.storeId,'La tienda del artículo ha cambiado.');return {...value,itemId};},
  async operatorSwitchPolicy(){return call('totus_tpv_local_operator_policy',{p_drawer:station().id});},
  async verifyOperatorSwitch({requestId,targetId=null,proofJwt}){const drawerId=station().id;try{const value=await call('totus_tpv_local_operator_switch',{p_id:requestId,p_drawer:drawerId,p_target:targetId});if(value.requiresPassword){need(typeof proveOperator==='function'&&proofJwt,'Selecciona una persona autorizada e introduce su contraseña. Tu sesión sigue abierta.');const verified=await proveOperator({requestId,proofJwt});guard();need(station().id===drawerId,'La caja ha cambiado.');return verified;}return value;}catch(error){if(/TPV_LOCAL_OPERATOR_SELECT_ACCOUNT/.test(error.message))throw Error('Esta caja pide la contraseña antes de cambiar. Selecciona una persona asignada a la caja; tu sesión sigue abierta.');if(/TPV_LOCAL_OPERATOR_(UNAVAILABLE|REQUEST_CHANGED)/.test(error.message))throw Error('El acceso de esa persona ha cambiado. Vuelve a elegir un operador; tu sesión sigue abierta.');if(/TPV_LOCAL_OPERATOR_SWITCH_DISABLED/.test(error.message))throw Error('El cambio de operador está desactivado en General. Tu sesión sigue abierta.');throw error;}finally{proofJwt='';}},
  async operatorCheckout({operationId,accepted=false}){const value=await call('totus_tpv_local_operator_checkout',{p_quote:operationId,p_accept:accepted});need(value?.quoteId===operationId&&value.actorId===actorId&&typeof value.required==='boolean'&&typeof value.confirmed==='boolean','No se ha verificado el operador de este cobro.');return value;},
  async operatorChoices(){return call('totus_tpv_local_operator_choices',{p_drawer:station().id});},

  async reviewCatalogueTax(itemId){const value=await call('totus_tpv_local_tax_review',{p_drawer:station().id,p_item:itemId});need(value?.itemId===itemId&&Array.isArray(value.rows)&&value.rows.length&&Array.isArray(value.groups),'No se ha podido verificar el impuesto del producto.');const pending=JSON.parse(storage.getItem(key('tax-'+station().id+':'+value.productId))||'null');return pending?{...value,...pending.p_review,pending:String(pending.p_tax)}:value;},
  async applyCatalogueTax({review,rate}){const tax=Number(rate);need(Number.isSafeInteger(tax)&&tax>=0&&tax<=10000,'Selecciona un impuesto válido.');const drawer=station().id,pointer=key('tax-'+drawer+':'+review.productId),pending=JSON.parse(storage.getItem(pointer)||'null');need(!pending||pending.p_tax===tax,'Recupera el cambio de impuesto enviado antes de seleccionar otro.');const request=pending||{p_id:uuid(),p_drawer:drawer,p_review:{productId:review.productId,itemId:review.itemId,rows:review.rows},p_tax:tax,p_confirmed:true};storage.setItem(pointer,JSON.stringify(request));try{const value=await call('totus_tpv_local_tax_apply',request);need(value?.verified===true&&value.productId===review.productId&&Array.isArray(value.rows),'No se ha verificado el cambio de impuesto.');const read=await call('totus_tpv_local_tax_review',{p_drawer:drawer,p_item:review.itemId});need(read.productId===review.productId&&value.rows.length===read.rows.length&&value.rows.every(row=>read.rows.some(current=>current.id===row.id&&current.taxBasisPoints===tax&&current.priceCents===row.priceCents)),'El producto ha cambiado tras guardar su impuesto. Vuelve a consultarlo.');storage.removeItem(pointer);return value;}catch(error){if(/^TPV_LOCAL_TAX_(STALE|INVALID|FORBIDDEN|PRODUCT_UNAVAILABLE)$/.test(error.message))storage.removeItem(pointer);throw error;}},
  async priceChallenge({operationId}){const value=await call('totus_tpv_local_price_challenge',{p_quote:operationId});need(value?.quoteId===operationId&&typeof value.required==='boolean'&&typeof value.approved==='boolean','No se ha podido comprobar la confirmación de este precio.');return value;},
  async approvePrice({operationId,proofJwt}){guard();need(typeof provePrice==='function','No se ha preparado la confirmación de identidad. Conserva el ticket.');try{const value=await provePrice({quoteId:operationId,proofJwt});guard();need(value?.quoteId===operationId&&value.approved===true,'No se ha confirmado la identidad para este cobro.');return value;}finally{proofJwt='';}},
  async commercialPolicy(){const value=await workspaceOptions();need(value.commercial&&typeof value.commercial.credit?.enabled==='boolean','No se han podido leer las condiciones comerciales de esta tienda.');return copy(value.commercial);},
  async paymentOptions(){const settings=await workspaceOptions();return {options:normalizeLocalPayments(settings.payments,LOCAL_PAYMENT_METHODS),available:[...LOCAL_PAYMENT_METHODS]};},
  async pendingSale(){station();const pending=JSON.parse(storage.getItem(pendingKey())||'null');return pending?.sessionId===session?.id?pending.id:null;},
  async discardQuote(id){station();need(!storage.getItem(key('submit-'+id)),'Recupera el resultado del cobro antes de descartar esta operación.');const pending=JSON.parse(storage.getItem(pendingKey())||'null');const saved=JSON.parse(storage.getItem(key('quote-'+id))||'null');if(saved?.couponCode)await call('totus_tpv_local_coupon_release',{p_quote:id});if(pending?.id===id)storage.removeItem(pendingKey());},
  async document({saleId,kind='receipt',refundId}){station();if(kind==='credit-note'){const r=await call('totus_tpv_local_refund',{p_drawer:selected.id,p_action:'get',p_id:refundId});need(r.status==='confirmed'&&r.saleId===saleId,'El abono no corresponde a esta venta.');const original=await call('totus_tpv_local_document',{p_drawer:selected.id,p_sale:saleId});return {...original,kind:'credit-note',reference:r.reference,created_at:r.confirmed_at,total_cents:-r.totalCents,total_tax_excl_cents:original.fee_cents===0&&r.lines.every(l=>Number.isSafeInteger(l.netCents))?-r.lines.reduce((n,l)=>n+l.netCents,0):undefined,tax_breakdown_complete:original.fee_cents===0&&r.lines.every(l=>Number.isSafeInteger(l.netCents)),discount_cents:0,line_discount_cents:0,lines:r.lines.map(l=>({name:l.name,reference:l.reference,quantity:-l.qty,line_cents:-l.totalCents,...(Number.isSafeInteger(l.netCents)?{tax_cents:-(l.totalCents-l.netCents)}:{})})),payments:Object.fromEntries(r.payments.map(p=>[p.method,-p.amountCents])),payment_intent:r.payments.map(p=>({method:p.method,amount_cents:-p.amountCents})),ticket_number:r.ticket_number||null};}need(['receipt','gift'].includes(kind),'Selecciona ticket o ticket regalo.');const result=await call('totus_tpv_local_document',{p_drawer:selected.id,p_sale:saleId});need(result?.central_sale===true&&result.sale_id===saleId&&result.existing_document===true,'No se ha podido verificar el justificante de Central.');return kind==='gift'?{...result,kind:'gift'}:result;},
  async context(){const result=await call('totus_tpv_local_context');need(result?.actorId===actorId&&Array.isArray(result.drawers)&&Array.isArray(result.sessions),'No se ha podido verificar el puesto de Central.');context={mode:'central',operator:actorId,currency:'EUR',stores:[...new Map(result.drawers.map(d=>[d.storeId,{id:d.storeId,name:d.storeName}])).values()],drawers:result.drawers.map(d=>({...d,mode:'central'})),sessions:result.sessions};return copy(context);},
  async selectWorkstation({storeId,drawerId,connectionId}){need(context,'Consulta los puestos antes de seleccionar.');const found=context.drawers.find(d=>d.id===drawerId&&d.storeId===storeId);need(found,'La caja no pertenece al establecimiento seleccionado.');selected=copy(found);if(nativeIdentifiers){need(typeof connectionId==='string'&&connectionId.length>0,'Falta la web seleccionada.');selected.sourceWebsite='web-'+connectionId;}session=null;customer=null;categoryTree=[];workspace=null;workspaceInflight=null;mappedCache=null;searchCache.clear();},
  async selectSession(value){need(context,'Consulta los puestos antes de seleccionar.');const known=context.sessions.find(s=>s.id===value.id);need(known&&known.status==='open','La sesión ya no está disponible.');selected=copy(context.drawers.find(d=>d.id===known.drawerId));need(selected,'Ya no tienes acceso a esta caja.');session=copy(known);workspace=null;workspaceInflight=null;mappedCache=null;searchCache.clear();},
  async openSession({storeId,drawerId,openingCents}){need(selected?.id===drawerId&&station().storeId===storeId,'La caja no pertenece a la tienda.');const pendingKey=key('opening-'+drawerId),pending=storage.getItem(pendingKey),request=pending?JSON.parse(pending):{p_id:uuid(),p_drawer:drawerId,p_opening:openingCents};need(request.p_opening===openingCents,'Recupera primero la apertura pendiente con su importe original.');storage.setItem(pendingKey,JSON.stringify(request));remember(request.p_id,{rpc:'totus_tpv_local_open',request});const result=await call('totus_tpv_local_open',request);need(result?.id===request.p_id&&result.drawerId===drawerId,'No se ha verificado la apertura de caja.');need(station().id===drawerId,'La caja ha cambiado; recupera la apertura registrada.');session=result;storage.removeItem(pendingKey);return copy(session);},
  async categories(){const drawer=station(),result=await call('totus_tpv_local_categories',{p_drawer:drawer.id});need(station().id===drawer.id&&result?.storeId===drawer.storeId,'La tienda o la caja ha cambiado durante la consulta.');const visible=localCategories(result.categories);categoryTree=copy(result.categories);return visible;},
  async searchProducts({search='',page:pageIndex=0,pageSize=40,productId=0,variantGroupId=0,sortField='name',sortDirection='asc',categoryId=0,searchFields,catalogueFilters={},groupVariants=true,inventoryOnly=false}={}){
   if(nativeIdentifiers)station();else active();need(Number.isSafeInteger(pageIndex)&&pageIndex>=0&&pageIndex<=25000,'Página de catálogo no válida.');const fields=catalogueSearchFields(searchFields),items=await catalogue(),term=search.toLocaleLowerCase('es'),effectiveCategory=term?0:categoryId;
   const websiteKey=nativeIdentifiers?station().sourceWebsite:'';
   if(!mappedCache||mappedCache.items!==items||mappedCache.websiteKey!==websiteKey){
    const mapped=items.filter(p=>p.metadata?.retiredFromCatalogue!==true&&p.metadata?.webDeleted!==true).filter(p=>!nativeIdentifiers||(p.metadata?.sourceWebsite===websiteKey&&Number.isSafeInteger(p.metadata.sourceProductId)&&p.metadata.sourceProductId>0)).map(p=>{
     const imgUrl=p.metadata?.imageUrl||'';
     const imgs=Array.isArray(p.metadata?.images)?p.metadata.images:[];
     const fallbackImageUrl=imgs.map(i=>typeof i==='string'?i:i?.url).find(u=>u&&u!==imgUrl)||'';
     return {id:nativeIdentifiers?p.metadata.sourceProductId+':'+(p.metadata.sourceVariantId||0):p.id,centralItemId:p.id,...(nativeIdentifiers?{nativeProductId:p.metadata.sourceProductId,nativeAttributeId:p.metadata.sourceVariantId||0}:{}),productId:p.product_id,variantId:p.variant_id,name:p.name,reference:p.reference,ean13:p.ean,barcode:p.ean,taxBasisPoints:p.tax_basis_points,priceCents:p.price_cents,costCents:Number.isSafeInteger(p.cost_cents)&&p.cost_cents>=0?p.cost_cents:null,originalPriceCents:Number.isSafeInteger(p.original_price_cents)&&p.original_price_cents>p.price_cents?p.original_price_cents:null,netPriceCents:Number((BigInt(p.price_cents)*10000n+BigInt(10000+p.tax_basis_points)/2n)/BigInt(10000+p.tax_basis_points)),stock:p.stock,createdAt:Number(p.created_at_ms||Date.parse(p.created_at)||0),saleEnabled:p.active!==false,localTpv:!nativeIdentifiers,allowInactive:true,allowOutOfStock:true,temporaryLineNames:Boolean(nativeIdentifiers),unitPriceOverride:true,quantityUnit:p.quantity_unit||'unit',revision:p.revision,categoryId:p.metadata?.categoryId||0,categoryIds:Array.isArray(p.metadata?.categoryIds)?p.metadata.categoryIds.filter(Number.isSafeInteger):[],category:p.metadata?.category||'',variantAttributes:p.metadata?.variantAttributes||[],imageUrl:imgUrl,fallbackImageUrl,images:imgs,_search:{name:String(p.name||'').toLocaleLowerCase('es'),reference:String(p.reference||'').toLocaleLowerCase('es'),ean13:String(p.ean||'').toLocaleLowerCase('es')}};
    });
    if(mapped.length>1)mapped.sort((a,b)=>esCollator.compare(String(a.name),String(b.name))||esCollator.compare(String(a.id),String(b.id)));
    mappedCache={items,websiteKey,mapped};searchCache.clear();
   }
   const queryKey=JSON.stringify({websiteKey,term,effectiveCategory,productId,variantGroupId,sortField,sortDirection,fields,catalogueFilters,groupVariants,inventoryOnly});
   let products,variantGroupsList,productCount;
   const cachedQuery=searchCache.get(queryKey);
   if(cachedQuery&&cachedQuery.items===items){
    ({products,variantGroupsList,productCount}=cachedQuery);
   }else{
    const excluded=new Set((catalogueFilters.excludedCategories||[]).flatMap(id=>[...categoryFilterIds(categoryTree,id)]));
    const hasExcluded=excluded.size>0;
    const hideUnavail=Boolean(catalogueFilters.hideUnavailable);
    products=mappedCache.mapped.filter(p=>(!productId||Number(p.nativeProductId||0)===Number(productId)||String(p.productId)===String(productId))&&(productId||inventoryOnly||p.saleEnabled)&&(productId||!effectiveCategory||p.categoryId===effectiveCategory||p.categoryIds.includes(effectiveCategory))&&(productId||!hasExcluded||(!excluded.has(p.categoryId)&&!p.categoryIds.some(id=>excluded.has(id))))&&(productId||!hideUnavail||p.stock>0)&&(!term||fields.some(f=>(p._search[f]??String(p[{reference:'reference',ean13:'ean13',name:'name'}[f]||f]||'').toLocaleLowerCase('es')).includes(term))));
    const variantGroupsMap=new Map();
    let groupRenamed=false;
    if(productId){
     for(const p of products)for(const a of p.variantAttributes||[])if(a?.groupId&&a?.groupName&&!variantGroupsMap.has(a.groupId))variantGroupsMap.set(a.groupId,{id:a.groupId,name:a.groupName});
     if(variantGroupId)products=products.filter(p=>(p.variantAttributes||[]).some(a=>Number(a.groupId)===Number(variantGroupId)));
    }else if(groupVariants&&nativeIdentifiers){
     const grouped=new Map();
     for(const p of products){const key=String(p.nativeProductId||p.productId);let list=grouped.get(key);if(!list){list=[];grouped.set(key,list);}list.push(p);}
     products=[...grouped.values()].map(list=>{
      if(list.length===1)return list[0];
      const first=list[0];
      let baseName=first.name;
      if(list.length>1){const splitters=[' · ',' - ',' : '];for(const sep of splitters){const parts=list.map(x=>x.name.split(sep)[0]);if(parts.every(pt=>pt&&pt===parts[0])&&parts[0].length>=3){baseName=parts[0];break;}}}
      if(baseName!==first.name)groupRenamed=true;
      return {...first,id:'product:'+first.nativeProductId,name:baseName,chooseVariant:true,variantCount:list.length,stock:list.reduce((n,x)=>n+(Number.isFinite(x.stock)?x.stock:0),0),createdAt:Math.max(...list.map(x=>x.createdAt||0)),priceCents:Math.min(...list.map(x=>x.priceCents)),netPriceCents:Math.min(...list.map(x=>x.netPriceCents)),saleEnabled:list.some(x=>x.saleEnabled),allowOutOfStock:list.some(x=>x.allowOutOfStock),imageUrl:list.find(x=>x.imageUrl)?.imageUrl||'',fallbackImageUrl:list.find(x=>x.fallbackImageUrl)?.fallbackImageUrl||''};
     });
    }
    const field={price:'priceCents',stock:'stock',reference:'reference',id:'id',createdAt:'createdAt'}[sortField]||'name';
    const dir=sortDirection==='desc'?-1:1;
    const alreadySortedByNameAsc=field==='name'&&dir===1&&!groupRenamed;
    if(products.length>1&&!alreadySortedByNameAsc)products.sort((a,b)=>{const x=a[field],y=b[field];return ((typeof x==='number'?x-y:esCollator.compare(String(x),String(y)))||esCollator.compare(String(a.id),String(b.id)))*dir;});
    variantGroupsList=productId?[...variantGroupsMap.values()]:null;
    productCount=products.length<=1?products.length:new Set(products.map(row=>row.productId||row.id)).size;
    if(searchCache.size>=32){const firstKey=searchCache.keys().next().value;searchCache.delete(firstKey);}
    searchCache.set(queryKey,{items,products,variantGroupsList,productCount});
   }
   const size=pageSize==='all'||Number(pageSize)===0?Math.max(1,products.length):Math.max(1,Number(pageSize)||40);
   const result=products.slice(pageIndex*size,(pageIndex+1)*size);result.totalCount=products.length;result.pageCount=Math.max(1,Math.ceil(products.length/size));result.pageSize=pageSize==='all'||Number(pageSize)===0?'all':size;result.productCount=productCount;result.hasMore=(pageIndex+1)*size<products.length;if(variantGroupsList)result.variantGroups=variantGroupsList;return result;
  },
  async customers({search='',offset=0,customerId=null}={}){station();const result=await call('totus_tpv_local_customers',{p_drawer:selected.id,p_search:search,p_offset:offset,p_customer:customerId});need(Array.isArray(result?.items)&&typeof result.hasMore==='boolean'&&result.items.every(c=>typeof c.id==='string'&&typeof c.name==='string'&&typeof c.addressLabel==='string'),'No se han podido verificar los clientes de Central.');return copy(result);},
  async setCustomer(value){guard();if(value){const checked=await call('totus_tpv_local_customers',{p_drawer:station().id,p_customer:value.id});need(checked?.items?.length===1&&checked.items[0].id===value.id,'El cliente ya no está disponible o no tienes permiso para seleccionarlo.');customer=copy(checked.items[0]);}else customer=null;return copy(customer);},
  async quote({sessionId,lines,paymentMethod='cash',cashPartCents=0,credit=false,dueDate=null,adjustment,coupon,note}){need(active().id===sessionId,'La caja ha cambiado.');need(!adjustment&&!note,'No combines el vale con ajustes manuales o notas sin guardar.');const operationId=uuid();const request={p_id:operationId,p_session:sessionId,p_lines:lines,p_method:paymentMethod,p_cash_part:cashPartCents,p_customer:customer?.id||null,p_credit:credit,p_due:dueDate};const rpcName=coupon?'totus_tpv_local_coupon_quote':activeDraft?'totus_tpv_local_draft_quote':'totus_tpv_local_quote';if(activeDraft)request.p_draft=activeDraft.id;if(coupon){need(/^TC-[a-f0-9]{32}$/i.test(String(coupon).trim()),'Escribe el código completo del vale.');request.p_coupon='TC-'+String(coupon).trim().slice(3).toLowerCase();}remember(operationId,{rpc:rpcName,request});const result=await call(rpcName,request);need(result?.id===operationId&&result.sessionId===sessionId,'No se ha podido verificar el cálculo.');need(active().id===sessionId,'La caja ha cambiado durante el cálculo.');storage.setItem(key('quote-'+operationId),JSON.stringify(result));storage.setItem(pendingKey(),JSON.stringify({id:operationId,sessionId}));return quoteView(result);},
  async submit({operationId,payments}){const current=active(),original=JSON.parse(storage.getItem(key(operationId))||'null');need(original?.request?.p_session===current.id,'Recupera el cálculo en su caja original antes de cobrar.');const prior=JSON.parse(storage.getItem(key('submit-'+operationId))||'null');const normalized=payments.map((p,index)=>({id:p.id||prior?.request?.p_payments?.[index]?.id||uuid(),method:p.method,amountCents:p.amountCents,...(p.method==='cash'?{receivedCents:p.receivedCents}:{externalAccepted:p.accepted===true||p.simulatedAccepted===true,...(p.reference?{reference:p.reference}:{})})}));const request={p_quote:operationId,p_payments:normalized,p_confirmed:true};remember('submit-'+operationId,{rpc:'totus_tpv_local_finish',request});try{const result=sale(await call('totus_tpv_local_finish',request));need(result.id===operationId&&result.sessionId===current.id,'El resultado no corresponde al cobro actual.');storage.removeItem(pendingKey());activeDraft=null;return result;}catch(error){if(/^TPV_LOCAL_/.test(error.message))throw error;guard();const saved=JSON.parse(storage.getItem(key('quote-'+operationId))||'null');need(saved?.id===operationId&&saved.sessionId===current.id,'Recupera la operación desde su caja.');return {id:operationId,status:'uncertain',reference:'TC-'+operationId.slice(0,8),totalCents:saved.totalCents};}},
  async recover({operationId}){station();try{const result=sale(await call('totus_tpv_local_read',{p_drawer:selected.id,p_kind:'sale',p_id:operationId}));if(JSON.parse(storage.getItem(pendingKey())||'null')?.id===operationId)storage.removeItem(pendingKey());return result;}catch(error){if(!/TPV_LOCAL_SALE_NOT_FOUND/.test(error.message))throw error;const result=await call('totus_tpv_local_quote_read',{p_drawer:selected.id,p_id:operationId});need(result?.id===operationId,'No se ha podido verificar la operación preparada.');return {id:operationId,status:'ready',payment:quoteView(result)};}},

  async drafts(){const rows=await call('totus_tpv_local_drafts',{p_drawer:station().id});need(Array.isArray(rows),'No se han podido leer los tickets aparcados.');return copy(rows);},
  async park({lines,label,adjustment,coupon,note}){need(!adjustment&&!coupon&&!note,'Conserva el ticket: aparca sin ajustes o cupones hasta que su recorrido esté conectado.');const row=await draftCommand('save',{draftId:activeDraft?.id||null,version:activeDraft?.version||null,data:{label,lines:lines.map(l=>({productId:l.productId,qty:l.qty,...(l.discount?{discount:copy(l.discount)}:{}),...(l.displayName?{displayName:l.displayName}:{})})),customerId:customer?.id||null}});need(row.status==='parked','No se ha confirmado el aparcado.');activeDraft=null;return row;},
  async claimDraft({draftId}){need(!activeDraft||activeDraft.id===draftId,'Aparca o descarta el ticket actual antes de abrir otro.');const rows=await call('totus_tpv_local_drafts',{p_drawer:station().id}),row=rows.find(d=>d.id===draftId);need(row,'El ticket ya no está disponible.');const restored=await draftCommand('claim',{draftId,version:row.version});need(restored.status==='claimed'&&restored.mine&&restored.sessionId===active().id,'No se ha confirmado la recuperación.');activeDraft=restored;const catalogue=await catalogueRows({force:true});const lines=restored.payload.lines.map(l=>{const p=catalogue.find(p=>p.id===l.productId);need(p,'Un artículo ya no está disponible. El ticket aparcado se conserva.');return {productId:p.id,name:l.displayName||p.name,originalName:p.name,...(l.displayName?{customName:l.displayName,temporaryLineNames:true}:{}),qty:l.qty,unitCents:p.price_cents,stock:p.stock,allowOutOfStock:true,quantityUnit:p.quantity_unit||'unit',minimumQty:p.quantity_unit==='unit'?1:0.001,...(l.discount?{discountKind:l.discount.kind,discountValue:(l.discount.value/100).toFixed(2),unitPriceOverride:true}:{})};});customer=null;if(restored.payload.customerId){const found=await call('totus_tpv_local_customers',{p_drawer:station().id,p_customer:restored.payload.customerId});need(found?.items?.length===1,'El cliente del ticket requiere revisión. El ticket se conserva.');customer=found.items[0];}return {draft:restored,lines,customer:copy(customer),adjustment:null,coupon:'',note:''};},
  async archiveDraft({draftId,version}){const row=await draftCommand('archive',{draftId,version});need(row.status==='archived','No se ha confirmado el archivo.');if(activeDraft?.id===draftId)activeDraft=null;return row;},
  async abandonDraft(){if(!activeDraft)return;const row=await draftCommand('archive',{draftId:activeDraft.id,version:activeDraft.version});need(row.status==='archived','No se ha confirmado el archivo.');activeDraft=null;},
  async orders({orderId,reference,dateFrom='',dateTo=''}={}){
   need(!dateFrom||/^\d{4}-\d{2}-\d{2}$/.test(dateFrom),'Escribe una fecha inicial válida.');
   need(!dateTo||/^\d{4}-\d{2}-\d{2}$/.test(dateTo),'Escribe una fecha final válida.');
   need(!dateFrom||!dateTo||dateFrom<=dateTo,'La fecha «Desde» no puede ser posterior a «Hasta».');
   const rows=await readHistory();
   return rows.filter(row=>{
    if(orderId&&row.orderId!==orderId)return false;
    if(reference&&row.reference.toUpperCase()!==reference.toUpperCase()&&!row.refunds.some(refund=>(refund.ticket_number?.label||'D-'+refund.id.slice(0,8)).toUpperCase()===reference.toUpperCase()))return false;
    if(dateFrom||dateTo){const keys=[localOrderDateKey(row.createdAt),...(row.refunds||[]).map(r=>localOrderDateKey(r?.created_at||r?.createdAt||r?.confirmed_at))].filter(Boolean);if(!keys.some(k=>(!dateFrom||k>=dateFrom)&&(!dateTo||k<=dateTo)))return false;}
    return true;
   }).slice(0,100);
  },
  async history({sessionId}={}){return readHistory();},
  async credits(){return (await page('credits')).map(sale);},
  async creditSale(saleId){return sale(await call('totus_tpv_local_read',{p_drawer:station().id,p_kind:'sale',p_id:saleId}));},
  async pendingCreditCollection(){station();const value=JSON.parse(storage.getItem(key('pending-credit-'+selected.id))||'null');if(!value)return null;need(value.drawerId===selected.id&&typeof value.operationId==='string'&&value.request?.p_id===value.operationId,'No se puede leer el cobro pendiente. Conserva este dispositivo.');return copy(value);},
  async recoverCreditCollection(){station();const marker=JSON.parse(storage.getItem(key('pending-credit-'+selected.id))||'null');need(marker?.drawerId===selected.id&&marker.request?.p_id===marker.operationId,'No hay un cobro pendiente que recuperar.');const result=sale(await call('totus_tpv_local_collect',marker.request));need(result.payments?.some(p=>p.id===marker.operationId&&p.amountCents===marker.request.p_amount&&p.method===marker.request.p_method),'No se ha podido verificar el cobro recuperado.');storage.removeItem(key('pending-credit-'+selected.id));return {...result,sale:result,operationId:marker.operationId,amountCents:marker.request.p_amount,method:marker.request.p_method,changeCents:marker.request.p_method==='cash'?marker.request.p_received-marker.request.p_amount:0};},
  async collectCredit({operationId,saleId,method,amountCents,receivedCents=null,reference='',confirmed=false}){const drawer=station(),request={p_id:operationId,p_sale:saleId,p_session:active().id,p_method:method,p_amount:amountCents,p_received:receivedCents,p_reference:reference,p_confirmed:confirmed},pending=JSON.parse(storage.getItem(key('pending-credit-'+drawer.id))||'null');need(!pending||pending.operationId===operationId,'Recupera el cobro pendiente antes de registrar otro.');remember('collect-'+operationId,{rpc:'totus_tpv_local_collect',request});storage.setItem(key('pending-credit-'+drawer.id),JSON.stringify({drawerId:drawer.id,operationId,request}));try{const result=sale(await call('totus_tpv_local_collect',request));need(result.payments?.some(p=>p.id===operationId&&p.amountCents===amountCents&&p.method===method),'No se ha podido verificar el cobro.');storage.removeItem(key('pending-credit-'+drawer.id));return {...result,sale:result,operationId,amountCents,method,changeCents:method==='cash'?receivedCents-amountCents:0};}catch(error){if(/^TPV_LOCAL_(PAYMENT_INVALID|PAYMENT_DISABLED|FULL_SETTLEMENT_REQUIRED|CREDIT_NOT_FOUND|FORBIDDEN)$/.test(error.message))storage.removeItem(key('pending-credit-'+drawer.id));throw error;}},
  async returnable({sessionId,saleId}){need(active().id===sessionId,'La caja ha cambiado.');return call('totus_tpv_local_refund',{p_drawer:station().id,p_action:'returnable',p_sale:saleId,p_session:sessionId});},
  async prepareRefund({operationId,saleId,items,reason}){return call('totus_tpv_local_refund',{p_drawer:station().id,p_action:'prepare',p_sale:saleId,p_id:operationId,p_session:active().id,p_data:{items,reason}});},
  async submitRefund({operationId,totalCents,refundConfirmed}){return call('totus_tpv_local_refund',{p_drawer:station().id,p_action:'confirm',p_id:operationId,p_session:active().id,p_data:{confirmed:refundConfirmed,totalCents}});},
  async recoverRefund(id){return call('totus_tpv_local_refund',{p_drawer:station().id,p_action:'get',p_id:id});},
  async cancelRefund(id){return call('totus_tpv_local_refund',{p_drawer:station().id,p_action:'cancel',p_id:id});},
  async sessionSummary({sessionId}){need(active().id===sessionId,'La caja ha cambiado.');const result=await call('totus_tpv_local_cash',{p_session:sessionId,p_kind:'summary'});return normalizeCashSummary(result);},
  async cashMovement({kind,amountCents,reason,operationId=uuid()}){const request={p_session:active().id,p_kind:({'cash-in':'in','cash-out':'out'})[kind]||kind,p_id:operationId,p_amount:amountCents,p_note:reason};remember(operationId,{rpc:'totus_tpv_local_cash',request});return normalizeCashSummary(await call('totus_tpv_local_cash',request));},
  async closeSession({sessionId,countedCents,note=''}){need(active().id===sessionId,'La caja ha cambiado.');const closeKey=key('close-'+sessionId),request={p_session:sessionId,p_kind:'close',p_amount:countedCents,p_note:note};remember('close-'+sessionId,{rpc:'totus_tpv_local_cash',request});try{const result=await call('totus_tpv_local_cash',request);need(session?.id===sessionId,'La caja cambió; el cierre registrado se conserva.');storage.removeItem(closeKey);session=null;return normalizeCashSummary(result);}catch(error){if(/^TPV_LOCAL_(FORBIDDEN|SESSION_CLOSED|REPLAY_MISMATCH|CASH_INVALID)/.test(error.message))storage.removeItem(closeKey);throw error;}}
 });
}
