import {parseDecimal,manualClosingReconciled,sourceClosingReconciled,closingContributesIncome} from './calculations.js?v=fe51b615fb74088918622a6a755d4b46b8b95814';
import {centralSalesDate} from './central-sales-data.js?v=fe51b615fb74088918622a6a755d4b46b8b95814';
import {archiveAccepted} from './historical-acceptance.js?v=fe51b615fb74088918622a6a755d4b46b8b95814';
import {inRange,money} from './utils.js?v=fe51b615fb74088918622a6a755d4b46b8b95814';
export const DRAWER_MONEY_FIELDS=['opening_cash','closing_cash','card_sales','bizum_sales','online_sales','other_income','cash_withdrawals','cash_expenses_declared','cash_extra_in','cash_extra_out','cash_discrepancy'];
export const DRAWER_FORM_FIELDS=[['Open','opening_cash'],['Close','closing_cash'],['Card','card_sales'],['Bizum','bizum_sales'],['Online','online_sales'],['Other','other_income'],['Withdraw','cash_withdrawals'],['CashExpense','cash_expenses_declared'],['ExtraIn','cash_extra_in'],['ExtraOut','cash_extra_out'],['Discrepancy','cash_discrepancy']];
export const roundMoney=value=>Math.round((Number(value||0)+Number.EPSILON)*100)/100;
const madridDay=iso=>{
 if(!iso)return '';
 try{return centralSalesDate(iso).slice(0,10);}catch{return String(iso).slice(0,10);}
};
const readStoreActivity=(activityByStore,storeId)=>{
 if(!activityByStore||!storeId)return null;
 return activityByStore instanceof Map?activityByStore.get(storeId)||null:activityByStore[storeId]||null;
};
export function onlineMethodSummary(row){
 if(!row||Number(row.online_sales||0)<=0)return '';
 const methods=row.online_breakdown?.methods;
 if(!Array.isArray(methods)||!methods.length)return '';
 return methods.filter(m=>m&&m.method&&Number(m.amount||0)>0).map(m=>`${m.method} ${money(m.amount)}`).join(' · ');
}
export function closingMissingFields(row){
 if(row?.status!=='borrador')return {};
 try{const source=JSON.parse(row.source_ref||'{}'),map=source.draft_missing_fields;
  if(!map||Array.isArray(map)||typeof map!=='object')return {};
  return Object.fromEntries(Object.entries(map).map(([id,fields])=>[id,Array.isArray(fields)?fields.filter(f=>['opening_cash','closing_cash'].includes(f)):[]]).filter(([,fields])=>fields.length));
 }catch{return {}}
}
export const incompleteClosing=row=>Object.keys(closingMissingFields(row)).length>0;
export const closingDrawerValue=(row,drawerId,field,value)=>closingMissingFields(row)[drawerId]?.includes(field)?null:value;
export const drawerCashSales=d=>Math.round((Number(d.closing_cash||0)+Number(d.cash_withdrawals||0)+Number(d.cash_expenses_declared||0)+Number(d.cash_extra_out||0)-Number(d.cash_extra_in||0)-Number(d.opening_cash||0)-Number(d.cash_discrepancy||0))*100)/100;
export function closingStoreOnlineSales(row,closingDrawers=[]){
 const rowOnline=roundMoney(row?.online_sales||0);
 const drawerOnline=roundMoney((closingDrawers||[]).filter(d=>d.closing_id===row?.id).reduce((s,d)=>s+Number(d.online_sales||0),0));
 return Math.max(0,roundMoney(rowOnline-drawerOnline));
}
export function drawerSalesReferences(readings){
 const values=readings.map(row=>{
  const raw=row.reported_total_sales;if(raw==null||String(raw).trim()==='')return null;
  const value=parseDecimal(raw);
  if(!Number.isFinite(value)||value<0||Math.abs(value*100-Math.round(value*100))>1e-6)throw Error('Las ventas de cada caja deben ser un importe positivo o cero, con un máximo de dos decimales.');
  return value;
 });
 const any=values.some(v=>v!==null),complete=!!values.length&&values.every(v=>v!==null);
 return {values,any,complete,total:complete?values.reduce((cents,value)=>cents+Math.round(value*100),0)/100:null};
}
export function closingStateLabel(row,settings){
 try{if(JSON.parse(row.source_ref||'{}').pending_cash_discrepancies?.length)return 'Cerrado · descuadre pendiente';}catch{};
 if(archiveAccepted(settings,row,'closing')||manualClosingReconciled(row)||sourceClosingReconciled(row))return 'Conciliado y aceptado';
 return row.entry_mode==='source_snapshot'?'Pendiente de conciliación':row.status==='borrador'?'Borrador':'Cerrado';
}
export function previewClosing(readings,reported='',{storeOnlineSales=0}={}){
 try{
  const drawers=readings.map(raw=>{const d={drawer_id:raw.drawer_id};for(const field of DRAWER_MONEY_FIELDS){const value=raw[field];d[field]=['opening_cash','closing_cash'].includes(field)&&(value==null||String(value).trim()==='')?null:parseDecimal(value);if(field!=='cash_discrepancy'&&d[field]!=null&&d[field]<0)throw Error('No se admiten importes negativos en Cajas.')}d.cash_discrepancy_reason=String(raw.cash_discrepancy_reason||'').trim();if(d.cash_discrepancy!==0&&(!d.cash_discrepancy_reason||raw.reported_total_sales==null||String(raw.reported_total_sales).trim()===''))throw Error('Indica las ventas registradas de esa caja y el motivo del descuadre pendiente.');if(Math.abs(d.cash_discrepancy*100-Math.round(d.cash_discrepancy*100))>1e-6)throw Error('El descuadre admite como máximo dos decimales.');return d});
  const complete=!!drawers.length&&drawers.every(d=>d.opening_cash!=null&&d.closing_cash!=null);
  const storeOnline=Number.isFinite(Number(storeOnlineSales))&&Number(storeOnlineSales)>0?roundMoney(storeOnlineSales):0;
  const physicalTotal=complete?roundMoney(drawers.reduce((s,d)=>s+drawerCashSales(d)+d.card_sales+d.bizum_sales+d.online_sales+d.other_income,0)):null;
  const total=complete?roundMoney(physicalTotal+storeOnline):null;
  const baseReferences=drawerSalesReferences(readings);
  const references={...baseReferences,physicalTotal:baseReferences.total,total:baseReferences.complete?roundMoney(baseReferences.total+storeOnline):null};
  const reference=references.any?references.total:reported==null||String(reported).trim()===''?null:parseDecimal(reported);
  if(reference!=null&&reference<0)throw Error('El total de ventas no puede ser negativo.');
  if(total!=null&&!Number.isFinite(total))throw Error('Los importes son demasiado grandes.');
  const drawerDifferences=drawers.map((d,index)=>complete&&references.values[index]!=null?Math.round((drawerCashSales(d)+d.card_sales+d.bizum_sales+d.online_sales+d.other_income-references.values[index])*100)/100:null);
  return {valid:true,complete,drawers,physicalTotal,storeOnline,total,references,drawerDifferences,difference:complete&&reference!=null?Math.round((total-reference)*100)/100:null,negativeDrawers:drawers.filter(d=>d.opening_cash!=null&&d.closing_cash!=null&&drawerCashSales(d)<-1e-9).map(d=>d.drawer_id)};
 }catch(error){return {valid:false,complete:false,physicalTotal:null,storeOnline:0,total:null,difference:null,error:error.message,drawers:[],negativeDrawers:[]}}
}
export function closingActivityForDate(activityByStore,storeId,businessDate){
 const entry=readStoreActivity(activityByStore,storeId);
 const status=!entry?'none':(entry.status||'ok');
 if(status!=='ok')return {status,hasActivity:false,hasMovements:false,refunds:[],movements:[]};
 const day=String(businessDate||'').slice(0,10);
 const refunds=Array.isArray(entry.refunds)?entry.refunds.filter(r=>madridDay(r.at)===day):[];
 const hasMovements=Array.isArray(entry.movements);
 const movements=hasMovements?entry.movements.filter(m=>madridDay(m.at)===day):[];
 return {status:'ok',hasActivity:true,hasMovements,refunds,movements};
}
export function closingBreakdown(row,{closingDrawers=[],activityByStore=null}={}){
 const incomplete=incompleteClosing(row);
 const rawSource=row?.entry_mode==='source_snapshot'&&!sourceClosingReconciled(row);
 const contributesIncome=closingContributesIncome(row)&&!incomplete&&!rawSource;
 const cash=roundMoney(row?.cash_sales||0);
 const card=roundMoney(row?.card_sales||0);
 const bizum=roundMoney(row?.bizum_sales||0);
 const online=roundMoney(row?.online_sales||0);
 const other=roundMoney(row?.other_income||0);
 const storeOnline=closingStoreOnlineSales(row,closingDrawers);
 const netSales=incomplete?null:rawSource?(row?.reported_total_sales!=null?roundMoney(row.reported_total_sales):null):roundMoney(cash+card+bizum+online+other);
 const physicalSubtotal=netSales==null?null:roundMoney(netSales-storeOnline);
 const dayActivity=closingActivityForDate(activityByStore,row?.store_id,row?.business_date);
 const refundsTotal=dayActivity.hasActivity?roundMoney(dayActivity.refunds.reduce((s,r)=>s+Number(r.cents||0)/100,0)):null;
 const grossSales=netSales==null||!dayActivity.hasActivity?null:roundMoney(netSales+refundsTotal);
 const extraIn=roundMoney(row?.cash_extra_in||0);
 const withdrawals=roundMoney(row?.cash_withdrawals||0);
 const expenses=roundMoney(row?.cash_expenses_declared||0);
 const extraOut=roundMoney(row?.cash_extra_out||0);
 const tpvIn=dayActivity.hasMovements?roundMoney(dayActivity.movements.filter(m=>m.kind==='cash-in'||m.kind==='in').reduce((s,m)=>s+Number(m.cents||0)/100,0)):null;
 const tpvOut=dayActivity.hasMovements?roundMoney(dayActivity.movements.filter(m=>m.kind!=='cash-in'&&m.kind!=='in').reduce((s,m)=>s+Number(m.cents||0)/100,0)):null;
 const inDiff=tpvIn==null?null:roundMoney(extraIn-tpvIn);
 const outDiff=tpvOut==null?null:roundMoney(withdrawals-tpvOut);
 return {
  incomplete,rawSource,contributesIncome,
  cash,card,bizum,online,other,storeOnline,physicalSubtotal,netSales,
  activityStatus:dayActivity.status,hasActivity:dayActivity.hasActivity,hasMovements:dayActivity.hasMovements,
  refundsTotal,refundCount:dayActivity.refunds.length,refundItems:dayActivity.refunds,grossSales,
  extraIn,withdrawals,expenses,extraOut,
  tpvIn,tpvOut,inDiff,outDiff,movementItems:dayActivity.movements
 };
}
export function cajasPeriodSummary(closings=[],filters={},{closingDrawers=[],activityByStore=null,expectedStores=null}={}){
 const rows=(closings||[]).filter(r=>(!filters.from||!filters.to||inRange(r.business_date,filters.from,filters.to))&&(!filters.store||filters.store==='all'||r.store_id===filters.store));
 let netSales=0,cash=0,card=0,bizum=0,online=0,other=0,extraIn=0,withdrawals=0,expenses=0,extraOut=0,includedCount=0,excludedCount=0;
 for(const row of rows){
  const b=closingBreakdown(row,{closingDrawers,activityByStore});
  extraIn+=b.extraIn;withdrawals+=b.withdrawals;expenses+=b.expenses;extraOut+=b.extraOut;
  if(b.contributesIncome&&b.netSales!=null){
   includedCount++;
   netSales+=b.netSales;cash+=b.cash;card+=b.card;bizum+=b.bizum;online+=b.online;other+=b.other;
  }else excludedCount++;
 }
 const targetStores=filters.store&&filters.store!=='all'?[filters.store]:(Array.isArray(expectedStores)&&expectedStores.length?expectedStores:[...new Set(rows.map(r=>r.store_id))]).filter(Boolean);
 const okStores=[],pendingStores=[],errorStores=[],unavailableStores=[],missingStores=[];
 for(const sid of targetStores){
  const entry=readStoreActivity(activityByStore,sid);
  const st=!entry?'none':(entry.status||'ok');
  if(st==='ok')okStores.push(sid);
  else if(st==='pending')pendingStores.push(sid);
  else if(st==='error')errorStores.push(sid);
  else if(st==='unavailable')unavailableStores.push(sid);
  else missingStores.push(sid);
 }
 const completeActivity=rows.length>0&&targetStores.length>0&&okStores.length===targetStores.length;
 const partialActivity=okStores.length>0&&okStores.length<targetStores.length;
 const completeMovements=completeActivity&&okStores.every(sid=>Array.isArray(readStoreActivity(activityByStore,sid)?.movements));
 const activityState=rows.length===0||targetStores.length===0?'empty':completeActivity?'ok':pendingStores.length?'pending':errorStores.length?'error':unavailableStores.length?'unavailable':'none';
 const refundItems=[],movementItems=[];
 if(completeActivity){
  for(const sid of okStores){
   const entry=readStoreActivity(activityByStore,sid);
   for(const r of entry.refunds||[]){
    const day=madridDay(r.at);
    if((!filters.from||day>=filters.from)&&(!filters.to||day<=filters.to))refundItems.push({...r,store_id:sid,day});
   }
   if(completeMovements){
    for(const m of entry.movements){
     const day=madridDay(m.at);
     if((!filters.from||day>=filters.from)&&(!filters.to||day<=filters.to))movementItems.push({...m,store_id:sid,day});
    }
   }
  }
 }
 const refundsTotal=completeActivity?roundMoney(refundItems.reduce((s,r)=>s+Number(r.cents||0)/100,0)):null;
 const tpvIn=completeMovements?roundMoney(movementItems.filter(m=>m.kind==='cash-in'||m.kind==='in').reduce((s,m)=>s+Number(m.cents||0)/100,0)):null;
 const tpvOut=completeMovements?roundMoney(movementItems.filter(m=>m.kind!=='cash-in'&&m.kind!=='in').reduce((s,m)=>s+Number(m.cents||0)/100,0)):null;
 netSales=roundMoney(netSales);cash=roundMoney(cash);card=roundMoney(card);bizum=roundMoney(bizum);online=roundMoney(online);other=roundMoney(other);
 extraIn=roundMoney(extraIn);withdrawals=roundMoney(withdrawals);expenses=roundMoney(expenses);extraOut=roundMoney(extraOut);
 const grossSales=completeActivity?roundMoney(netSales+refundsTotal):null;
 const inDiff=tpvIn==null?null:roundMoney(extraIn-tpvIn);
 const outDiff=tpvOut==null?null:roundMoney(withdrawals-tpvOut);
 const discrepantDays=[];
 if(completeMovements){
  const byKey=new Map();
  for(const row of rows){
   const k=row.store_id+'|'+row.business_date;
   const cur=byKey.get(k)||{store_id:row.store_id,date:row.business_date,closingWithdrawals:0,closingExtraIn:0,tpvOut:0,tpvIn:0};
   cur.closingWithdrawals=roundMoney(cur.closingWithdrawals+Number(row.cash_withdrawals||0));
   cur.closingExtraIn=roundMoney(cur.closingExtraIn+Number(row.cash_extra_in||0));
   byKey.set(k,cur);
  }
  for(const m of movementItems){
   const k=m.store_id+'|'+m.day;
   const cur=byKey.get(k)||{store_id:m.store_id,date:m.day,closingWithdrawals:0,closingExtraIn:0,tpvOut:0,tpvIn:0};
   if(m.kind==='cash-in'||m.kind==='in')cur.tpvIn=roundMoney(cur.tpvIn+Number(m.cents||0)/100);
   else cur.tpvOut=roundMoney(cur.tpvOut+Number(m.cents||0)/100);
   byKey.set(k,cur);
  }
  for(const item of byKey.values()){
   const dOut=roundMoney(item.closingWithdrawals-item.tpvOut),dIn=roundMoney(item.closingExtraIn-item.tpvIn);
   if(Math.abs(dOut)>0.005||Math.abs(dIn)>0.005)discrepantDays.push({...item,outDiff:dOut,inDiff:dIn});
  }
  discrepantDays.sort((a,b)=>b.date.localeCompare(a.date));
 }
 return {
  count:rows.length,includedCount,excludedCount,
  activityState,partialActivity,hasActivity:completeActivity,hasMovements:completeMovements,
  okStores,pendingStores,errorStores,unavailableStores,missingStores,
  grossSales,refundsTotal,refundCount:refundItems.length,refundItems,netSales,
  cash,card,bizum,online,other,
  extraIn,withdrawals,expenses,extraOut,
  tpvIn,tpvOut,inDiff,outDiff,movementItems,discrepantDays
 };
}
export const CAJAS_ACTIVITY_TTL_MS=60000;
export const CAJAS_ACTIVITY_ERROR_COOLDOWN_MS=15000;
export const CAJAS_ACTIVITY_MAX_DAYS=93;
export function cajasActivityScopeKey({owner='',mode='list',recordId='',from='',to='',storeIds=[]}={}){
 return `${owner}|${mode}|${recordId||''}|${from}|${to}|${[...(storeIds||[])].sort().join(',')}`;
}
export function createCajasActivityLoader({rpc,canReadActivity,getScope,getClosings,isEditing,onApply,now=()=>Date.now()}){
 const cache=new Map(),errorCache=new Map(),inflight=new Map();
 let seq=0,epoch=0;
 function invalidate(){seq++;epoch++;cache.clear();errorCache.clear();inflight.clear();}
 function sameScope(a,b){return a&&b&&cajasActivityScopeKey(a)===cajasActivityScopeKey(b);}
 function withScope(map,scope){
  const copy={...map};
  Object.defineProperty(copy,'__scopeKey',{value:cajasActivityScopeKey(scope),enumerable:false});
  return copy;
 }
 async function load({force=false}={}){
  const scope=getScope();
  if(!scope||!scope.owner)return;
  if(scope.mode==='record'&&!scope.recordLocked)return;
  if(!scope.from||!scope.to||scope.from>scope.to||!scope.storeIds.length)return;
  const closings=(getClosings()||[]).filter(c=>(!scope.from||!scope.to||inRange(c.business_date,scope.from,scope.to))&&scope.storeIds.includes(c.store_id));
  if(!closings.length){onApply(withScope({},scope),false);return;}
  if(!canReadActivity()){
   onApply(withScope(Object.fromEntries(scope.storeIds.map(id=>[id,{status:'unavailable',reason:'permission'}])),scope),false);
   return;
  }
  const days=Math.round((Date.parse(scope.to+'T12:00:00Z')-Date.parse(scope.from+'T12:00:00Z'))/86400000)+1;
  if(days>CAJAS_ACTIVITY_MAX_DAYS){
   onApply(withScope(Object.fromEntries(scope.storeIds.map(id=>[id,{status:'unavailable',reason:'range_limit'}])),scope),false);
   return;
  }
  const mySeq=++seq,myEpoch=epoch;
  const ts=now();
  const nextMap={},toFetch=[];
  for(const sid of scope.storeIds){
   const k=`${scope.owner}|${sid}|${scope.from}|${scope.to}`;
   const hit=!force?cache.get(k):null;
   if(hit&&(ts-hit.at)<CAJAS_ACTIVITY_TTL_MS){nextMap[sid]=hit.entry;continue;}
   if(hit)cache.delete(k);
   const errHit=!force?errorCache.get(k):null;
   if(errHit&&(ts-errHit.at)<CAJAS_ACTIVITY_ERROR_COOLDOWN_MS){nextMap[sid]=errHit.entry;continue;}
   if(errHit)errorCache.delete(k);
   nextMap[sid]={status:'pending'};
   toFetch.push({sid,k});
  }
  if(!toFetch.length){
   onApply(withScope(nextMap,scope),!isEditing());
   return;
  }
  onApply(withScope(nextMap,scope),false);
  const resolved={...nextMap};
  await Promise.all(toFetch.map(async({sid,k})=>{
   let p=inflight.get(k);
   if(!p){
    p=(async()=>{
     try{
      const res=await rpc('totus_central_sales_activity',{p_store:sid,p_from:scope.from+' 00:00:00',p_to:scope.to+' 23:59:59'});
      if(res&&res.storeId===sid&&Array.isArray(res.refunds)){
       const entry={status:'ok',refunds:res.refunds,movements:Array.isArray(res.movements)?res.movements:null};
       if(myEpoch===epoch){errorCache.delete(k);cache.set(k,{at:now(),entry});}
       return entry;
      }
      const errEntry={status:'error',reason:'invalid_response'};
      if(myEpoch===epoch)errorCache.set(k,{at:now(),entry:errEntry});
      return errEntry;
     }catch(err){
      const errEntry={status:'error',reason:err?.message||'rpc_error'};
      if(myEpoch===epoch)errorCache.set(k,{at:now(),entry:errEntry});
      return errEntry;
     }finally{
      if(inflight.get(k)===p)inflight.delete(k);
     }
    })();
    inflight.set(k,p);
   }
   resolved[sid]=await p;
  }));
  const currentScope=getScope();
  if(myEpoch!==epoch||mySeq!==seq||!sameScope(scope,currentScope))return;
  onApply(withScope(resolved,scope),!isEditing());
 }
 return {load,invalidate};
}
