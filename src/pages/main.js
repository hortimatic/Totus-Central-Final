import {salesWorkspacePage} from '../sales-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {tablePagination} from '../table-pagination.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {localStoreHost} from '../local-store-workspace.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {WEBSITE_CHOICES} from '../website-registry.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {directoryPageHtml} from '../contact-directory-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {apiManagerHtml} from '../api-manager.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {aiZoneHtml} from '../ai-zone-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {automationsPage} from '../automations-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';

import {productosWorkspacePage} from '../productos-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {appearancePage} from '../appearance-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {closingDrawerValue,incompleteClosing,drawerCashSales} from '../cash-closing.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {editableReferences,expenseStoreSelection,reportDiaryStores} from '../reference-options.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {EXPENSE_REPORT_GROUPS,categoryReportGroup,EXPENSE_REPORT_COLORS,expenseReportOverride} from '../expense-colors.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {filterAuditEvents,auditActionLabel} from '../audit-register.js?v=24eefbe623593ba372cc6373fd69d6c948086489';

import {stockPage} from '../stock-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {activitySeries,activityChartHtml,activityStoreComparisons} from '../dashboard-activity.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {normalizeReportOrder} from '../report-layout.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {taxExpenseRecord} from '../tax-expense.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {incomeBreakdown} from '../income-breakdown.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {informationalTaxPayments,taxPaymentLabel} from '../payment-information.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {oneDrivePanel,oneDriveStorageCard,oneDriveCredentialNotice} from '../onedrive-connection.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {planStorage} from '../storage-planning.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {MAX_SAVED_BACKUPS,backupRetentionCount,backupRunState,backupFailureSummary} from '../backup-retention.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {archiveAccepted,quarterPresented,lastDrawerBalance} from '../historical-acceptance.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {SUPABASE_URL} from '../config.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {reportMonths,selectReportData,matchesText,searchText,selectDocuments} from '../report-period.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {state,isAdmin,isManager,getFilters,getView} from '../state.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {canUser,rolePermissions,PERMISSION_MODULES,PERMISSION_ACTIONS} from '../permissions.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {capitalize,storeDisplayName,sum,money,fmtDate,inRange,monthRange,isoToday,esc} from '../utils.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {kpi,table,dateFilters,btn,moneyCell,stateBadge,formField,selectField,fieldHelp} from '../components.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {expenseAttachedInvoices} from '../expense-register.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {selectExpenses} from '../expense-selection.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {isInvoiceRefund,invoiceOutstanding,issuedDocumentFileLocked} from '../calculations.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {manualClosingReconciled,sourceClosingReconciled,computeModel130Accumulated,estimatePriorModel130,isReviewedFiscalExpense,deductibleExpenseTotal,expenseCostAmount,isUnreconciledPayment,isExpensePaymentEvidence,closingIncomeAmount,closingSalesAmount} from '../calculations.js?v=24eefbe623593ba372cc6373fd69d6c948086489';

const stores=()=>state.data.stores.filter(x=>x.active!==false);
const storeName=id=>storeDisplayName(state.data.stores.find(x=>x.id===id)?.name)||'â€”';
const acceptedExpense=row=>archiveAccepted(state.data.settings,row,'expense');
const acceptedClosing=row=>archiveAccepted(state.data.settings,row,'closing')||sourceClosingReconciled(row)||manualClosingReconciled(row);
const acceptedBadge='<span class="badge good">Conciliado y aceptado</span>';
const bookPaymentPending=row=>{if(acceptedExpense(row))return false;try{return JSON.parse(row?.source_ref||'{}').kind==='gestoria_book_entry'&&JSON.parse(row.source_ref).requires_payment_reconciliation===true}catch{return false}};
const expensePaymentBadge=row=>acceptedExpense(row)?acceptedBadge:isExpensePaymentEvidence(row)&&!isUnreconciledPayment(row)?'<span class="badge good">Pago conciliado</span>':bookPaymentPending(row)?'<span class="badge warn">Pago sin conciliar</span>':stateBadge(row.paid_status||'pendiente');
const closingHasOrigin=row=>{try{return JSON.parse(row?.source_ref||'{}').kind==='closing_source_snapshot'}catch{return false}};
const closingMonthlyReference=row=>state.data.incomeAdjustments.find(ref=>ref.store_id===row?.store_id&&Number(ref.amount)>0&&(()=>{try{const source=JSON.parse(ref.notes);return source.kind==='monthly_source_reference'&&source.period===String(row.business_date).slice(0,7)}catch{return false}})());

function closingDisplayDrawers(row,source){
 const drawers=state.data.drawers.filter(d=>d.store_id===row.store_id&&(d.active!==false||state.data.closingDrawers.some(x=>x.closing_id===row.id&&x.drawer_id===d.id))).map(d=>({...d}));
 const normal=name=>String(name||'').toLocaleLowerCase('es').replace(/^caja\s+/,'').trim();
 if(row.entry_mode==='source_snapshot')for(const raw of source?.daily_drawers??source?.drawers??[]){
  if(!drawers.some(d=>normal(d.name)===normal(raw.name)))drawers.push({name:raw.name,displayName:raw.name+' Â· registro anterior'});
 }
 return drawers;
}
function retainedCashByDrawer(row){
 const normal=name=>String(name||'').toLocaleLowerCase('es').replace(/^caja\s+/,'').trim();
 let source=null;try{source=JSON.parse(row.source_ref||'{}')}catch{}
 const drawers=closingDisplayDrawers(row,source);
 const amount=value=>value==null||value===''?'Sin importe anotado':money(value);
 return drawers.map(drawer=>{
  let opening,closing;
  if(row.entry_mode==='source_snapshot'){
   const matches=(source?.daily_drawers??source?.drawers??[]).filter(d=>normal(d.name)===normal(drawer.name));
   opening=matches[0]?.opening;closing=matches.at(-1)?.closing;
  }else{
   const saved=state.data.closingDrawers.find(x=>x.closing_id===row.id&&x.drawer_id===drawer.id);
   opening=closingDrawerValue(row,drawer.id,'opening_cash',saved?.opening_cash);closing=closingDrawerValue(row,drawer.id,'closing_cash',saved?.closing_cash);
  }
  return `<div class="drawer-cash-summary"><b>${esc(drawer.displayName||drawer.name)}</b><span>Para empezar ese dÃ­a <b>${amount(opening)}</b></span><span>Lo que se deja al terminar <b>${amount(closing)}</b></span></div>`;
 }).join('');
}

function dailySalesByDrawer(row){
 const normal=name=>String(name||'').toLocaleLowerCase('es').replace(/^caja\s+/,'').trim();
 let source=null;try{source=JSON.parse(row.source_ref||'{}')}catch{}
 const drawers=closingDisplayDrawers(row,source);
 const detail=drawers.map(drawer=>{
  let sales=null;
  if(row.entry_mode==='source_snapshot'){
   const match=(source?.daily_drawers??source?.drawers??[]).filter(d=>normal(d.name)===normal(drawer.name));
   if(match.length&&match.every(d=>d.al_fin!=null))sales=match.reduce((n,d)=>n+Number(d.al_fin),0);
  }else{
   const d=state.data.closingDrawers.find(x=>x.closing_id===row.id&&x.drawer_id===drawer.id);
   if(d&&closingDrawerValue(row,drawer.id,'opening_cash',d.opening_cash)!=null&&closingDrawerValue(row,drawer.id,'closing_cash',d.closing_cash)!=null)sales=drawerCashSales(d)+Number(d.card_sales||0)+Number(d.bizum_sales||0)+Number(d.online_sales||0)+Number(d.other_income||0);
  }
  const pending=state.data.closingDrawers.find(x=>x.closing_id===row.id&&x.drawer_id===drawer.id);
  return `<span>${esc(drawer.displayName||drawer.name)} <b>${sales==null?'Sin importe anotado':money(sales)}</b></span>${Number(pending?.cash_discrepancy)?`<span class="badge warn" title="${esc(pending.cash_discrepancy_reason||(acceptedClosing(row)?'Descuadre conciliado y aceptado':'Pendiente de aclarar'))}">${acceptedClosing(row)?'Descuadre anotado':'Descuadre pendiente'}: ${Number(pending.cash_discrepancy)>0?'+':''}${money(pending.cash_discrepancy)}</span>`:''}`;
 }).join('');
 const total=incompleteClosing(row)?null:row.entry_mode==='source_snapshot'&&!sourceClosingReconciled(row)?row.reported_total_sales:['cash_sales','card_sales','bizum_sales','online_sales','other_income'].reduce((n,key)=>n+Number(row[key]||0),0);
 const collections=row.entry_mode==='source_snapshot'&&!sourceClosingReconciled(row)?`<span>Tarjeta <b>${source?.card_sales==null?'Sin importe anotado':money(source.card_sales)}</b></span><span>Los cobros en efectivo no estÃ¡n separados en el registro anterior.</span>`:[['Efectivo','cash_sales'],['Tarjeta','card_sales'],['Bizum','bizum_sales'],['Internet','online_sales'],['Otros cobros','other_income']].map(([name,key])=>`<span>${name} <b>${money(row[key]||0)}</b></span>`).join('');
 return `<div class="compact-detail">${sourceClosingReconciled(row)?'<span>Total conciliado de la tienda; cobros y retiradas sin reparto por caja.</span>':detail}<span><b>Ventas totales del dÃ­a</b><b>${total==null?'Sin importe anotado':money(total)}</b></span><div class="compact-detail cash-collection-summary">${collections}</div></div>`;
}

function homeStorageValues(){
 const u=state.data.storageUsage||{};
 const valid=u.status==='ok'&&Number.isFinite(Number(u.total_bytes))&&Number.isFinite(Number(u.limit_bytes))&&Number(u.limit_bytes)>0;
 const used=valid?Number(u.total_bytes):null,limit=valid?Number(u.limit_bytes):null;
 const pct=valid?used/limit*100:null,files=Number(u.all_buckets_bytes);
 return {u,valid,used,limit,pct,files,filesOk:valid&&u.all_buckets_bytes!=null&&Number.isFinite(files)&&files>=0};
}
export function homeStorageAlertHtml(){
 const {u,valid,pct}=homeStorageValues();
 const alert=valid&&pct>=85?{level:pct>=95?'bad':'warn',title:'Almacenamiento',message:pct.toFixed(1).replace('.',',')+' % utilizado'}:
 !valid&&isManager()?{level:'warn',title:'Almacenamiento sin mediciÃ³n',message:u.status==='pending'?'Consultando el espacio en Supabaseâ€¦':u.status==='stale'?'La mediciÃ³n anterior estÃ¡ desactualizada.':'Supabase no ha confirmado el espacio utilizado.'}:null;
 return alert?`<button class="dashboard-alert ${alert.level}" data-route="administracion"><span><b>${esc(alert.title)}</b><small>${esc(alert.message)}</small></span><span>â†’</span></button>`:'';
}
export function homeStorageMetricsHtml(){
 const {u,valid,used,limit,pct,files,filesOk}=homeStorageValues();
 const missing=u.status==='pending'?'Consultandoâ€¦':u.status==='stale'?'Sin actualizar':'No disponible';
 return `<div class="summary-row"><span>Archivos en la nube</span><strong>${filesOk?(files/1048576).toFixed(1).replace('.',',')+' MB':missing}</strong></div>
 <div class="summary-row"><span>Documentos y logos en Supabase</span><strong>${valid?(used/1048576).toFixed(1).replace('.',',')+' MB':missing}</strong></div>
 <div class="summary-row"><span>Base de datos Â· por separado</span><strong>${valid&&u.database_bytes!=null&&Number.isFinite(Number(u.database_bytes))?(Number(u.database_bytes)/1048576).toFixed(1).replace('.',',')+' MB':missing}</strong></div>
 <div class="summary-row"><span>OcupaciÃ³n del lÃ­mite interno</span><strong class="${valid&&pct>=95?'danger-text':valid&&pct>=85?'warn-text':''}">${valid?pct.toFixed(1).replace('.',',')+' % de '+(limit/1048576).toFixed(0)+' MB':'Sin medir'}</strong></div>`;
}

export function inicio(homeData=state.data){
 const today=isoToday(),month=monthRange(today),year=Number(today.slice(0,4)),m=Number(today.slice(5,7)),quarter=Math.ceil(m/3);
 const qFrom=`${year}-${String((quarter-1)*3+1).padStart(2,'0')}-01`,qTo=`${year}-${String(quarter*3).padStart(2,'0')}-${String(new Date(year,quarter*3,0).getDate()).padStart(2,'0')}`;
 const activeStores=homeData.stores.filter(s=>s.active!==false),activityFilter=getFilters('inicio'),activity=activitySeries(homeData,activityFilter);
 const monthClosings=homeData.closings.filter(x=>inRange(x.business_date,month.from,month.to));
 const quarterExpenses=homeData.expenses.filter(x=>inRange(x.expense_date,qFrom,qTo));
 const todays=homeData.closings.filter(x=>x.business_date===today);
 const missingStores=activeStores.filter(s=>!todays.some(x=>x.store_id===s.id&&x.status==='cerrado'));
 const draftClosings=homeData.closings.filter(x=>x.status==='borrador'&&!acceptedClosing(x)).length;
 const mismatches=homeData.closings.filter(x=>!acceptedClosing(x)&&Math.abs(Number(x.difference||0))>.01).length;
 const pendingExpenses=homeData.expenses.filter(x=>!acceptedExpense(x)&&x.paid_status&&x.paid_status!=='pagado'&&!bookPaymentPending(x));
 const pendingExpenseAmount=sum(pendingExpenses,x=>Math.max(0,Number(x.accounting_amount??x.gross_expense??0)-Number(x.withholding_amount||0)-Number(x.amount_paid||0)));
 const pendingRefunds=homeData.invoices.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&isInvoiceRefund(x)&&invoiceOutstanding(x)>.02);
 const pendingInvoices=homeData.invoices.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&x.paid_status!=='pagada'&&!isInvoiceRefund(x)).sort((a,b)=>String(a.due_date||a.issue_date||'').localeCompare(String(b.due_date||b.issue_date||'')));
 const pendingInvoiceAmount=sum(pendingInvoices,x=>Math.max(0,Number(x.total_amount||0)-Number(x.paid_amount||0)));
 const draftInvoices=homeData.invoices.filter(x=>x.status==='borrador').length;
 const recentDocs=[...homeData.documents].sort((a,b)=>String(b.created_at||b.document_date||'').localeCompare(String(a.created_at||a.document_date||''))).slice(0,4);
 const pendingDocs=homeData.documents.filter(x=>x.status==='pendiente').length;
 const yFrom=`${year}-01-01`;
 const incomeYtd=sum(homeData.closings.filter(x=>x.include_in_income!==false&&inRange(x.business_date,yFrom,qTo)),closingIncomeAmount)
  +sum(homeData.invoices.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&x.include_in_income===true&&inRange(x.issue_date,yFrom,qTo)),x=>x.total_amount)
  +sum(homeData.fiscalAdjustments.filter(x=>x.kind==='ingreso_extra'&&inRange(x.adjustment_date,yFrom,qTo)),x=>x.amount)
  +sum(homeData.incomeAdjustments.filter(x=>inRange(x.income_date,yFrom,qTo)),x=>x.amount);
 const ytdExpenses=homeData.expenses.filter(x=>isReviewedFiscalExpense(x)&&inRange(x.expense_date,yFrom,qTo));
 const deductedYtd=deductibleExpenseTotal(ytdExpenses,homeData.expenseLines);
 const homeAdjustments=homeData.fiscalAdjustments.filter(x=>inRange(x.adjustment_date,yFrom,qTo));
 const homeExtra=kinds=>sum(homeAdjustments.filter(x=>kinds.includes(x.kind)),x=>x.amount);
 const home130=computeModel130Accumulated({income:incomeYtd,deductible:deductedYtd,extraDeductible:homeExtra(['gasto_deducible_extra','amortizacion']),reductions:homeExtra(['reduccion']),withholdings:homeExtra(['retencion_soportada']),previousPayments:estimatePriorModel130(homeData,year,quarter).total,
  rate:homeData.settings?.irpf_prepayment_rate??20,difficultRate:homeData.settings?.difficult_expense_pct??5,difficultAnnualCap:homeData.settings?.difficult_expense_annual_cap??2000,difficultEnabled:homeData.settings?.difficult_expense_enabled!==false}).due;
 const homeQuarterIds=new Set(quarterExpenses.filter(isReviewedFiscalExpense).map(x=>x.id));
 const homeRetention=model=>sum(homeData.expenseLines.filter(x=>homeQuarterIds.has(x.expense_id)&&x.withholding_model===model),x=>x.withholding_amount);
 const homeForecast=[['130',home130],['111',homeRetention('111')],['115',homeRetention('115')]];
 const homeReserve=sum(homeForecast,([model,amount])=>Math.max(0,amount-sum(homeData.taxPayments.filter(x=>x.tax_type===model&&Number(x.fiscal_year)===year&&Number(x.quarter)===quarter&&['pagado','compensado'].includes(x.status)),x=>x.amount)));
 const pendingFiscal=homeData.expenses.filter(x=>!x.management_only&&x.fiscal_reviewed===false&&inRange(x.expense_date,yFrom,qTo));
 const alerts=[];
 if(pendingFiscal.length)alerts.push({level:'warn',title:'Gastos fiscales sin revisar',text:pendingFiscal.length+' pendientes; no incluidos en la previsiÃ³n de impuestos',route:'gastos'});
 if(missingStores.length)alerts.push({level:'warn',title:'Cierres pendientes hoy',text:missingStores.map(x=>x.name).join(', '),route:'cajas'});
 if(draftClosings)alerts.push({level:'warn',title:'Cierres en borrador',text:`${draftClosings} pendientes de cerrar`,route:'cajas'});
 if(mismatches)alerts.push({level:'bad',title:'Descuadres de caja',text:`${mismatches} cierre${mismatches===1?'':'s'} con diferencia`,route:'cajas'});
 if(pendingExpenses.length)alerts.push({level:'warn',title:'Gastos pendientes de pago',text:`${pendingExpenses.length} Â· ${money(pendingExpenseAmount)} pendientes`,route:'gastos'});
 if(pendingInvoices.length)alerts.push({level:'warn',title:'Facturas pendientes de cobro',text:`${pendingInvoices.length} Â· ${money(pendingInvoiceAmount)} pendientes`,route:'facturacion'});
 if(pendingRefunds.length)alerts.push({level:'warn',title:'Devoluciones pendientes',text:`${pendingRefunds.length} Â· ${money(sum(pendingRefunds,invoiceOutstanding))} por devolver a clientes`,route:'facturacion'});
 if(draftInvoices)alerts.push({level:'info',title:'Facturas/proformas en borrador',text:`${draftInvoices} por terminar`,route:'facturacion'});
 if(pendingDocs)alerts.push({level:'info',title:'Documentos por revisar',text:`${pendingDocs} pendientes`,route:'documentos'});
 const openingCards=activeStores.flatMap(store=>homeData.drawers.filter(d=>d.store_id===store.id&&d.active!==false).map(drawer=>{
  const balance=lastDrawerBalance({closings:homeData.closings,closingDrawers:homeData.closingDrawers,storeId:store.id,drawer,before:new Date(Date.parse(today+'T12:00:00Z')+86400000).toISOString().slice(0,10)});
  return `<article class="opening-card"><h3>${esc(store.name)} Â· ${esc(drawer.name)}</h3><strong>${balance?.amount==null?'Por indicar':money(balance.amount)}</strong><p>${balance?'Dejado el '+fmtDate(balance.date):'Sin cierre anterior'}</p></article>`;
 })).join('');
 const storeCards=activeStores.map(store=>{
  const close=todays.find(x=>x.store_id===store.id),storeMonth=monthClosings.filter(x=>x.store_id===store.id);
  const monthSales=sum(storeMonth.filter(c=>!incompleteClosing(c)),closingSalesAmount);
  const todaySales=incompleteClosing(close)?null:closingSalesAmount(close);
  return `<article class="store-status-card"><div class="section-head"><div><h3>${esc(store.name)}</h3><p>${close?fmtDate(close.business_date):'Sin cierre de hoy'}</p></div>${close?stateBadge(close.status):'<span class="badge warn">Pendiente</span>'}</div><div class="metric-list" style="margin-top:12px"><div class="metric-box"><span>Hoy</span><b>${close?(todaySales==null?'Por completar':money(todaySales)):'â€”'}</b></div><div class="metric-box"><span>Mes</span><b>${money(monthSales)}</b></div><div class="metric-box"><span>Dinero dejado Â· total tienda</span><b>${close?money(close.actual_cash):'â€”'}</b></div><div class="metric-box"><span>Diferencia</span><b class="${close&&Math.abs(Number(close.difference||0))>.01?'danger-text':'good-text'}">${close?money(close.difference||0):'â€”'}</b></div></div><div class="form-actions">${close?btn('Abrir cierre','closing-edit','secondary',`data-id="${close.id}"`):btn('Registrar cierre','closing-new','primary',`data-store="${store.id}"`)}</div></article>`;
 }).join('');
 const expenseByStore=activeStores.map(store=>{const rows=quarterExpenses.filter(x=>x.store_id===store.id),regular=rows.filter(x=>!x.management_only),internal=rows.filter(x=>x.management_only);return `<div class="summary-row"><div><b>${esc(store.name)}</b><div class="small muted">${regular.length} contabilizados Â· ${internal.length} internos</div></div><strong>${money(sum(rows,expenseCostAmount))}</strong></div>`}).join('');
 const invoiceRows=pendingInvoices.slice(0,4).map(x=>`<div class="summary-row"><div><b>${esc(x.display_number||x.external_number_text||'Factura')}</b><div class="small muted">${esc(x.customer_name||'Cliente')} Â· ${money(Math.max(0,Number(x.total_amount||0)-Number(x.paid_amount||0)))} pendientes${x.due_date?' Â· vence '+fmtDate(x.due_date):''}</div></div><div class="inline-actions">${btn('Vista previa','invoice-preview','secondary',`data-id="${x.id}"`)}</div></div>`).join('');
 const docRows=recentDocs.map(d=>`<div class="summary-row"><div><b>${esc(d.original_name||'Documento')}</b><div class="small muted">${esc(d.supplier_or_customer||(d.category_code==='control_interno'?'Control interno':capitalize(String(d.doc_type||'').replaceAll('_',' '))))} Â· ${fmtDate(d.document_date||d.created_at)}</div></div><div class="inline-actions">${btn('Ver','document-preview','secondary',`data-id="${d.id}"`)}</div></div>`).join('');
 const activeUsers=homeData.team.filter(x=>x.active!==false).length;
 return `<div class="page dashboard-page">
  <div class="dashboard-hero card card-pad"><div><div class="eyebrow">Inicio Â· ${fmtDate(today)}</div><h2>Totus Central</h2><p>Mesa de trabajo para consultar, registrar, revisar y decidir sin saltar entre pantallas innecesariamente.</p></div><div class="dashboard-hero-actions">${btn('Nuevo cierre','closing-new','primary')}${btn('Registrar gasto','expense-new','secondary')}${btn('Nueva factura','invoice-new','secondary')}${btn('Subir documento','document-new','secondary')}</div></div>
  <section class="card card-pad opening-panel"><h2>Dinero para abrir las cajas</h2><p>Lo que quedÃ³ en cada caja al cerrar. Comprueba la fecha y cuenta el efectivo antes de abrir.</p><div class="opening-grid">${openingCards}</div></section>
  <div class="kpis home-period-kpis">${kpi(activityFilter.from===month.from&&activityFilter.to===month.to?'Ingresos del mes':'Ingresos del periodo',money(activity.totals.sales),`${fmtDate(activityFilter.from)} â†’ ${fmtDate(activityFilter.to)}`)}${kpi('Gastos contables',money(activity.totals.fiscal),'Gastos fiscalizables registrados')}${kpi('Ingresos menos gastos',money(activity.totals.sales-activity.totals.fiscal),'Antes de gastos internos; no es el saldo del banco')}${kpi('Gastos internos',money(activity.totals.internal),'Solo informaciÃ³n Â· incluye impuestos pagados')}</div>
  <section class="card card-pad home-activity"><div class="section-head"><div><h2>Ventas y gastos del periodo</h2><p>Elige las fechas y la tienda. La grÃ¡fica y los cuatro importes de arriba muestran el mismo periodo.</p></div></div>${dateFilters({...activityFilter,stores:activeStores},'inicio')}${activityChartHtml(activity,{comparisons:activityStoreComparisons(homeData,activityFilter,activeStores)})}</section>

  <section class="home-zone"><div class="home-zone-head"><div><div class="eyebrow">Mesa de trabajo</div><h2>Operativa de hoy</h2><p>Cierres y control de gasto del trimestre.</p></div></div><div class="dashboard-store-grid">${storeCards}</div><div class="dashboard-grid">
   <article class="card card-pad"><div class="section-head"><div><h3>Gastos del ${quarter}T</h3><p>Total contabilizado e interno por establecimiento.</p></div></div><div class="home-big-number">${money(sum(quarterExpenses,expenseCostAmount))}</div><div class="stack">${expenseByStore}</div></article>
   <article class="card card-pad"><div class="section-head"><div><h3>Pendientes y avisos</h3><p>Solo incidencias que requieren atenciÃ³n.</p></div></div><div class="dashboard-alerts">${alerts.map(a=>`<button class="dashboard-alert ${a.level}" data-route="${a.route}"><span><b>${esc(a.title)}</b><small>${esc(a.text)}</small></span><span>â†’</span></button>`).join('')}<div id="homeStorageAlert" style="display:contents">${homeStorageAlertHtml()}</div><div id="homeAlertsEmpty" class="empty compact-empty" ${alerts.length||homeStorageAlertHtml()?'hidden':''}><strong>Todo al dÃ­a</strong><span>No hay avisos operativos pendientes.</span></div></div></article>
  </div></section>

  <section class="home-zone"><div class="home-zone-head"><div><div class="eyebrow">Mesa de trabajo</div><h2>Precios y ventas</h2><p>Consulta un precio al vuelo y controla los cobros abiertos.</p></div></div><div class="dashboard-grid">
   <article class="card card-pad"><div class="section-head"><div><h3>Consulta rÃ¡pida de precio</h3>${fieldHelp('Introducir importes','Escribe el precio con coma o punto decimal: 12,50 o 12.50. Para un importe de mil doscientos treinta y cuatro euros con cincuenta cÃ©ntimos, escribe 1.234,50.')}</div><button type="button" class="btn secondary" data-action="home-open-product">Buscar en Productos</button></div><div class="home-quick-grid"><label>Producto o referencia<input id="homePriceQuery" aria-label="Producto o referencia" placeholder="Producto / referencia"></label><label>Coste sin impuestos<input id="homePriceCost" aria-label="Coste de compra sin IVA ni RE" inputmode="decimal" placeholder="Coste sin impuestos"></label><label>PVP final<input id="homePricePvp" aria-label="PVP final" inputmode="decimal" placeholder="PVP final"></label><label>Precio de la competencia<input id="homePriceCompetitor" aria-label="Precio de la competencia" inputmode="decimal" placeholder="Competencia"></label><label>Descuento (%)<input id="homePriceDiscount" aria-label="Descuento de venta en porcentaje" inputmode="decimal" placeholder="Descuento %"></label></div><div class="home-price-metrics"><div><span>Coste real</span><b id="homePriceReal">0,00 â‚¬</b></div><div><span>Venta final</span><b id="homePriceSale">0,00 â‚¬</b></div><div><span>Margen â‚¬</span><b id="homePriceMargin">0,00 â‚¬</b></div><div><span>Margen %</span><b id="homePriceMarginPct">0,00 %</b></div><div><span>Vs competencia</span><b id="homePriceCompetition">â€”</b></div></div><p id="homePriceError" class="small danger-text" role="status" aria-live="polite" hidden></p><div class="form-actions">${btn('Guardar consulta','home-price-save','primary')}</div></article>
   <article class="card card-pad"><div class="section-head"><div><h3>FacturaciÃ³n y cobros</h3><p>${pendingInvoices.length} factura${pendingInvoices.length===1?'':'s'} pendientes Â· ${money(pendingInvoiceAmount)}</p></div></div><div class="summary-row"><span>Pendiente de cobro</span><strong>${money(pendingInvoiceAmount)}</strong></div><div class="stack">${invoiceRows||'<div class="empty compact-empty"><strong>Sin cobros pendientes</strong><span>No hay facturas emitidas pendientes de cobro.</span></div>'}</div><div class="dashboard-links"><button class="btn secondary" data-route="facturacion">Abrir facturaciÃ³n</button>${btn('Nueva proforma','proforma-new','secondary')}</div></article>
  </div></section>

  <section class="home-zone"><div class="home-zone-head"><div><div class="eyebrow">Mesa de trabajo</div><h2>Documentos y fiscalidad</h2><p>Acceso rÃ¡pido a archivo documental y previsiÃ³n fiscal.</p></div></div><div class="dashboard-grid">
   <article class="card card-pad"><div class="section-head"><div><h3>Documentos recientes</h3><p>${pendingDocs} pendientes de revisar.</p></div></div><div class="stack">${docRows||'<div class="empty compact-empty"><strong>Sin documentos</strong><span>TodavÃ­a no hay documentos archivados.</span></div>'}</div><div class="dashboard-links"><button class="btn secondary" data-route="documentos">Buscar documentos</button></div></article>
   <article class="card card-pad"><div class="section-head"><div><h3>Fiscalidad Â· ${quarter}T ${year}</h3><p>PrevisiÃ³n propia con los datos que llevas registrados.</p></div><button class="btn secondary" data-route="fiscalidad">Abrir fiscalidad</button></div><div class="summary-row"><span class="field-caption">Ingresos acumulados${fieldHelp('Ingresos acumulados','Ingresos incluidos desde el 1 de enero hasta la fecha de cÃ¡lculo: cierres aceptados, facturas que suman ingresos y anotaciones manuales. El modelo 130 es acumulativo; no muestra solo las ventas de este trimestre.')}</span><strong>${money(incomeYtd)}</strong></div><div class="summary-row"><span>Gasto deducible</span><strong>âˆ’ ${money(deductedYtd)}</strong></div>${homeForecast.map(([model,amount])=>`<div class="summary-row"><span>${model==='130'?'Anticipo de IRPF estimado':model==='111'?'Retenciones de nÃ³minas y profesionales':'RetenciÃ³n del alquiler'} Â· ${model}</span><strong>${money(amount)}</strong></div>`).join('')}<div class="summary-row"><b>Total por reservar este trimestre</b><strong>${money(homeReserve)}</strong></div><p class="small muted">Se actualiza con tu actividad, sin sustituir el cÃ¡lculo por cifras de gestorÃ­a. No supone ingresos ni gastos de los dÃ­as que faltan. Consulta el desglose y los anticipos utilizados en Fiscalidad.</p></article>
  </div></section>

  <section class="home-zone"><div class="home-zone-head"><div><div class="eyebrow">Mesa de trabajo</div><h2>Seguimiento y sistema</h2><p>Informes, usuarios y almacenamiento en un vistazo.</p></div></div><div class="dashboard-grid">
   <article class="card card-pad"><div class="section-head"><div><h3>Informes y gestorÃ­a</h3><p>Prepara libros y paquetes con el periodo correcto.</p></div></div><div class="home-report-cards"><button class="report-shortcut" data-action="home-report-quarter"><span>Trimestre actual</span><b>${quarter}T ${year}</b><small>${fmtDate(qFrom)} â†’ ${fmtDate(qTo)}</small></button><button class="report-shortcut" data-action="home-report-year"><span>AÃ±o actual</span><b>${year}</b><small>01/01/${year} â†’ 31/12/${year}</small></button></div><div class="dashboard-links"><button class="btn secondary" data-route="informes">Abrir informes</button></div></article>
   <article class="card card-pad"><div class="section-head"><div><h3>Estado del sistema</h3><p>Control bÃ¡sico de la herramienta.</p></div>${isManager()?'<button class="btn secondary" data-route="administracion">AdministraciÃ³n</button>':''}</div><div class="summary-row"><span>Usuarios activos</span><strong>${activeUsers}</strong></div><div class="summary-row"><span>Documentos</span><strong>${homeData.documents.length}</strong></div><div id="homeStorageMetrics" style="display:contents">${homeStorageMetricsHtml()}</div><div class="dashboard-links">${isManager()?'<button class="btn secondary" data-action="admin-storage-home">Almacenamiento</button><button class="btn secondary" data-action="admin-users-home">Usuarios</button>':''}</div></article>
   <article class="card card-pad"><div class="section-head"><div><h3>Tareas de hoy</h3><p>OrganizaciÃ³n diaria del equipo.</p></div><button class="btn secondary" data-route="tareas">Abrir tareas</button></div><div id="tasksHomeSummary" role="status"><p>Consultando el calendarioâ€¦</p></div></article>
  </div></section>
 </div>`;
}

function readClosingSource(row){
 try{const value=JSON.parse(row.source_ref||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}
}
export function cajas(){
 const view=getView('cajas');
 const tabs=`<div class="tabs module-tabs"><button class="tab ${view.section!=='tpv'?'active':''}" data-action="closing-section" data-section="business">Cierres del negocio</button><button class="tab ${view.section==='tpv'?'active':''}" data-action="closing-section" data-section="tpv">Sesiones del TPV</button></div>`;
 if(view.mode==='record'){
   const row=view.id?state.data.closings.find(x=>x.id===view.id):null;
   return closingRecordHtml(row);
 }
 if(view.section==='tpv')return `<div class="page">${tabs}<div data-central-cash-root></div></div>`;
 const f=getFilters('cajas');
 const rows=state.data.closings.filter(x=>inRange(x.business_date,f.from,f.to)&&(f.store==='all'||x.store_id===f.store)&&matchesText(f.query,x.notes,storeName(x.store_id),x.status,acceptedClosing(x)?'conciliado aceptado':x.entry_mode==='source_snapshot'?'por conciliar':x.status==='borrador'?'borrador por terminar':'cerrado'));
 const total=sum(rows,row=>Number(row.card_sales||0));
 const withdrawals=sum(rows,row=>Number(row.cash_withdrawals||0));
 const historical=rows.filter(x=>!acceptedClosing(x)&&(String(x.source_ref||'').startsWith('EXCEL2026-')||x.entry_mode==='source_snapshot'));
 const mismatches=rows.filter(x=>!acceptedClosing(x)&&x.entry_mode!=='source_snapshot'&&Math.abs(Number(x.difference||0))>.01).length;
 const drafts=rows.filter(x=>x.status==='borrador'&&!acceptedClosing(x)).length;
 const headers=[
  {label:'Cierre',html:r=>`<b class="date-display">${fmtDate(r.business_date)}</b><div class="small muted">${esc(storeName(r.store_id))}</div>`},
  {label:'Ventas del dÃ­a',html:r=>dailySalesByDrawer(r)},
  {label:'Dinero de cada caja',html:r=>r.entry_mode==='source_snapshot'?`<div class="compact-detail">${retainedCashByDrawer(r)}<span>Retirada total tienda <b>${readClosingSource(r).withdrawals==null?'Sin anotaciÃ³n':money(r.cash_withdrawals)}</b></span>${readClosingSource(r).missing_drawers?.length?'<span class="warn-text">Ver detalle por caja</span>':''}</div>`:`<div class="compact-detail">${retainedCashByDrawer(r)}<span>${String(r.source_ref||'').startsWith('EXCEL2026-')?'Salida de caja (Excel)':'Retiradas'} <b>${money(r.cash_withdrawals)}</b></span><span>Gastos caja <b>${money(r.cash_expenses_declared)}</b></span></div>`},
  {label:'Total ventas',html:r=>{
   const rawSource=r.entry_mode==='source_snapshot'&&!sourceClosingReconciled(r);
   const total=incompleteClosing(r)?null:rawSource?r.reported_total_sales:['cash_sales','card_sales','bizum_sales','online_sales','other_income'].reduce((n,key)=>n+Number(r[key]||0),0);
   return `<div class="compact-detail"><span><b>${total==null?'Sin importe anotado':money(total)}</b></span>${r.entry_mode==='source_snapshot'?`<span>${r.include_in_income===false?(closingMonthlyReference(r)?'Fiscalidad: referencia mensual registrada':'Sin referencia fiscal registrada'):'Incluido en ingresos fiscales'}</span>`:`<span>Diferencia <b class="${Math.abs(Number(r.difference||0))>.01?'danger-text':'good-text'}">${incompleteClosing(r)?'Por completar':money(r.difference||0)}</b></span>${Math.abs(Number(r.difference||0))>.01?`<span>Total anotado <b>${r.reported_total_sales==null?'â€”':money(r.reported_total_sales)}</b></span>`:''}`}</div>`;
  }},
  {label:'Estado',html:r=>acceptedClosing(r)?`${acceptedBadge}${r.entry_mode!=='source_snapshot'&&r.notes?`<div class="small muted record-note">${esc(r.notes)}</div>`:''}`:r.entry_mode==='source_snapshot'?'<span class="badge warn">Por conciliar</span><div class="small muted">Captura y Excel conservados</div>':`${r.status==='cerrado'&&closingHasOrigin(r)?'<span class="badge good">Conciliado</span>':stateBadge(r.status)}${r.notes?`<div class="small muted record-note">${esc(r.notes)}</div>`:''}`},
  {label:'Acciones',html:r=>`<div class="inline-actions">${r.entry_mode==='source_snapshot'&&!acceptedClosing(r)?btn('Conciliar','closing-reconcile-source','primary',`data-id="${r.id}"`):''}${btn(r.entry_mode==='source_snapshot'?'Ver detalle':r.status==='borrador'?'Continuar':'Ver detalle','closing-edit','secondary',`data-id="${r.id}"`)}${btn('Eliminar','closing-delete','danger',`data-id="${r.id}"`)}</div>`}
 ];
 return `<div class="page closing-list-page">
  ${tabs}
  <div class="kpis closing-kpis">${kpi('Tarjeta registrada',money(total),'El total fiscal se consulta en Fiscalidad',{compactHelp:true})}${kpi('Salidas en metÃ¡lico',money(withdrawals),'Retiradas de las cajas Â· filtros aplicados',{compactHelp:true})}${kpi('Registros',String(rows.length))}${kpi('Borradores',String(drafts))}${kpi('Descuadres',String(mismatches),historical.length?historical.length+' histÃ³ricos pendientes de conciliaciÃ³n':mismatches?'Revisar antes de cerrar':'Sin incidencias',{compactHelp:true})}</div>
  <section class="card table-card">
   <div class="section-head card-pad"><div><h2>Cierres de caja</h2><p>${historical.length?'Hay '+historical.length+' registros histÃ³ricos pendientes de conciliaciÃ³n de caja. Fiscalidad conserva las referencias mensuales registradas. Conciliar comprueba el desglose de caja y no duplica esos ingresos.':'HistÃ³rico completo. Abre un cierre para ver o editar su ficha.'}</p></div><div class="inline-actions">${btn('Exportar','export-closings-current','secondary')}${btn('+ Nuevo cierre','closing-new','primary')}</div></div>
   <div class="closing-filter-bar"><button type="button" class="btn secondary mobile-filter-toggle" data-action="toggle-mobile-filters" aria-expanded="false" aria-controls="closingFilters">Filtrar cierres</button><span class="small muted">${fmtDate(f.from)} â€“ ${fmtDate(f.to)}</span></div><div id="closingFilters" class="mobile-filter-content">${dateFilters({...f,stores:state.data.stores},'cajas')}</div>
   ${table(headers,rows,{emptyTitle:'No hay cierres',emptyText:'No existen cierres para las fechas seleccionadas.',mobileCards:true})}
  </section>
 </div>`;
}

function taxPaymentInformationHtml(filters){
 const payments=((!filters.paid||['all','pagado'].includes(filters.paid))?informationalTaxPayments(state.data.taxPayments,filters):[]).map(payment=>({...taxExpenseRecord(payment),description:taxPaymentLabel(payment)}));
 const expenses=selectReportData(state.data,filters).expenses.filter(row=>row.management_only&&!isExpensePaymentEvidence(row)&&(!filters.paid||filters.paid==='all'||row.paid_status===filters.paid));
 const rows=[...expenses,...payments].sort((a,b)=>String(b.expense_date).localeCompare(String(a.expense_date)));
 if(!rows.length)return '';
 return `<section class="card table-card expense-register-card internal-expenses-panel"><div class="section-head card-pad"><div><h2>Control interno</h2><p>Gastos internos y pagos de impuestos. Se conservan con su justificante. No se restan del beneficio fiscal.</p></div><strong>${money(sum(rows,expenseCostAmount))}</strong></div>${table(expenseTableColumns(),rows)}<p class="small muted card-pad">Misma ficha y adjuntos que los demÃ¡s gastos. El tratamiento Â«Solo informaciÃ³n internaÂ» los excluye del cÃ¡lculo fiscal. Los pagos de modelos mantienen un Ãºnico registro compartido con Fiscalidad; no se duplican. Las cuotas de autÃ³nomo y Seguridad Social conservan su tratamiento fiscal como gastos.</p></section>`;
}

function expenseTableColumns(){
 return [
  {label:'Gasto',html:r=>`<b class="date-display">${fmtDate(r.expense_date)}</b><div class="small muted expense-row-meta"><span>${esc(storeName(r.store_id))}</span>${acceptedExpense(r)?acceptedBadge:isExpensePaymentEvidence(r)?(!isUnreconciledPayment(r)?'<span class="badge good">Pago conciliado</span>':expensePaymentRelation(r)?'<span class="badge info">Factura vinculada Â· revisar diferencia</span>':'<span class="badge warn">Pago por vincular</span>'):r.management_only?'<span class="badge warn">Interno</span>':r.fiscal_reviewed===false?'<span class="badge warn">Sin conciliar</span>':'<span class="badge info">Fiscal revisado</span>'}</div>`},
  {label:'Documento / proveedor',html:r=>`<b>${/internet inteligente/i.test(r.supplier_name||'')?'Vaperalia':esc(r.supplier_name||'â€”')}</b>${/internet inteligente/i.test(r.supplier_name||'')?`<div class="small muted">${esc(r.supplier_name)}</div>`:''}<div class="small muted">${esc(r.invoice_number||r.document_kind||'Sin nÃºmero')}</div>`},
  {label:'Concepto',html:r=>`<div>${esc(r.description||'â€”')}</div><div class="small muted">${esc(r.payment_method||'')} Â· ${esc(r.withholding_model?('Modelo '+r.withholding_model):'Sin retenciÃ³n')}</div>`},
  {label:'Fiscal / revisiÃ³n',html:r=>{
    const attachedDocument=state.data.documents.find(d=>d.id===r.document_id);
    if(r.management_only&&!isExpensePaymentEvidence(r))return `<div class="compact-detail"><span class="badge info">Solo informaciÃ³n interna</span><span>No reduce el beneficio fiscal</span>${r._taxPayment?`<span>Pago de ${esc(r._taxPayment.period_label||r._taxPayment.quarter+'T '+r._taxPayment.fiscal_year)}</span>`:`<span>Base <b>${money(r.base_amount)}</b></span><span>IVA <b>${money(r.vat_amount)}</b></span><span>Recargo <b>${money(r.re_amount)}</b></span><span>IRPF retenido <b>${money(r.withholding_amount)}</b></span>`}</div>`;
    const relation=expensePaymentRelation(r);
    if(relation)return `<div class="compact-detail"><span>Factura <b>${esc(relation.invoice.invoice_number)}</b></span><span>Neto factura <b>${money(relation.net)}</b></span><span>Diferencia de pago <b>${money(relation.difference)}</b></span>${Math.abs(relation.originalAmount-Number(r.amount_paid||0))>.005?`<span>Excel original <b>${money(relation.originalAmount)}</b></span><span class="small muted">Corregido segÃºn la factura.</span>`:''}<span class="small muted">El pago no duplica el gasto fiscal.</span></div>`;
    return `<div class="compact-detail">${acceptedExpense(r)&&isUnreconciledPayment(r)?'<span>Apunte bancario aceptado; no se deduce otra vez</span>':isUnreconciledPayment(r)?'<span>Pago registrado Â· factura o importe por contrastar</span>':`<span>Base <b>${money(r.base_amount)}</b></span><span>IVA <b>${money(r.vat_amount)}</b></span><span>Recargo <b>${money(r.re_amount)}</b></span><span>IRPF retenido <b>${money(r.withholding_amount)}</b></span>${r.fiscal_reviewed===false?`<span class="warn-text">${attachedDocument?.status==='revisada'?'Documento cotejado Â· revisiÃ³n fiscal pendiente':'RevisiÃ³n fiscal pendiente'} Â· desglose informativo (excluido de previsiones)</span>`:''}`}</div>`;
   }},
  {label:'Total',num:true,html:r=>`<b>${money(r.gross_expense??r.accounting_amount??r.amount_paid??0)}</b><div class="small">${expensePaymentBadge(r)}</div>`},
  {label:'Documento adjunto',html:r=>{
    const d=state.data.documents.find(x=>x.id===r.document_id);
    return d?`<div class="small expense-document-name"><b>${esc(d.original_name||'Factura')}</b></div><div class="expense-file-actions">${btn('Vista previa',r._taxPayment?'tax-payment-document-preview':'expense-document-preview','secondary',`data-id="${r._taxPayment?r.id:d.id}"`)}${btn('Descargar',r._taxPayment?'tax-payment-document-download':'expense-document-download','secondary',`data-id="${r._taxPayment?r.id:d.id}"`)}</div>`:`<span class="small muted">${acceptedExpense(r)&&isUnreconciledPayment(r)?'Apunte bancario conservado en el Excel':isUnreconciledPayment(r)?'Factura pendiente de recibir o pago por conciliar':'Sin justificante adjunto'}</span>`;
   }},
  {label:'Acciones',html:r=>`<div class="expense-row-actions">${btn(r.document_id?'Revisar':'Adjuntar',r._taxPayment?'expense-tax-edit':'expense-edit','secondary',`data-id="${r.id}" title="Abrir el gasto, revisar sus datos o adjuntar una factura"`)}${r._taxPayment?btn('Justificante','tax-payment-receipt','secondary',`data-id="${r.id}" title="Adjuntar o cambiar el justificante de pago"`):''}${btn('Eliminar',r._taxPayment?'tax-payment-delete':'expense-delete','danger',`data-id="${r.id}" title="Eliminar este registro de gasto"`)}</div>`}
 ];
}

function expensePaymentRelation(row){
 let source;try{source=JSON.parse(row?.source_ref||'{}')}catch{return null}
 if(source.kind!=='bank_payment_source'||!source.related_invoice_expense_id)return null;
 const invoice=state.data.expenses.find(x=>x.id===source.related_invoice_expense_id&&!x.management_only);
 if(!invoice||!invoice.document_id||invoice.document_id!==row.document_id)return null;
 const net=Number(invoice.gross_expense??invoice.accounting_amount??0)-Number(invoice.withholding_amount||0);
 return {invoice,net,originalAmount:Number(source.source?.amount??row.amount_paid??0),difference:Math.round((Number(row.amount_paid||0)-net)*100)/100};
}

export function gastos(){
 const view=getView('gastos');
 if(view.mode==='record'){
   const tax=view.taxPaymentId?state.data.taxPayments.find(x=>x.id===view.taxPaymentId):null;
   const row=tax?taxExpenseRecord(tax):view.id?state.data.expenses.find(x=>x.id===view.id):null;
   return expenseRecordHtml(row);
 }
 if(view.section==='recurrentes')return '<div class="page expense-page">'+expenseTabs('recurrentes')+'<section id="recurringExpensesRoot" class="directory-workspace" aria-label="PrevisiÃ³n de gastos"><p role="status">Cargando previsionesâ€¦</p></section></div>';
 if(view.section==='facturas')return expenseInvoiceSectionHtml();
 if(view.section==='proveedores')return expenseSuppliersHtml();
 const f=getFilters('gastos');
 const kind=f.kind||'all',paid=f.paid||'all';
 const rows=selectExpenses(state.data,f);
 const total=sum(rows.filter(x=>!x.management_only),expenseCostAmount);
 const internal=sum(rows.filter(x=>x.management_only),expenseCostAmount);
 const taxInformation=(kind==='all'||kind==='internal')&&(paid==='all'||paid==='pagado')?sum(informationalTaxPayments(state.data.taxPayments,f),x=>x.amount):0;
 const pending=rows.filter(x=>!acceptedExpense(x)&&(isUnreconciledPayment(x)||x.paid_status!=='pagado')).length;
 const linkedPayments=rows.filter(x=>isUnreconciledPayment(x)&&expensePaymentRelation(x)).length;
 const headers=expenseTableColumns();
 const extras=`<div class="field"><label>Tipo</label><select id="gastosKind"><option value="all" ${kind==='all'?'selected':''}>Todos</option><option value="fiscal" ${kind==='fiscal'?'selected':''}>Fiscal</option><option value="payment" ${kind==='payment'?'selected':''}>Pagos importados</option><option value="internal" ${kind==='internal'?'selected':''}>Solo interno</option></select></div><div class="field"><label>Pago</label><select id="gastosPaid"><option value="all" ${paid==='all'?'selected':''}>Todos</option><option value="pagado" ${paid==='pagado'?'selected':''}>Pagado</option><option value="pendiente" ${paid==='pendiente'?'selected':''}>Pendiente</option><option value="parcial" ${paid==='parcial'?'selected':''}>Parcial</option></select></div>`;
 return `<div class="page expense-page">
  ${expenseTabs('registros')}
  ${rows.some(x=>isUnreconciledPayment(x)&&!acceptedExpense(x))?`<p class="note warn">${rows.filter(x=>isUnreconciledPayment(x)&&!acceptedExpense(x)).length} pagos en revisiÃ³n${linkedPayments?`: ${linkedPayments} con factura vinculada`:''}. Los importes del Excel se conservan como pagos y no duplican el gasto fiscal.</p>`:''}
  <div class="kpis">${kpi('Gasto del periodo',money(total),'Los pagos por conciliar no se duplican como gasto')}${kpi('Solo control interno',money(internal+taxInformation),'Incluye impuestos pagados; no reduce el beneficio fiscal')}${kpi('Registros',String(rows.length))}${kpi('Registros pendientes',String(pending),'Factura, pago o diferencia por comprobar')}</div>
  ${(kind==='all'||kind==='internal')?taxPaymentInformationHtml({...f,paid}):''}
  <section class="card table-card expense-register-card">
   <div class="section-head card-pad"><div><p>Accede a cada factura desde su gasto o consulta el archivo ordenado en Â«Facturas y justificantesÂ».</p></div><div class="inline-actions">${btn('Exportar Excel','export-expenses-current','secondary')}${btn('+ Nuevo gasto','expense-new','primary')}</div></div>
   ${dateFilters({...f,stores:state.data.stores},'gastos',extras)}
   ${table(headers,rows.filter(r=>!r.management_only||isExpensePaymentEvidence(r)),{emptyTitle:kind==='internal'?'Consulta el detalle de control interno':'No hay gastos',emptyText:'No existen otros gastos para los filtros seleccionados.'})}
  </section>
 </div>`;
}

function expenseTabs(section){
 return `<div class="tabs module-tabs expense-tabs" role="group" aria-label="Secciones de gastos">
  <button class="tab ${section==='registros'?'active':''}" data-action="expense-section" data-section="registros">Registros de gastos</button>
  <button class="tab ${section==='recurrentes'?'active':''}" data-action="expense-section" data-section="recurrentes">PrevisiÃ³n y recurrentes</button>
  <button class="tab ${section==='facturas'?'active':''}" data-action="expense-section" data-section="facturas">Facturas y justificantes</button>
 </div>`;
}
function expenseSuppliersHtml(){
 const query=String(getFilters('gastos').supplierQuery||''),needle=searchText(query);
 const showInactive=!!getFilters('gastos').supplierShowInactive;
 const suppliers=state.data.suppliers.filter(s=>(showInactive||s.active!==false)&&(!needle||matchesText(needle,s.name,s.tax_id,s.email,s.phone,s.notes))).sort((a,b)=>a.name.localeCompare(b.name,'es'));
 const headers=[
  {label:'Proveedor',html:s=>`<b>${esc(s.name)}</b><div class="small muted">${esc(s.tax_id||'Sin NIF/CIF')}</div>`},
  {label:'Contacto',html:s=>`<div>${esc(s.email||'â€”')}</div><div class="small muted">${esc(s.phone||'')}</div><div class="small muted">${esc([s.address,s.postal_code,s.city,s.province,s.country].filter(Boolean).join(', '))}</div>`},
  {label:'Valores de las facturas',html:s=>`<div>IVA ${Number(s.default_vat_rate||0)} % Â· RE ${Number(s.default_re_rate||0)} %</div><div class="small muted">${Number(s.default_withholding_rate||0)?`RetenciÃ³n ${Number(s.default_withholding_rate)} % Â· modelo ${esc(s.default_withholding_model||'Sin asignar')}`:'Sin retenciÃ³n por defecto'}</div>`},
  {label:'Estado',html:s=>stateBadge(s.active!==false?'activo':'inactivo')},
  {label:'Acciones',html:s=>`<div class="inline-actions">${canUser(state.user,'gastos','edit',state.data.userPermissions||[])?btn('Editar','expense-supplier-edit','secondary',`data-id="${s.id}"`):''}${canUser(state.user,'gastos','delete',state.data.userPermissions||[])?btn('Eliminar','expense-supplier-delete','danger',`data-id="${s.id}"`):''}</div>`}
 ];
 const section=`<section class="card table-card"><div class="section-head card-pad"><div><h2>Proveedores de gastos</h2><p>Compras, servicios y arrendadores. Sus datos se reutilizan al registrar una factura.</p></div>${canUser(state.user,'gastos','create',state.data.userPermissions||[])?btn('+ Nuevo proveedor','expense-supplier-new','primary'):''}</div><div class="toolbar card-pad expense-suppliers-toolbar"><label class="field search">Buscar proveedor<input id="expenseSuppliersQuery" value="${esc(query)}" placeholder="Nombre, NIF, correo o telÃ©fono"></label><label class="check-field"><input id="expenseSuppliersInactive" type="checkbox" ${showInactive?'checked':''}> Mostrar inactivos</label>${btn('Buscar','expense-suppliers-search','secondary')}</div>${table(headers,suppliers,{emptyTitle:'Sin proveedores',emptyText:'Crea un proveedor o cambia la bÃºsqueda.'})}</section>`;
 return state.route==='proveedores'?section:`<div class="page">${expenseTabs('proveedores')}${section}</div>`;
}
function suppliersDirectory(){
 if(!canUser(state.user,'gastos','view',state.data.userPermissions||[]))return directoryPageHtml('proveedores','');
 const expenses=getView('proveedores').section==='expenses';
 return '<div class="page"><nav class="tabs module-tabs" aria-label="Secciones de proveedores">'
  +[['shop','Directorio de tienda'],['expenses','Proveedores de gastos']].map(([section,label])=>{
   const active=(section==='expenses')===expenses;
   return '<button type="button" class="tab'+(active?' active':'')+'" data-action="supplier-directory-section" data-section="'+section+'" aria-pressed="'+active+'">'+label+'</button>';
  }).join('')+'</nav>'+(expenses?expenseSuppliersHtml():directoryPageHtml('proveedores',''))+'</div>';
}
function expenseInvoiceSectionHtml(){
 const f=getFilters('gastos'),kind=f.kind||'all',paid=f.paid||'all',attachment=f.attachment||'all';
 const rows=expenseAttachedInvoices(state.data.expenses,state.data.documents)
  .filter(({expense,document,date,searchable})=>
   inRange(date,f.from,f.to)
   &&(f.store==='all'||(expense?expense.store_id:document?.store_id)===f.store)
   &&(kind==='all'||(expense&&(kind==='payment'?isExpensePaymentEvidence(expense):kind==='internal'?!!expense.management_only&&!isExpensePaymentEvidence(expense):!expense.management_only)))
   &&(paid==='all'||expense?.paid_status===paid)
   &&(attachment==='all'||(attachment==='attached'?!!document:!document))
   &&(!f.query||matchesText(f.query,searchable,/internet inteligente/i.test(expense?.supplier_name||document?.supplier_or_customer||'')?'Vaperalia':'')))
  .sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(a.expense?.supplier_name||a.document?.supplier_or_customer||'').localeCompare(String(b.expense?.supplier_name||b.document?.supplier_or_customer||''),'es'));
 const headers=[
  {label:'Fecha / tienda',html:r=>`<b>${fmtDate(r.date)}</b><div class="small muted">${esc(storeName(r.expense?.store_id||r.document?.store_id))}</div>`},
  {label:'Factura / proveedor',html:r=>`<b>${esc(r.expense?.invoice_number||r.document?.invoice_number||'Sin nÃºmero')}</b><div>${esc(r.expense?.supplier_name||r.document?.supplier_or_customer||'Sin identificar')}</div><div class="small muted">${esc(r.expense?.supplier_tax_id||r.document?.tax_id||'Sin NIF/CIF')}</div>`},
  {label:'Concepto / archivo',html:r=>`<span>${esc(r.expense?.description||r.document?.original_name||'â€”')}</span><div class="small muted">${esc(r.document?.original_name||'Sin justificante')}</div>`},
  {label:'Importes',html:r=>{
    const relation=expensePaymentRelation(r.expense),invoice=relation?.invoice||r.expense;
    if(isExpensePaymentEvidence(r.expense)&&!relation)return '<span class="small muted">Justificante de pago Â· factura pendiente de cotejo</span>';
    return invoice?`<div class="expense-amounts"><span>Base <b>${money(invoice.base_amount||0)}</b></span><span>IVA <b>${money(invoice.vat_amount||0)}</b></span><span>Recargo <b>${money(invoice.re_amount||0)}</b></span><span>IRPF retenido <b>${money(invoice.withholding_amount||0)}</b></span></div>`:'Pendiente de asociar';
   }},
  {label:'Factura / pago',num:true,html:r=>{
    if(!r.expense)return 'â€”';
    if(isExpensePaymentEvidence(r.expense)){
     const relation=expensePaymentRelation(r.expense);
     return `<div class="expense-amounts"><span>Pagado <b>${money(r.expense.amount_paid||0)}</b></span>${relation?`<span>Neto factura <b>${money(relation.net)}</b></span>`:''}</div><div class="small">${expensePaymentBadge(r.expense)}</div>`;
    }
    return `<div class="expense-amounts"><span>Total <b>${money(Number(r.expense.base_amount||0)+Number(r.expense.vat_amount||0)+Number(r.expense.re_amount||0))}</b></span><span>Neto <b>${money(Number(r.expense.base_amount||0)+Number(r.expense.vat_amount||0)+Number(r.expense.re_amount||0)-Number(r.expense.withholding_amount||0))}</b></span></div><div class="small">${expensePaymentBadge(r.expense)}</div>`;
   }},
  {label:'RevisiÃ³n',html:r=>acceptedExpense(r.expense)?acceptedBadge:r.unlinked?'<span class="badge warn">Sin asociar</span>':isExpensePaymentEvidence(r.expense)?(!isUnreconciledPayment(r.expense)?'<span class="badge good">Pago conciliado</span>':expensePaymentRelation(r.expense)?'<span class="badge info">Factura vinculada Â· revisar diferencia</span>':'<span class="badge warn">Pago por vincular</span>'):r.expense?.management_only?'<span class="badge warn">Interno, no gestorÃ­a</span>':r.expense?.fiscal_reviewed===false?'<span class="badge warn">Sin revisar</span>':'<span class="badge info">Revisado</span>'},
  {label:'Acciones',html:r=>`<div class="expense-file-actions">
   ${r.document?btn('Vista previa','expense-document-preview','secondary',`data-id="${esc(r.document.id)}"`):'<span class="small muted">Sin archivo</span>'}
   ${r.document?btn('Descargar','expense-document-download','secondary',`data-id="${esc(r.document.id)}"`):''}
   ${r.expense?btn('Registrar pago','expense-payment-open','secondary',`data-id="${esc(r.expense.id)}"`):''}
   ${r.expense?btn('Datos gestorÃ­a','expense-gestor-detail','secondary',`data-id="${esc(r.expense.id)}"`):''}
   ${r.expense?btn('Abrir gasto','expense-edit','secondary',`data-id="${esc(r.expense.id)}"`):btn('Abrir archivo','expense-unlinked-open','secondary',`data-id="${esc(r.document?.id||'')}"`)}
   ${r.expense?btn('Eliminar gasto','expense-delete','danger',`data-id="${esc(r.expense.id)}"`):''}
   </div>`}
 ];
 const extras=`<div class="field"><label for="gastosKind">Tipo</label><select id="gastosKind"><option value="all" ${kind==='all'?'selected':''}>Todos</option><option value="fiscal" ${kind==='fiscal'?'selected':''}>Fiscal</option><option value="payment" ${kind==='payment'?'selected':''}>Pagos importados</option><option value="internal" ${kind==='internal'?'selected':''}>Interno</option></select></div>
 <div class="field"><label for="gastosPaid">Pago</label><select id="gastosPaid"><option value="all" ${paid==='all'?'selected':''}>Todos</option><option value="pagado" ${paid==='pagado'?'selected':''}>Pagado</option><option value="pendiente" ${paid==='pendiente'?'selected':''}>Pendiente</option><option value="parcial" ${paid==='parcial'?'selected':''}>Parcial</option></select></div>
 <div class="field"><label for="gastosAttachment">Archivo</label><select id="gastosAttachment"><option value="all" ${attachment==='all'?'selected':''}>Todos</option><option value="attached" ${attachment==='attached'?'selected':''}>Con archivo</option><option value="missing" ${attachment==='missing'?'selected':''}>Sin archivo</option></select></div>`;
 return `<div class="page expense-page">
  ${expenseTabs('facturas')}
  <div class="kpis">${kpi('Registros con archivo',String(rows.filter(r=>r.document).length))}${kpi('Gastos sin justificante',String(rows.filter(r=>r.expense&&!r.document).length))}${kpi('Archivos sin asociar',String(rows.filter(r=>r.unlinked).length))}${kpi('Registros',String(rows.length))}</div>
  <section class="card table-card expense-invoice-card">
   <div class="section-head card-pad"><div><h2>Facturas y justificantes de gastos</h2><p>Listado con bÃºsqueda por fechas, tienda, proveedor, NIF y nÃºmero de factura. La vista previa no descarga el archivo. Los importes sin revisiÃ³n fiscal son provisionales.</p></div>
    <div class="inline-actions">${btn('Exportar gastos Excel','export-expenses-current','secondary')}${btn('+ Nuevo gasto','expense-new','primary')}</div></div>
   ${dateFilters({...f,stores:state.data.stores},'gastos',extras)}
   ${table(headers,rows,{emptyTitle:'No hay facturas para estos filtros',emptyText:'Revisa las fechas, el establecimiento o el filtro de archivo.'})}
  </section>
  <div class="note">Â«Datos gestorÃ­aÂ» permite revisar el desglose completo de 20 columnas utilizado en el libro. Los documentos sin asociar se identifican claramente; nunca se asignan automÃ¡ticamente por el nombre del archivo.</div>
 </div>`;
}

export function facturacion(){
 const view=getView('facturacion');
 if(view.mode==='record'){
   const row=view.id?state.data.invoices.find(x=>x.id===view.id):null;
   return invoiceRecordHtml(row,view.docType||row?.document_type||'factura',view.invoiceKind||row?.invoice_kind||'invoice',view.origin||row?.origin||'totus');
 }
 const section=view.section||'documentos';
 const tabs=`<div class="tabs module-tabs"><button class="tab ${section==='documentos'?'active':''}" data-action="billing-section" data-section="documentos">Documentos</button><button class="tab ${section==='tpv'?'active':''}" data-action="billing-section" data-section="tpv">Facturas de TotusTPV</button><button class="tab ${section==='clientes'?'active':''}" data-action="billing-section" data-section="clientes">Clientes</button><button class="tab ${section==='plantillas'?'active':''}" data-action="billing-section" data-section="plantillas">Plantillas y marca</button><button class="tab ${section==='series'?'active':''}" data-action="billing-section" data-section="series">Series</button></div><p class="tab-scroll-hint">MÃ¡s secciones: desliza la barra horizontalmente â†’</p>`;
 if(section==='tpv') return `<div class="page">${tabs}<div data-tpv-billing-root></div></div>`;
 if(section==='clientes') return `<div class="page">${tabs}${customersSectionHtml()}</div>`;
 if(section==='plantillas') return `<div class="page">${tabs}${templatesSectionHtml()}</div>`;
 if(section==='series') return `<div class="page">${tabs}${seriesSectionHtml()}</div>`;

 const f=getFilters('facturacion');
 const rows=state.data.invoices.filter(x=>inRange(x.issue_date,f.from,f.to)&&(f.store==='all'||x.store_id===f.store)&&matchesText(f.query,x.display_number,x.external_number_text,x.customer_name,x.customer_tax_id,x.concept,x.status,x.document_type,x.invoice_kind,storeName(x.store_id)));
 const headers=[
  {label:'Documento',html:r=>`<b>${esc(r.display_number||r.external_number_text||'Borrador')}</b><div class="small muted">${fmtDate(r.issue_date)} Â· ${r.document_type==='proforma'?'Proforma':r.invoice_kind==='rectifying'?'Rectificativa':r.origin==='externa'?'Factura externa':'Factura'}</div>`},
  {label:'Cliente',html:r=>`<b>${esc(r.customer_name||'â€”')}</b><div class="small muted">${esc(r.customer_tax_id||'')}</div>`},
  {label:'Cobro / devoluciÃ³n',html:r=>r.document_type==='proforma'?'<span class="muted">No aplica</span>':isInvoiceRefund(r)?`${stateBadge(r.paid_status==='pagada'?'devuelta':r.paid_status||'pendiente')}<div class="small muted">${money(invoiceOutstanding(r))} por devolver</div>`:stateBadge(r.paid_status||'pendiente')},
  {label:'Total',num:true,html:r=>`<b>${money(r.total_amount)}</b>`},
  {label:'Estado',html:r=>stateBadge(r.status)},
  {label:'',html:r=>`<div class="inline-actions">${btn('Vista previa','invoice-preview','secondary',`data-id="${r.id}"`)}${r.status==='borrador'?btn('Editar','invoice-edit','secondary',`data-id="${r.id}"`):btn('Abrir','invoice-open','secondary',`data-id="${r.id}"`)}${r.document_type==='proforma'&&['emitida','aceptada'].includes(r.status)?btn('Convertir','proforma-convert','primary',`data-id="${r.id}"`):''}${r.status==='borrador'?btn('Eliminar borrador','invoice-delete','danger',`data-id="${r.id}"`):''}</div>`}
 ];
 return `<div class="page">
  ${tabs}
  <div class="kpis">${kpi('Documentos',String(rows.length))}${kpi('Facturado',money(sum(rows.filter(x=>x.document_type==='factura'&&x.status==='emitida'),x=>x.total_amount)))}${kpi('Pendiente de cobro',money(sum(rows.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&x.paid_status!=='pagada'),x=>Math.max(0,Number(x.total_amount||0)-Number(x.paid_amount||0)))))}${kpi('Borradores',String(rows.filter(x=>x.status==='borrador').length))}${rows.some(isInvoiceRefund)?kpi('Pendiente de devolver',money(sum(rows.filter(x=>x.status==='emitida'&&isInvoiceRefund(x)),invoiceOutstanding))):''}</div>
  <section class="card table-card">
   <div class="section-head card-pad"><div><p>Facturas, rectificativas, externas y proformas.</p></div><div class="inline-actions">${btn('Factura externa','external-invoice-new','secondary')}${btn('Rectificativa','rectifying-new','secondary')}${btn('Proforma','proforma-new','secondary')}${btn('+ Nueva factura','invoice-new','primary')}</div></div>
   ${dateFilters({...f,stores:state.data.stores},'facturas')}
   ${table(headers,rows,{emptyTitle:'No hay documentos',emptyText:'No existen documentos para estas fechas.'})}
  </section>
 </div>`;
}

function customersSectionHtml(){
 const rows=state.data.customers.filter(x=>x.active!==false).sort((a,b)=>String(a.name).localeCompare(String(b.name),'es'));
 const headers=[{label:'Cliente',html:r=>`<b>${esc(r.name)}</b><div class="small muted">${esc(r.tax_id||'Sin NIF/CIF')}</div>`},{label:'Contacto',html:r=>`${esc(r.email||'â€”')}<div class="small muted">${esc(r.phone||'')}</div>`},{label:'DirecciÃ³n',html:r=>esc([r.address,r.postal_code,r.city,r.province].filter(Boolean).join(', ')||'â€”')},{label:'Pago',html:r=>esc(r.default_payment_method||'â€”')},{label:'',html:r=>btn('Editar','customer-edit','secondary',`data-id="${r.id}"`)}];
 return `<section class="card table-card"><div class="section-head card-pad"><div><h2>Clientes</h2><p>Maestro reutilizable para facturaciÃ³n.</p></div>${btn('+ Nuevo cliente','customer-new','primary')}</div>${table(headers,rows,{emptyTitle:'Sin clientes'})}</section>`;
}
function templatesSectionHtml(){
 const rows=state.data.templates.filter(x=>x.active!==false);
 const headers=[{label:'Plantilla',html:r=>`<b>${esc(r.name)}</b><div class="small muted">${esc(r.code)} Â· ${esc(r.style)}</div>`},{label:'Marca',html:r=>`<span class="brand-swatch" style="background:${esc(r.primary_color||'#172033')}"></span> ${r.logo_name?esc(r.logo_name):'Sin logo'}`},{label:'Uso',html:r=>`${r.default_invoice?'<span class="badge info">Factura</span>':''} ${r.default_proforma?'<span class="badge info">Proforma</span>':''}`},{label:'',html:r=>`<div class="inline-actions">${btn('Vista previa','template-preview','secondary',`data-id="${r.id}"`)}${btn('Editar','template-edit','secondary',`data-id="${r.id}"`)}${isAdmin()?btn('Eliminar','template-delete','danger',`data-id="${r.id}"`):''}</div>`}];
 return `<section class="card table-card"><div class="section-head card-pad"><div><h2>Plantillas y marca</h2><p>El logo se configura Ãºnicamente aquÃ­ y se congela al emitir.</p></div>${btn('+ Nueva plantilla','template-new','primary')}</div>${table(headers,rows,{emptyTitle:'Sin plantillas',emptyText:'Crea una plantilla para facturas y proformas.'})}</section>`;
}
function seriesSectionHtml(){
 const rows=[...state.data.series].sort((a,b)=>Number(b.year)-Number(a.year)||String(a.code).localeCompare(String(b.code),'es'));
 const headers=[{label:'Serie',html:r=>`<b>${esc(r.code)}</b><div class="small muted">${r.document_type==='proforma'?'Proforma':r.series_kind==='rectifying'?'Rectificativa':'Factura'} Â· ${r.year}</div>`},{label:'Tienda',html:r=>esc(r.store_id?storeName(r.store_id):'General')},{label:'Formato',html:r=>`${esc(r.prefix)} Â· ${r.padding} dÃ­gitos`},{label:'Siguiente',num:true,html:r=>String(r.next_number)},{label:'Estado',html:r=>stateBadge(r.active?'activo':'inactivo')},{label:'',html:r=>isAdmin()?`<div class="inline-actions">${btn('Editar','series-edit','secondary',`data-id="${r.id}"`)}${btn(r.active?'Desactivar':'Activar','series-toggle','secondary',`data-id="${r.id}" data-active="${r.active?'false':'true'}"`)}</div>`:''}];
 return `<section class="card table-card"><div class="section-head card-pad"><div><h2>Series</h2><p>Las dos tiendas comparten la serie ordinaria del titular. Las proformas y rectificativas tienen series propias. Las series usadas conservan su identidad y numeraciÃ³n.</p></div>${isAdmin()?btn('+ Nueva serie','series-new','primary'):''}</div>${table(headers,rows,{emptyTitle:'Sin series',emptyText:'Crea las series de facturas, rectificativas y proformas.'})}</section>`;
}

const documentRemovalPending=id=>state.data.documentRemovals?.some(row=>row.id===id)||false;
export function documentos(){
 const view=getView('documentos');
 if(view.mode==='record'){
   const row=view.id?state.data.documents.find(x=>x.id===view.id):null;
   return documentRecordHtml(row);
 }
 const f=getFilters('documentos');
 const status=f.status||'all',type=f.type||'all';
 const rows=selectDocuments(state.data,f),pageSize=25,pages=Math.max(1,Math.ceil(rows.length/pageSize));
 const page=Math.min(pages,Math.max(1,Number(f.page)||1));
 const from=(page-1)*pageSize,visible=rows.slice(from,from+pageSize);
 const pager=tablePagination({label:'PaginaciÃ³n de documentos',classes:'documents-pagination',
  controls:'<span role="status">'+(rows.length?from+1:0)+'â€“'+(from+visible.length)+' de '+rows.length+' documentos</span>',
  position:'<span>PÃ¡gina '+page+' de '+pages+'</span>',
  previous:{attributes:'data-action="document-page" data-page="'+(page-1)+'"',disabled:page===1},
  next:{attributes:'data-action="document-page" data-page="'+(page+1)+'"',disabled:page===pages}});
 const headers=[
  {label:'Documento',html:r=>`<b>${esc(r.original_name||'Documento')}</b><div class="small muted">${fmtDate(r.document_date||r.created_at)} Â· ${esc(storeName(r.store_id))}</div>`},
  {label:'ClasificaciÃ³n',html:r=>`<b>${esc(r.category_code==='control_interno'?'Control interno':capitalize(String(r.doc_type||'â€”').replaceAll('_',' ')))}</b><div class="small muted">${esc(r.supplier_or_customer||'')} ${r.invoice_number?'Â· '+esc(r.invoice_number):''}</div>`},
  {label:'TamaÃ±o',num:true,html:r=>`${(Number(r.size_bytes||0)/1024/1024).toFixed(2).replace('.',',')} MB`},
  {label:'Estado',html:r=>documentRemovalPending(r.id)?'<span class="badge warn">EliminaciÃ³n pendiente</span>':stateBadge(r.status)},
  {label:'',html:r=>`<div class="inline-actions">${documentRemovalPending(r.id)?'':btn('Vista previa','document-preview','secondary',`data-id="${r.id}"`)+btn('Descargar','document-download','secondary',`data-id="${r.id}"`)}${btn('Abrir','document-edit','secondary',`data-id="${r.id}"`)}${!issuedDocumentFileLocked(r.id,state.data.invoices)&&canUser(state.user,'documentos','delete',state.data.userPermissions)&&(isManager()||r.uploaded_by===state.session?.user?.id)?btn(documentRemovalPending(r.id)?'Reintentar eliminaciÃ³n':'Eliminar','document-delete','danger',`data-id="${r.id}"`):''}</div>`}
 ];
 const extra=`<div class="field"><label>Estado</label><select id="documentosStatus"><option value="all">Todos</option>${['pendiente','pagada','revisada','preparada_gestor','entregada_gestor','archivada'].map(v=>`<option value="${v}" ${status===v?'selected':''}>${capitalize(v.replaceAll('_',' '))}</option>`).join('')}</select></div><div class="field"><label>Tipo</label><select id="documentosType"><option value="all">Todos</option>${['factura_recibida','factura_emitida','factura_rectificativa','proforma','ticket','contrato','impuesto','informe','otro','control_interno'].map(v=>`<option value="${v}" ${type===v?'selected':''}>${capitalize(v.replaceAll('_',' '))}</option>`).join('')}</select></div>`;
 return `<div class="page documents-page">
  <div class="kpis">${kpi('Documentos filtrados',String(rows.length))}${kpi('TamaÃ±o de los documentos filtrados',(rows.reduce((total,doc)=>total+Number(doc.size_bytes||0),0)/1024/1024).toFixed(1).replace('.',',')+' MB','TamaÃ±o de los archivos seleccionados')}${kpi('Pendientes',String(rows.filter(x=>x.status==='pendiente').length))}</div>
  <section class="card table-card">
   <div class="section-head card-pad"><div><h2>Archivo documental</h2><p>Busca por fecha, tienda, proveedor o nÃºmero de factura. Abre cada documento para revisar su clasificaciÃ³n y sus datos.</p></div><div class="inline-actions">${btn('+ Subir documento','document-new','primary')}</div></div>
   <div class="document-filters">${dateFilters({...f,stores:state.data.stores},'documentos',extra)}</div><div class="document-batch-toolbar"><span class="small muted">${rows.length} documentos encontrados</span><div class="inline-actions">${btn('Descargar ZIP filtrado','documents-zip','secondary')}${btn('Importar lote ZIP','document-bulk-select','secondary')}<input id="documentBulkZip" type="file" accept=".zip,application/zip" hidden></div></div>
   ${pager}${table(headers,visible,{emptyTitle:'No hay documentos',emptyText:'No existen documentos para los filtros seleccionados.'})}
  </section>
 </div>`;
}

export function documentRecordHtml(row=null){
 if(row&&documentRemovalPending(row.id))return `<div class="page record-page"><div class="record-toolbar"><div><button class="btn link tc-back-btn" data-action="document-back">â† Volver a documentos</button><div class="eyebrow">Documentos Â· Ficha</div><h2>${esc(row.original_name||'Documento')}</h2></div><span class="badge warn">EliminaciÃ³n pendiente</span></div><section class="card card-pad"><h3>Completar la eliminaciÃ³n</h3><p>La eliminaciÃ³n quedÃ³ pendiente. El servidor volverÃ¡ a intentarla sin depender de este ordenador. Puedes reintentar ahora; la ficha se conserva hasta terminar y el archivo no se puede asociar a otro registro.</p><dl><dt>Proveedor / cliente</dt><dd>${esc(row.supplier_or_customer||'â€”')}</dd><dt>NÃºmero</dt><dd>${esc(row.invoice_number||'â€”')}</dd><dt>Fecha</dt><dd>${fmtDate(row.document_date||row.created_at)}</dd><dt>TamaÃ±o</dt><dd>${(Number(row.size_bytes||0)/1024/1024).toFixed(2).replace('.',',')} MB</dd><dt>Notas</dt><dd>${esc(row.notes||'â€”')}</dd></dl><div class="inline-actions">${canUser(state.user,'documentos','delete',state.data.userPermissions)&&(isManager()||row.uploaded_by===state.session?.user?.id)?btn('Reintentar eliminaciÃ³n','document-delete','danger',`data-id="${row.id}"`):''}</div></section></div>`;
 const fileLocked=issuedDocumentFileLocked(row?.id,state.data.invoices);
 const canEdit=!row?canUser(state.user,'documentos','create',state.data.userPermissions):((isManager()||(row.uploaded_by&&row.uploaded_by===state.session?.user?.id))&&canUser(state.user,'documentos','edit',state.data.userPermissions));
 if(row&&!canEdit)return `<div class="page record-page"><div class="record-toolbar"><div>${btn('â† Volver a documentos','document-back','link tc-back-btn')}<div class="eyebrow">Documentos Â· Consulta</div><h2>${esc(row.original_name||'Documento')}</h2></div></div><section class="card card-pad"><p class="note">Puedes consultar y descargar este archivo. La ediciÃ³n corresponde a quien lo subiÃ³ o a gerencia.</p><div class="inline-actions">${btn('Vista previa','document-preview','secondary',`data-id="${row.id}"`)}${btn('Descargar','document-download','secondary',`data-id="${row.id}"`)}</div></section></div>`;
 const storeOptions=[{value:'',label:'Sin tienda'},...editableReferences(state.data.stores,row?.store_id).map(s=>({value:s.id,label:s.name}))];
 return `<div class="page record-page">
  <div class="record-toolbar"><div><button class="btn link tc-back-btn" data-action="document-back">â† Volver a documentos</button><div class="eyebrow">Documentos Â· ${row?'Ficha':'Nuevo'}</div><h2>${row?esc(row.original_name||'Documento'):'Subir documento'}</h2></div><div>${row?(acceptedClosing(row)?acceptedBadge:stateBadge(row.status)):'<span class="badge info">Nuevo</span>'}</div></div>
  <div class="record-layout">
   <div class="record-main stack">
    <section class="card card-pad"><div class="section-head"><div><h3>Archivo</h3><p>MÃ¡ximo 20 MB. PDF, imagen, Excel, CSV, TXT o MD.</p></div></div>
     ${row?`<div class="attachment-box" style="margin-top:14px"><div><b>${esc(row.original_name)}</b><div class="small muted">${(Number(row.size_bytes||0)/1024/1024).toFixed(2).replace('.',',')} MB Â· ${esc(row.mime_type||'')}</div></div><div class="inline-actions">${btn('Vista previa','document-preview','secondary',`data-id="${row.id}"`)}${btn('Descargar','document-download','secondary',`data-id="${row.id}"`)}</div></div>`:''}
     ${fileLocked?'<p class="note">Original de factura emitida: puedes descargarlo y editar su clasificaciÃ³n, pero no sustituir el archivo.</p>':''}
     <div class="document-file-selection"><label class="file-picker">${row?'Sustituir archivo':'Seleccionar archivo'}<input id="docFile" type="file" aria-describedby="docSelectedFile" ${fileLocked?'disabled':''} accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls,.docx,.csv,.txt,.md"></label><span id="docSelectedFile" role="status" aria-live="polite">${row?'No se ha elegido un archivo de sustituciÃ³n.':'NingÃºn archivo seleccionado.'}</span><button class="btn secondary" data-action="document-file-clear" disabled>Quitar selecciÃ³n</button></div><p id="docUploadStatus" class="small muted" role="status" aria-live="polite">El archivo se sube al pulsar Â«${row?'Guardar cambios':'Subir y guardar'}Â».</p>
    </section>
    <section class="card card-pad"><div class="section-head"><div><h3>ClasificaciÃ³n</h3></div></div><div class="form-grid" style="margin-top:14px">
      ${selectField('Tienda','docStore',storeOptions,row?.store_id||'')}
      ${formField('Fecha','docDate',row?.document_date||isoToday(),'date')}
      ${selectField('Tipo','docType',[{value:'factura_recibida',label:'Factura recibida'},{value:'factura_emitida',label:'Factura emitida'},{value:'factura_rectificativa',label:'Factura rectificativa'},{value:'proforma',label:'Proforma'},{value:'ticket',label:'Ticket'},{value:'contrato',label:'Contrato'},{value:'impuesto',label:'Impuesto'},{value:'informe',label:'Informe'},{value:'otro',label:'Otro'},{value:'control_interno',label:'Control interno'}],row?.category_code==='control_interno'?'control_interno':row?.doc_type||'factura_recibida')}
      ${selectField('Estado','docStatus',[{value:'pendiente',label:'Pendiente'},{value:'pagada',label:'Pagada'},{value:'revisada',label:'Revisada'},{value:'preparada_gestor',label:'Preparada para gestorÃ­a'},{value:'entregada_gestor',label:'Entregada a gestorÃ­a'},{value:'archivada',label:'Archivada'}],row?.status||'pendiente')}
      ${formField('Proveedor / cliente','docParty',row?.supplier_or_customer||'')}
      ${formField('NIF/CIF','docTax',row?.tax_id||'')}
      ${formField('NÂº documento','docNumber',row?.invoice_number||'')}
      ${formField('CÃ³digo / categorÃ­a','docCategory',row?.category_code||'')}
      <label class="wide">Notas<textarea id="docNotes" rows="4">${esc(row?.notes||'')}</textarea></label>
     </div></section>
   </div>
   <aside class="record-side"><section class="card card-pad sticky-summary"><h3>Acciones</h3><div class="stack">${row&&!fileLocked&&canUser(state.user,'documentos','delete',state.data.userPermissions)&&(isManager()||row.uploaded_by===state.session?.user?.id)?btn('Eliminar documento','document-delete','danger',`data-id="${row.id}"`):''}${btn(row?'Guardar cambios':'Subir y guardar','document-save','primary',row?`data-id="${row.id}"`:'')}${btn('Cancelar','document-back','secondary')}</div></section></aside>
  </div>
 </div>`;
}

function incomeBreakdownHtml(closings,additional){
 const b=incomeBreakdown(closings,additional);
 if(!closings.length&&!additional)return '';
 const row=(label,value,help)=>`<div class="summary-row"><span class="field-caption">${label}${fieldHelp(label,help)}</span><strong>${money(value)}</strong></div>`;
 return `<section class="card card-pad"><div class="income-breakdown-heading"><h2>De dÃ³nde salen los ingresos</h2>${fieldHelp('De dÃ³nde salen los ingresos','Este desglose explica los ingresos ya registrados; no aÃ±ade ventas. Las retiradas de caja son movimientos de dinero y solo se muestran para comprobar el efectivo. No se suman otra vez a las ventas.')}</div>
 ${row('Cobros con tarjeta de los cierres',b.card,'Ventas cobradas con tarjeta el dÃ­a de la venta. El ingreso del banco puede llegar al dÃ­a siguiente; no es una segunda venta.')}
 ${row('Efectivo retirado de las cajas',b.withdrawals,'Dinero sacado de las cajas durante el periodo. No equivale por sÃ­ solo a las ventas en efectivo: tambiÃ©n hay que considerar lo que quedÃ³ en las cajas y lo que habÃ­a al abrir.')}
 ${row('VariaciÃ³n del dinero que queda en caja',b.cashChange,'Es la suma del dinero que quedÃ³ al cerrar menos el dinero que habÃ­a al abrir cada cierre del periodo. Ejemplo: abrir con 100 â‚¬ y dejar 120 â‚¬ supone +20 â‚¬. Ese efectivo vendido sigue dentro de la caja. Si se dejan 90 â‚¬, la variaciÃ³n es âˆ’10 â‚¬. No es un gasto adicional. El cierre puede agrupar las cajas del establecimiento; el detalle de cada caja se consulta en Cajas.')}
 ${b.cashMovements?row('Pagos y otras entradas o salidas de efectivo',b.cashMovements,'Suma pagos realizados desde caja y otras salidas, y resta aportaciones de dinero ajenas a ventas. Se utiliza para reconstruir los cobros en efectivo, sin convertir una aportaciÃ³n del titular en una venta.'):''}
 ${b.other?row('Otros cobros de los cierres',b.other,'Cobros por Bizum, internet y otros medios registrados en los cierres. No incluye la tarjeta ni el efectivo mostrado en las otras filas.'):''}
 ${b.difference?row('Diferencias de cierre por comprobar',b.difference,'Parte de las ventas registradas que no queda explicada por los cobros y movimientos anteriores. Una diferencia debe revisarse en el cierre; no se corrige automÃ¡ticamente.'):''}
 ${row('Otros ingresos registrados Â· fuera de los cierres',b.additional,'Facturas adicionales marcadas para sumar ingresos, ingresos manuales y referencias histÃ³ricas mensuales. Las facturas que ya estÃ¡n incluidas en un cierre no se suman de nuevo.')}
 ${row('Total de ingresos del periodo',b.total,'Total de las ventas e ingresos incluidos en este periodo. Debe coincidir con el indicador de ingresos. Consulta Fiscalidad para distinguir ingresos, beneficio e impuestos estimados.')}
 <p class="small muted">La tarjeta corresponde al dÃ­a de la venta. En el Excel histÃ³rico se anotaba al dÃ­a siguiente, cuando entraba al banco. Pulsa las Â«iÂ» para entender cada cifra.</p></section>`;
}

export function fiscalidad(){
 const f=getFilters('fiscalidad'),to=f.to||isoToday(),year=Number(String(to).slice(0,4)),quarter=Math.max(1,Math.min(4,Math.ceil(Number(String(to).slice(5,7))/3)));
 const qFrom=`${year}-${String((quarter-1)*3+1).padStart(2,'0')}-01`,qTo=`${year}-${String(quarter*3).padStart(2,'0')}-${String(new Date(year,quarter*3,0).getDate()).padStart(2,'0')}`,yFrom=`${year}-01-01`;
 const calculationTo=to<qTo?to:qTo;
 const storeOk=x=>f.store==='all'||x.store_id===f.store;
 const periodClose=state.data.closings.filter(x=>inRange(x.business_date,f.from,f.to)&&storeOk(x)&&x.include_in_income!==false);
 const ytdClose=state.data.closings.filter(x=>inRange(x.business_date,yFrom,calculationTo)&&storeOk(x)&&x.include_in_income!==false);
 const periodInv=state.data.invoices.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&x.include_in_income===true&&inRange(x.issue_date,f.from,f.to)&&storeOk(x));
 const ytdInv=state.data.invoices.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&x.include_in_income===true&&inRange(x.issue_date,yFrom,calculationTo)&&storeOk(x));
 const periodAdj=state.data.fiscalAdjustments.filter(x=>x.kind==='ingreso_extra'&&inRange(x.adjustment_date,f.from,f.to)&&storeOk(x));
 const ytdAdj=state.data.fiscalAdjustments.filter(x=>x.kind==='ingreso_extra'&&inRange(x.adjustment_date,yFrom,calculationTo)&&storeOk(x));
 const periodManual=state.data.incomeAdjustments.filter(x=>inRange(x.income_date,f.from,f.to)&&storeOk(x));
 const ytdManual=state.data.incomeAdjustments.filter(x=>inRange(x.income_date,yFrom,calculationTo)&&storeOk(x));
 const sumIncome=(cs,is,as)=>sum(cs,closingIncomeAmount)+sum(is,x=>x.total_amount)+sum(as,x=>x.amount);
 const periodIncome=sumIncome(periodClose,periodInv,periodAdj)+sum(periodManual,x=>x.amount),ytdIncome=sumIncome(ytdClose,ytdInv,ytdAdj)+sum(ytdManual,x=>x.amount);
 const periodExpenses=state.data.expenses.filter(x=>isReviewedFiscalExpense(x)&&inRange(x.expense_date,f.from,f.to)&&storeOk(x)),ytdExpenses=state.data.expenses.filter(x=>isReviewedFiscalExpense(x)&&inRange(x.expense_date,yFrom,calculationTo)&&storeOk(x));
 const internalPeriod=state.data.expenses.filter(x=>x.management_only&&inRange(x.expense_date,f.from,f.to)&&storeOk(x));
 const pendingFiscal=state.data.expenses.filter(x=>!x.management_only&&x.fiscal_reviewed===false&&inRange(x.expense_date,yFrom,calculationTo)&&storeOk(x));
 const periodDed=deductibleExpenseTotal(periodExpenses,state.data.expenseLines),ytdDedBase=deductibleExpenseTotal(ytdExpenses,state.data.expenseLines);
 const fiscalYtd=state.data.fiscalAdjustments.filter(x=>inRange(x.adjustment_date,yFrom,calculationTo)&&storeOk(x)),fiscalPeriod=state.data.fiscalAdjustments.filter(x=>inRange(x.adjustment_date,f.from,f.to)&&storeOk(x));
 const extraIncomeYtd=sum(fiscalYtd.filter(x=>x.kind==='ingreso_extra'),x=>x.amount),extraDedYtd=sum(fiscalYtd.filter(x=>['gasto_deducible_extra','amortizacion'].includes(x.kind)),x=>x.amount),reductionsYtd=sum(fiscalYtd.filter(x=>x.kind==='reduccion'),x=>x.amount),withheldYtd=sum(fiscalYtd.filter(x=>x.kind==='retencion_soportada'),x=>x.amount);
 const dPct=Number(state.data.settings?.difficult_expense_pct??5),dCap=Number(state.data.settings?.difficult_expense_annual_cap??2000),rate=Number(state.data.settings?.irpf_prepayment_rate??20);
 const prior130=estimatePriorModel130(state.data,year,quarter,f.store),previous130=prior130.total;
 const model130=computeModel130Accumulated({income:ytdIncome,deductible:ytdDedBase,extraDeductible:extraDedYtd,reductions:reductionsYtd,previousPayments:previous130,withholdings:withheldYtd,rate,difficultRate:dPct,difficultAnnualCap:dCap,difficultEnabled:state.data.settings?.difficult_expense_enabled!==false});
 const {difficult,base,gross:gross130,due:calc130}=model130;
 const current130=state.data.taxPayments.find(x=>x.tax_type==='130'&&Number(x.fiscal_year)===year&&Number(x.quarter)===quarter);
 const qExpenses=state.data.expenses.filter(x=>isReviewedFiscalExpense(x)&&inRange(x.expense_date,qFrom,calculationTo)&&storeOk(x)),qIds=new Set(qExpenses.map(x=>x.id)),qLines=state.data.expenseLines.filter(x=>qIds.has(x.expense_id));
 const calc111=sum(qLines.filter(x=>x.withholding_model==='111'),x=>x.withholding_amount),calc115=sum(qLines.filter(x=>x.withholding_model==='115'),x=>x.withholding_amount);
 const pay111=state.data.taxPayments.find(x=>x.tax_type==='111'&&Number(x.fiscal_year)===year&&Number(x.quarter)===quarter),pay115=state.data.taxPayments.find(x=>x.tax_type==='115'&&Number(x.fiscal_year)===year&&Number(x.quarter)===quarter);
 const internal=sum(internalPeriod,expenseCostAmount);
 const taxInformation=sum(informationalTaxPayments(state.data.taxPayments,f),x=>x.amount);
 const quarterButtons=[1,2,3,4].map(q=>btn(`${q}T`,'fiscal-quarter',q===quarter?'primary':'secondary',`data-year="${year}" data-quarter="${q}"`)).join('');
 const presented=quarterPresented(state.data.settings,year,quarter);
 const estimates={'130':calc130,'111':calc111,'115':calc115};
 const forecastRows=[['130','Tu anticipo de IRPF',calc130],['111','Retenciones de nÃ³minas y profesionales',calc111],['115','Retenciones por alquiler',calc115]].map(([model,label,amount])=>{
  const paid=sum(state.data.taxPayments.filter(x=>x.tax_type===model&&Number(x.fiscal_year)===year&&Number(x.quarter)===quarter&&['pagado','compensado'].includes(x.status)),x=>x.amount);
  return {model,label,amount,paid,reserve:Math.max(0,amount-paid)};
 });
 const reserve=sum(forecastRows,x=>x.reserve);
 const forecastCards=forecastRows.map(x=>`<article class="fiscal-declaration"><h3>${esc(x.label)} Â· ${x.model}</h3><div class="declaration-amount"><span>Acumulado segÃºn tus registros</span><strong>${money(x.amount)}</strong></div><p class="small muted">Pagado o compensado este trimestre: ${money(x.paid)}</p><div class="summary-row"><span>Por reservar</span><strong>${money(x.reserve)}</strong></div></article>`).join('');
 const paymentRows=[['130',current130],['111',pay111],['115',pay115]].map(([model,pay])=>{
  const paid=pay?.status==='pagado',amount=pay?Number(pay.amount||0):null;
  const difference=amount==null?null:Math.round((estimates[model]-amount)*100)/100;
  return `<article class="fiscal-declaration"><h3>${({'130':'Anticipo de tu IRPF Â· Modelo 130','111':'Retenciones de nÃ³minas y profesionales Â· Modelo 111','115':'Retenciones por alquiler Â· Modelo 115'})[model]}</h3><p>${presented?'<span class="badge good">Presentado y aceptado</span>':'<span class="badge info">Trimestre en preparaciÃ³n</span>'}</p><div class="declaration-amount"><span>Referencia comunicada por gestorÃ­a</span><strong>${amount==null?'Importe pendiente de anotar':money(amount)}</strong></div>${difference==null?'':`<p class="small">${Math.abs(difference)<.01?'Coincide con el cÃ¡lculo de la herramienta':`La herramienta calcula ${money(Math.abs(difference))} ${difference>0?'mÃ¡s':'menos'} Â· pendiente de contraste`}</p>`}${pay?`<p class="small muted">${paid?'Pago anotado'+(pay.payment_date?' Â· '+fmtDate(pay.payment_date):''):'Sin pago anotado'}</p>`:''}<div class="form-actions">${btn(pay?'Ver o corregir importe':'Anotar importe de gestorÃ­a','tax-payment-edit','secondary',`data-model="${model}" data-year="${year}" data-quarter="${quarter}" ${pay?`data-id="${pay.id}"`:''}`)}</div></article>`;
 }).join('');
 return `<div class="page fiscal-page">${presented?'<p class="note good"><b>Trimestre presentado y aceptado.</b> Confirmado por el titular. La previsiÃ³n permite contrastar el cÃ¡lculo. El importe declarado y su pago se consultan en el apartado de gestorÃ­a.</p>':''}${state.data.settings?.closed_through?`<details class="note"><summary>HistÃ³rico protegido hasta ${fmtDate(state.data.settings.closed_through)} Â· ver notas de contraste</summary><p>${esc(state.data.settings.period_close_notes||'')}</p></details>`:''}
  ${state.data.expenses.some(x=>isUnreconciledPayment(x)&&!acceptedExpense(x)&&inRange(x.expense_date,f.from,f.to)&&storeOk(x))?'<p class="note warn">Carga con pagos pendientes de soporte o conciliaciÃ³n. Los impuestos y el resultado siguen siendo provisionales.</p>':''}
  <section class="card">${dateFilters({...f,stores:state.data.stores},'fiscal',`<div class="field"><label>Acceso rÃ¡pido</label><div class="inline-actions">${quarterButtons}</div></div>`)}</section>
  ${pendingFiscal.length?`<p class="note warn fiscal-pending-review" role="status"><b>${pendingFiscal.length} gasto${pendingFiscal.length===1?' fiscal sin revisar':'s fiscales sin revisar'}</b> Â· No incluido${pendingFiscal.length===1?'':'s'} en esta previsiÃ³n. Abre cada gasto, comprueba la factura y marca Â«He cotejado el documento, sus conceptos e impuestosÂ» para incluirlo. El aviso abarca desde enero hasta la fecha de cÃ¡lculo.</p>`:''}
  <div class="kpis">${kpi('Ingresos del periodo',money(periodIncome))}${kpi('Gastos que reducen el IRPF',money(periodDed),'Importe fiscal; puede diferir del total de la factura')}${kpi('Beneficio para calcular el IRPF',money(periodIncome-periodDed),'Ingresos menos gastos deducibles; antes de deducciones y anticipos del modelo 130')}${kpi('Gastos internos Â· solo informaciÃ³n',money(internal+taxInformation),'Incluye impuestos pagados; no se resta del beneficio fiscal ni reduce el IRPF')}</div>
  ${fieldHelp('De dÃ³nde salen los ingresos','El total reÃºne ingresos de cajas, facturas y ajustes del periodo. Consulta el detalle por origen en Informes.')}
  <div class="split">
   <section class="card card-pad fiscal-forecast"><div class="section-head"><div><h2>PrevisiÃ³n de impuestos Â· ${quarter}T ${year}</h2><p>Se actualiza con tus cierres, facturas y gastos. No utiliza las cifras de gestorÃ­a para calcular este trimestre ni supone ventas o gastos que todavÃ­a no has registrado.</p></div></div><div class="fiscal-declaration-grid">${forecastCards}</div><div class="summary-row"><b>Total que conviene reservar para este trimestre</b><strong>${money(reserve)}</strong></div><p class="small muted">El 130 acumula desde enero; el 111 y el 115 suman las retenciones de este trimestre. Los gastos internos no reducen estos impuestos.</p>${prior130.estimated>0?`<p class="note">Para planificar se han usado ${money(prior130.estimated)} de anticipos anteriores calculados por la herramienta, todavÃ­a sin pago anotado. Al registrar sus liquidaciones reales se actualizarÃ¡ la previsiÃ³n.</p>`:''}${f.store!=='all'?'<p class="note warn">Has seleccionado una tienda. Para planificar los impuestos del autÃ³nomo, selecciona Â«TodasÂ».</p>':''}</section>
   <section class="card card-pad fiscal-calculation"><div class="section-head"><div><h2>CÃ¡lculo de impuestos con los datos registrados</h2><p>Modelo 130 Â· ${quarter}T ${year}. El IRPF se calcula desde enero hasta ${fmtDate(calculationTo)}, descontando los anticipos anteriores anotados. El resultado es una estimaciÃ³n; el importe presentado por gestorÃ­a aparece en su apartado.</p></div></div>
    <div class="summary-row"><span class="field-caption">Ingresos acumulados${fieldHelp('Ingresos acumulados','Ventas e ingresos registrados desde el 1 de enero hasta la fecha final del cÃ¡lculo, para la tienda seleccionada. Incluye los ajustes y anotaciones de las dos filas siguientes: no los sumes otra vez. No representa solo este trimestre.')}</span><strong>${money(ytdIncome)}</strong></div>
    <div class="summary-row"><span class="field-caption">De esos ingresos: ajustes aÃ±adidos${fieldHelp('De esos ingresos: ajustes aÃ±adidos','Parte del total de ingresos de la fila anterior que procede de ajustes fiscales de ingreso extra. Ya estÃ¡ incluida: no se suma otra vez.')}</span><strong>${money(extraIncomeYtd)}</strong></div>
    <div class="summary-row"><span class="field-caption">De esos ingresos: resÃºmenes y anotaciones manuales${fieldHelp('De esos ingresos: resÃºmenes y anotaciones manuales','Parte del total anterior que procede de ingresos manuales y resÃºmenes histÃ³ricos. Ya estÃ¡ incluida. No son ingresos adicionales que debas volver a sumar.')}</span><strong>${money(sum(ytdManual,x=>x.amount))}</strong></div>
    <div class="summary-row"><span class="field-caption">Gasto deducible acumulado${fieldHelp('Gasto deducible acumulado','Gastos fiscales revisados desde enero, aplicando sus porcentajes deducibles y amortizaciÃ³n cuando corresponda. Puede diferir de lo pagado al proveedor. Excluye control interno y pagos de impuestos.')}</span><strong>âˆ’ ${money(ytdDedBase)}</strong></div>
    <div class="summary-row"><span class="field-caption">Gastos/amortizaciones extra${fieldHelp('Gastos/amortizaciones extra','Ajustes registrados como gasto deducible extra o amortizaciÃ³n desde enero. Se restan ademÃ¡s de los gastos de la fila anterior; no deben duplicar una factura ya contabilizada.')}</span><strong>âˆ’ ${money(extraDedYtd)}</strong></div>
    <div class="summary-row"><span class="field-caption">Reducciones${fieldHelp('Reducciones','Importes anotados expresamente como reducciÃ³n en Ajustes fiscales desde enero. Se descuentan en esta estimaciÃ³n; no son pagos realizados.')}</span><strong>âˆ’ ${money(reductionsYtd)}</strong></div>
    <div class="summary-row"><span class="field-caption">DeducciÃ³n adicional para pequeÃ±os gastos (${dPct} %, tope ${money(dCap)})${fieldHelp('DeducciÃ³n adicional para pequeÃ±os gastos','La herramienta aplica el porcentaje y el lÃ­mite anual de ConfiguraciÃ³n fiscal cuando esta opciÃ³n estÃ¡ activada. Reduce la base de esta estimaciÃ³n; no significa que hayas pagado esa cantidad ni crea un gasto nuevo.')}</span><strong>âˆ’ ${money(difficult)}</strong></div>
    <div class="summary-row"><span class="field-caption">Beneficio acumulado usado para la estimaciÃ³n${fieldHelp('Beneficio acumulado usado para la estimaciÃ³n','Ingresos desde enero menos gastos deducibles, ajustes, reducciones y la deducciÃ³n adicional configurada. Es la base usada para calcular el anticipo; no es el saldo disponible del banco.')}</span><strong>${money(base)}</strong></div>
    <div class="summary-row"><span class="field-caption">IRPF calculado al ${rate.toFixed(1).replace('.',',')} %${fieldHelp('Porcentaje de IRPF aplicado','Resultado de aplicar el porcentaje de ConfiguraciÃ³n fiscal al beneficio acumulado. TodavÃ­a hay que descontar los anticipos anteriores y las retenciones soportadas para obtener el anticipo de este trimestre.')}</span><strong>${money(gross130)}</strong></div>
    <div class="summary-row"><span class="field-caption">Anticipos de IRPF anteriores utilizados${fieldHelp('Anticipos de IRPF anteriores utilizados',`Anticipos del modelo 130 de los trimestres anteriores de este aÃ±o que se descuentan para no pagarlos otra vez. Pagados o compensados anotados: ${money(prior130.recorded)}. Estimados cuando falta ese dato: ${money(prior130.estimated)}. No son gastos deducibles.`)}</span><strong>âˆ’ ${money(previous130)}</strong></div>
    <div class="summary-row"><span class="field-caption">IRPF que ya te han retenido${fieldHelp('IRPF que ya te han retenido','Importes anotados como retenciÃ³n soportada en Ajustes fiscales: dinero que tus clientes han retenido de tus cobros. Se descuenta del anticipo del modelo 130. No son las retenciones de nÃ³minas o alquiler que tÃº ingresas con los modelos 111 y 115.')}</span><strong>âˆ’ ${money(withheldYtd)}</strong></div>
    <div class="summary-row"><span class="field-caption">Anticipo de IRPF estimado Â· Modelo 130${fieldHelp('Anticipo de IRPF estimado Â· Modelo 130','Importe estimado para este trimestre despuÃ©s de descontar anticipos anteriores y retenciones soportadas. Es una previsiÃ³n con lo registrado, no la declaraciÃ³n definitiva de la renta.')}</span><strong>${money(calc130)}</strong></div>
    <div class="summary-row"><span class="field-caption">Retenciones anotadas en nÃ³minas y profesionales Â· 111${fieldHelp('Retenciones anotadas en nÃ³minas y profesionales Â· 111','Suma de retenciones marcadas con modelo 111 en las lÃ­neas de gastos fiscales revisados del trimestre. Es dinero retenido a trabajadores o profesionales para ingresarlo en Hacienda; no se vuelve a restar como gasto.')}</span><strong>${money(calc111)}</strong></div>
    <div class="summary-row"><span class="field-caption">Retenciones de alquiler anotadas Â· Modelo 115${fieldHelp('Retenciones de alquiler anotadas Â· Modelo 115','Suma de retenciones marcadas con modelo 115 en los gastos revisados del trimestre. Consulta en Gastos el local asociado a cada retenciÃ³n. Es retenciÃ³n del alquiler, no su IVA.')}</span><strong>${money(calc115)}</strong></div>
    <p class="note">PrevisiÃ³n segÃºn la actividad registrada: cambiarÃ¡ al aÃ±adir ventas, gastos o pagos. Las cifras comunicadas por gestorÃ­a se comparan aparte en Â«Contraste con gestorÃ­aÂ». La liquidaciÃ³n definitiva tambiÃ©n puede incluir compensaciones y otras casillas personales del modelo 130 que debes revisar al cerrar el trimestre.</p>
    ${f.store!=='all'?'<p class="note warn">Has seleccionado una tienda: esta simulaciÃ³n es parcial. Tu declaraciÃ³n como autÃ³nomo incluye las dos tiendas.</p>':''}
   </section>
   <section class="card card-pad fiscal-declarations"><div class="section-head"><div><h2>Contraste con gestorÃ­a Â· ${quarter}T</h2><p>Referencias para comparar al cerrar el trimestre. No sustituyen el cÃ¡lculo de arriba ni se consideran pagos hasta que los registres como realizados.</p></div></div><div class="fiscal-declaration-grid">${paymentRows}</div><div class="note rental-tax-note">El modelo 115 corresponde a la retenciÃ³n del alquiler, no al IVA. Se aplica a las retenciones identificadas como alquiler en Gastos. El alquiler de AlcalÃ¡ no debe recibir esa retenciÃ³n por defecto. Cada factura conserva sus propios porcentajes y justificante.</div></section>

  </div>
  <section class="card card-pad"><div class="section-head"><div><h2>Ajustes fiscales del periodo</h2><p>Ninguna diferencia se corrige de forma silenciosa.</p></div>${btn('+ Ajuste fiscal','fiscal-adjustment-new','primary')}</div><div class="stack" style="margin-top:12px">${fiscalPeriod.length?fiscalPeriod.map(x=>`<div class="summary-row"><div><b>${esc(x.kind.replaceAll('_',' '))}</b><div class="small muted">${fmtDate(x.adjustment_date)} Â· ${esc(x.description||'')}</div></div><strong>${money(x.amount)}</strong><div class="inline-actions">${btn('Editar','fiscal-adjustment-edit','secondary',`data-id="${x.id}"`)}</div></div>`).join(''):'<div class="empty"><strong>Sin ajustes</strong><span>No hay ajustes fiscales explÃ­citos en este periodo.</span></div>'}</div></section>
  <section class="card card-pad"><div class="section-head"><div><h2>Ingresos manuales</h2><p>Movimientos no incluidos en cierres ni facturas emitidas.</p></div>${btn('+ Registrar ingreso','income-adjustment-new','primary')}</div>
   <div class="stack" style="margin-top:12px">${periodManual.length?periodManual.slice().sort((a,b)=>String(b.income_date).localeCompare(String(a.income_date))).map(x=>`<div class="summary-row"><div><b>${esc(x.concept||'Ingreso manual')}</b><div class="small muted">${fmtDate(x.income_date)} Â· ${esc(state.data.stores.find(s=>s.id===x.store_id)?.name||'General / sin tienda')}</div></div><strong>${money(x.amount)}</strong><div class="inline-actions">${btn('Editar','income-adjustment-edit','secondary',`data-id="${x.id}"`)}${btn('Eliminar','income-adjustment-delete','danger',`data-id="${x.id}"`)}</div></div>`).join(''):'<div class="empty"><strong>Sin ingresos manuales</strong><span>AÃ±Ã¡delos solo si no se contabilizan ya en otro apartado.</span></div>'}</div>
  </section>

 </div>`;
}

export function informes(){
 const f=getFilters('informes'),periods=reportMonths(f),year=Number(String(f.to||isoToday()).slice(0,4)),selected=selectReportData(state.data,f);
 const c=selected.closings.filter(x=>x.include_in_income!==false),g=selected.expenses;
 const extraInv=selected.invoices.filter(x=>x.document_type==='factura'&&x.status==='emitida'&&x.include_in_income===true);
 const incomeAdj=selected.fiscalAdjustments.filter(x=>x.kind==='ingreso_extra'),manualIncome=selected.incomeAdjustments;
 const sales=sum(c,closingIncomeAmount)+sum(extraInv,x=>x.total_amount)+sum(incomeAdj,x=>x.amount)+sum(manualIncome,x=>x.amount);
 const unreviewed=g.filter(x=>!x.management_only&&x.fiscal_reviewed===false).length;
 const accounting=sum(g.filter(x=>!x.management_only),expenseCostAmount),internal=sum(g.filter(x=>x.management_only),expenseCostAmount);
 const taxInformation=sum(informationalTaxPayments(state.data.taxPayments,f),x=>x.amount);
 const saved=state.data.profiles.find(p=>p.id===state.user?.id)?.ui_preferences?.report_blocks;
 const order=normalizeReportOrder(saved),month=Number(String(f.to||isoToday()).slice(5,7)),quarter=Math.ceil(month/3);
 const periodPresets=`<details class="report-period-presets" data-report-period-presets><summary>Elegir mes o trimestre</summary><div class="gestor-period-picker" role="group" aria-label="Elegir periodo para gestorÃ­a">
 <div class="gestor-period-year">${formField('AÃ±o del informe','reportPeriodYear',year,'number','min="2000" max="2199" data-draft-ignore')}</div>
 <div class="gestor-period-option">
 ${selectField('Trimestre','reportPeriodQuarter',[1,2,3,4].map(q=>({value:String(q),label:q+'Âº trimestre'})),String(quarter),'data-draft-ignore')}
 ${btn('Aplicar trimestre','report-period-quarter','secondary')}</div>
 <div class="gestor-period-option">
 ${selectField('Mes','reportPeriodMonth',Array.from({length:12},(_,i)=>({value:String(i+1),label:capitalize(new Date(2026,i,1).toLocaleDateString('es-ES',{month:'long'}))})),String(month),'data-draft-ignore')}
 ${btn('Aplicar mes','report-period-month','secondary')}</div></div></details>`;
 const blocks={
 income:{title:'Desglose de ingresos',html:incomeBreakdownHtml(c,sales-sum(c,closingIncomeAmount))},
 internal:{title:'Control interno',html:taxPaymentInformationHtml(f)},
 monthly:{title:'Diarios mensuales',html:`<section class="card card-pad"><div class="section-head"><div><h2>Diarios mensuales de gastos y ventas</h2><p>Todos los meses del periodo aplicado. Cada archivo incluye solo las fechas, tienda y bÃºsqueda seleccionadas.</p></div></div><div class="monthly-reports">${periods.map(period=>`<section class="monthly-report"><h3>${esc(period.label)}</h3>${reportDiaryStores(state.data.stores,selected.expenses).filter(s=>f.store==='all'||s.id===f.store).map(s=>`<div class="summary-row"><b>${esc(s.name)}</b><div class="inline-actions">${btn('Vista previa','report-store-preview','secondary',`data-store="${s.id??'__common__'}" data-year="${period.year}" data-month="${period.month}"`)}${btn('Descargar Excel','export-store-book','primary',`data-store="${s.id??'__common__'}" data-year="${period.year}" data-month="${period.month}"`)}</div></div>`).join('')}</section>`).join('')}</div></section>`},
 gestor:{title:'GestorÃ­a y auditorÃ­a',html:`<section class="card card-pad"><div class="section-head"><div><h2>GestorÃ­a y auditorÃ­a</h2><p>Elige un mes o trimestre de cualquier aÃ±o. La tabla y el paquete usan las mismas fechas, tienda y bÃºsqueda aplicadas arriba. Solo los gastos fiscales revisados entran en la tabla de gestorÃ­a; el control interno se entrega separado.</p></div></div>
 <p class="note" role="status">Periodo para descargar: <b>${fmtDate(f.from)} â†’ ${fmtDate(f.to)}</b> Â· ${f.store==='all'?'Todas las tiendas':esc(storeName(f.store))}${f.query?' Â· BÃºsqueda: '+esc(f.query):''}</p>
 <div class="report-actions">${btn('Ver tabla de gestorÃ­a','report-gestor-source-preview','secondary')}${btn('Descargar tabla Excel','export-gestor-source','primary')}${btn('Imprimir / guardar PDF','report-gestor-source-print','secondary')}${btn('Descargar paquete del periodo ZIP','export-gestor-period-package','primary')}</div>
 <p class="small muted">El ZIP incluye la tabla de gestorÃ­a, los ingresos, los diarios del periodo y los justificantes vinculados a los gastos y facturas de clientes. Incluye un listado de registros sin adjunto para que puedas completarlos. NÂºfra.rec. y Rt quedan para la gestorÃ­a.</p>
 <details class="report-extra"><summary>Descargas anuales y auditorÃ­a complementaria</summary><div class="report-actions">${btn('Descargar conciliaciÃ³n anual '+year,'export-gestor-book','secondary',`data-year="${year}"`)}${btn('Preparar paquete anual gestor ZIP','export-gestor-package','secondary',`data-year="${year}"`)}</div></details></section>`},
 exports:{title:'Excel de consulta',html:`<section class="card card-pad"><div class="section-head"><div><h2>Excel de consulta${fieldHelp('Excel de consulta','Libros Excel con los registros de las fechas, tienda y bÃºsqueda seleccionadas. Sirven para revisar y analizar datos. No incluyen los PDF originales; para entregar facturas y la tabla a gestorÃ­a usa el paquete ZIP del apartado anterior.')}</h2><p>Descargas para revisar los datos. Usan el periodo y los filtros de arriba; no modifican la contabilidad.</p></div></div><div class="report-export-grid">
 <article><h3>Detalle de cajas</h3><p>Cierres del periodo y desglose por caja: aperturas, cobros, retiradas y efectivo final.</p>${btn('Cierres detallados','export-closings','secondary')}</article>
 <article><h3>Detalle de gastos</h3><p>Gastos, importes y tratamiento fiscal. El control interno y los impuestos pagados se identifican aparte.</p>${btn('Gastos detallados','export-expenses','secondary')}</article>
 <article><h3>Resumen de gestiÃ³n</h3><p>Totales y desglose por tienda. Su resultado de gestiÃ³n sÃ­ descuenta gastos internos; para calcular el IRPF utiliza Fiscalidad.</p>${btn('Resumen del periodo','export-summary','secondary')}</article>
 </div></section>`}
 };
 const visible=order.filter(id=>blocks[id]?.html),content=visible.map((id,index)=>`<div class="report-movable-block" data-report-block="${id}"><div class="report-block-controls"><span>${blocks[id].title}</span><div class="inline-actions">${btn('â†‘ Subir','report-block-up','secondary',`data-block="${id}" aria-label="Subir ${blocks[id].title}" ${index===0?'disabled':''}`)}${btn('â†“ Bajar','report-block-down','secondary',`data-block="${id}" aria-label="Bajar ${blocks[id].title}" ${index===visible.length-1?'disabled':''}`)}</div></div>${blocks[id].html}</div>`).join('');
 return `<div class="page reports-page"><section class="card">${dateFilters({...f,stores:state.data.stores},'informes',periodPresets)}</section>
 ${g.some(x=>isUnreconciledPayment(x)&&!acceptedExpense(x))?'<p class="note warn">Hay pagos del Excel pendientes de vincular o desglosar. Se conservan para consulta, sin volver a restarlos como gasto. El resultado es provisional.</p>':''}
 <div class="kpis">${kpi('Ventas del periodo',money(sales))}${kpi('Gastos registrados',money(accounting))}${kpi('Gastos internos Â· solo informaciÃ³n',money(internal+taxInformation),'Incluye los impuestos pagados, mostrados en el detalle inferior')}${kpi('Resultado antes de pagar impuestos',money(sales-accounting),'No descuenta control interno ni impuestos pagados. Para el IRPF, consulta Fiscalidad')}</div>
 ${unreviewed?`<div class="note">${unreviewed} gastos pendientes de revisiÃ³n estÃ¡n incluidos en el resultado real, pero excluidos de las deducciones del modelo 130 y del libro fiscal de gestorÃ­a hasta cotejar sus facturas.</div>`:''}
 <div class="report-order-hint"><p>Usa â†‘ Subir y â†“ Bajar para ordenar los bloques. Se guarda en tu cuenta para todos tus dispositivos.</p>${btn('Restablecer orden','report-block-reset','secondary')}</div><div class="report-blocks">${content}</div></div>`;
}

export function administracion(){
 if(!canUser(state.user,'administracion','view',state.data.userPermissions))return '<div class="page"><div class="card card-pad"><h2>Sin acceso</h2></div></div>';
 const selectedSection=getView('administracion').section||'usuarios';
 const section=selectedSection==='onedrive'?'storage':selectedSection;
 const tabs=`<div class="tabs module-tabs"><button class="tab ${section==='usuarios'?'active':''}" data-action="admin-section" data-section="usuarios">Usuarios</button><button class="tab ${section==='roles'?'active':''}" data-action="admin-section" data-section="roles">Roles y permisos</button><button class="tab ${section==='negocio'?'active':''}" data-action="admin-section" data-section="negocio">Negocio y cajas</button><button class="tab ${section==='fiscal'?'active':''}" data-action="admin-section" data-section="fiscal">ConfiguraciÃ³n fiscal</button><button class="tab ${section==='storage'?'active':''}" data-action="admin-section" data-section="storage">Almacenamiento</button><button class="tab ${section==='backups'?'active':''}" data-action="admin-section" data-section="backups">Copias</button><button class="tab ${section==='salud'?'active':''}" data-action="admin-section" data-section="salud">Colas y salud</button><button class="tab ${section==='log'?'active':''}" data-action="admin-section" data-section="log">Log</button></div><p class="tab-scroll-hint">MÃ¡s secciones: desliza la barra horizontalmente â†’</p>`;
 return `<div class="page">${tabs}${section==='usuarios'?adminUsersHtml():section==='roles'?adminRolesHtml():section==='negocio'?adminBusinessHtml():section==='fiscal'?adminFiscalHtml():section==='storage'?adminStorageHtml():section==='backups'?adminBackupHtml():section==='salud'?adminSaludHtml():adminLogHtml()}</div>`;
}
function adminUsersHtml(){
 if(!isAdmin())return '<section class="card card-pad"><h2>Usuarios</h2><div class="note">Solo el administrador gestiona usuarios.</div></section>';
 const view=getView('administracion');
 const storeFilter=view.userStoreFilter||'all';
 const knownStores=WEBSITE_CHOICES.length?WEBSITE_CHOICES:[{key:'hortimatic',name:'Hortimatic'},{key:'newoldsmok',name:'NewOldSmok'}];
 const selectedSite=storeFilter==='all'?null:knownStores.find(s=>s.key===storeFilter)||null;
 const storeTabs=`<div class="tabs admin-user-store-tabs" role="tablist" aria-label="Filtrar por tienda">${[['all','Todos'],...knownStores.map(s=>[s.key,s.name])].map(([key,label])=>`<button type="button" class="tab ${storeFilter===key?'active':''}" data-action="admin-user-store-filter" data-store="${esc(key)}" role="tab" aria-selected="${storeFilter===key}">${esc(label)}</button>`).join('')}</div>`;
 const showDeleted=!!view.showDeleted;
 const matchesStore=(r)=>{
  if(!selectedSite)return true;
  const val=String(r.store||'').trim().toLowerCase();
  return val===selectedSite.key.toLowerCase()||val===selectedSite.name.toLowerCase();
 };
 const rows=state.data.team.filter(r=>!r.purged_at&&(showDeleted?!!r.deleted_at:!r.deleted_at)&&matchesStore(r));
 const userAvatar=r=>{const p=(state.data.profiles||[]).find(x=>x.id===r.user_id||String(x.email||'').toLowerCase()===String(r.email||'').toLowerCase());const photoUrl=p?.avatar_url||p?.photo_url||p?.preferences?.account_profile?.photo||'';const ini=String(r.full_name||r.email||'U').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();return photoUrl&&/^(?:https?:|data:image\/)/i.test(photoUrl)?`<img class="tc-user-avatar" src="${esc(photoUrl)}" alt="${esc(r.full_name)}" loading="lazy" onerror="this.outerHTML='<span class=\\'tc-user-avatar\\'>${esc(ini)}</span>'">`:`<span class="tc-user-avatar" aria-hidden="true">${esc(ini)}</span>`;};
 const headers=[{label:'Usuario',html:r=>`<div class="tc-user-cell">${userAvatar(r)}<div><b>${esc(r.full_name)}</b><div class="small muted tc-email-text" title="${r.role==='ia_operativa'?'Cuenta de servicio':esc(r.email)}">${r.role==='ia_operativa'?'Cuenta de servicio':esc(r.email)}</div></div></div>`},{label:'Rol',html:r=>esc(state.data.roles.find(role=>role.code===r.role)?.name||r.role)},{label:'Tienda / centro',html:r=>esc(storeDisplayName(r.store||'General'))},{label:'Puesto',html:r=>esc(r.job_title||'â€”')},{label:'Estado',html:r=>state.data.pendingInvites?.has(String(r.email||'').toLowerCase())?'<span class="badge warn">Invitado, pendiente de aceptar</span>':stateBadge(r.active?'activo':'inactivo')},{label:'Acciones',html:r=>r.deleted_at?`<div class="inline-actions">${btn('Recuperar usuario','user-restore','secondary',`data-email="${esc(r.email)}"`)}${r.auth_cleanup_pending?btn('Completar retirada','user-delete','danger',`data-email="${esc(r.email)}"`):''}</div>`:`<div class="inline-actions">${btn('Editar','user-edit','secondary',`data-email="${esc(r.email)}"`)}${r.role!=='admin'?btn('Permisos','user-permissions','secondary',`data-email="${esc(r.email)}"`):''}${state.data.pendingInvites?.has(String(r.email||'').toLowerCase())?btn('Reenviar invitaciÃ³n','user-resend-invite','secondary',`data-email="${esc(r.email)}"`):''}</div>`}];
 const centralSection=`<section class="card table-card"><div class="section-head card-pad"><div><h2>Usuarios de Totus Central${selectedSite?' Â· '+esc(selectedSite.name):''}</h2><p>Cuentas de acceso a Totus Central y TotusTPV. Los permisos generales se configuran en Roles y permisos y las excepciones en cada usuario.</p></div><div class="inline-actions">${btn(showDeleted?'Ver usuarios':'Usuarios eliminados','user-show-deleted','secondary')}${btn('Configurar roles','admin-section','secondary','data-section="roles"')}${btn('+ Nuevo usuario','user-new','primary')}</div></div>${table(headers,rows,{emptyTitle:selectedSite?'Sin usuarios asignados a '+selectedSite.name:'Sin usuarios'})}</section>`;
 const psState=state.data.prestashopUsers||{};
 const targetStores=selectedSite?[selectedSite]:knownStores;
 const psRows=targetStores.flatMap(site=>{
  const entry=psState[site.key];
  return (entry?.employees||[]).map(emp=>({...emp,_storeKey:site.key,_storeName:site.name}));
 });
 const psErrors=targetStores.map(site=>psState[site.key]?.error?`${site.name}: ${psState[site.key].error}`:'').filter(Boolean);
 const psLoading=targetStores.some(site=>psState[site.key]?.loading);
 const psLoaded=targetStores.some(site=>psState[site.key]?.loaded);
 const psHeaders=[
  {label:'Empleado PrestaShop',html:r=>`<b>${esc((r.firstname+' '+r.lastname).trim()||'Sin nombre')}</b><div class="small muted">${esc(r.email||'â€”')}</div>`},
  {label:'Tienda',html:r=>`<span class="badge info">${esc(r._storeName)}</span>`},
  {label:'Perfil PrestaShop',html:r=>esc(r.profile_name||('Perfil '+(r.id_profile||'1')))},
  {label:'Estado',html:r=>stateBadge(r.active?'activo':'inactivo')},
  {label:'Acciones',html:r=>`<div class="inline-actions">${btn('Editar','ps-user-edit','secondary',`data-store="${esc(r._storeKey)}" data-id="${esc(r.id)}"`)}${btn(r.active?'Desactivar':'Activar','ps-user-toggle','secondary',`data-store="${esc(r._storeKey)}" data-id="${esc(r.id)}" data-active="${r.active?'false':'true'}"`)}</div>`}
 ];
 const psSection=`<section class="card table-card" data-prestashop-users><div class="section-head card-pad"><div><h2>Usuarios de PrestaShop (Empleados de tienda)${selectedSite?' Â· '+esc(selectedSite.name):''}</h2><p>Empleados con acceso al Backoffice de cada tienda PrestaShop. Se gestionan de forma independiente y nunca se mezclan con Totus Central.</p></div><div class="inline-actions">${btn('Actualizar empleados','ps-users-refresh','secondary')}${btn('+ Nuevo empleado PrestaShop','ps-user-new','primary',selectedSite?`data-store="${esc(selectedSite.key)}"`:'')}</div></div>${psLoading?'<div class="card-pad"><p class="note" role="status">Consultando empleados de PrestaShopâ€¦</p></div>':''}${psErrors.length?`<div class="card-pad"><div class="note warn" role="alert">${psErrors.map(esc).join('<br>')}</div></div>`:''}${!psLoading&&!psLoaded&&!psErrors.length?'<div class="card-pad"><p class="note">Pulsa Â«Actualizar empleadosÂ» para cargar los empleados de las tiendas conectadas.</p></div>':''}${table(psHeaders,psRows,{emptyTitle:'Sin empleados de PrestaShop cargados'})}</section>`;
 return `<div class="stack admin-users-page">${storeTabs}${centralSection}${psSection}</div>`;
}
function adminRolesHtml(){
 if(!isAdmin())return '<section class="card card-pad"><h2>Roles y permisos</h2><p>Solo el administrador puede gestionar roles.</p></section>';
 const records=(state.data.roles||[]).slice().sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||a.name.localeCompare(b.name,'es'));
 const cards=records.map(role=>{
  const assigned=state.data.team.filter(t=>t.role===role.code);
  const people=assigned.filter(t=>!t.deleted_at&&!t.purged_at);
  const activePeople=people.filter(t=>t.active!==false);
  const modules=PERMISSION_MODULES.filter(([m])=>rolePermissions(role.code,m).view).length;
  const canDelete=!role.is_system&&assigned.length===0;
  const buttons=[
   role.code!=='admin'?btn('Configurar permisos','role-permissions','primary',`data-role="${esc(role.code)}"`):'<span class="role-fixed-access" title="El administrador dispone de todos los permisos y su acceso es permanente">Acceso completo Â· permanente</span>',
   role.code!=='admin'?btn('Editar nombre','role-rename','secondary',`data-role="${esc(role.code)}"`):'',
   !role.is_system?btn('Eliminar','role-delete',canDelete?'danger':'secondary',`data-role="${esc(role.code)}" ${canDelete?'':'disabled title="Asigna otro rol a sus usuarios antes de eliminar"'}`):''
  ].join('');
  const summary=PERMISSION_MODULES.map(([module,label])=>{
   const p=rolePermissions(role.code,module);
   const actions=PERMISSION_ACTIONS.filter(([a])=>p[a]).map(([,txt])=>txt).join(' Â· ');
   return `<div class="role-scope-row"><span>${esc(label)}</span><span>${esc(actions||'Sin acceso')}</span></div>`;
  }).join('');
  return `<article class="card card-pad role-card"><div class="section-head"><div><h3>${esc(role.name)}</h3><p>${esc(role.description||'Permisos configurables por mÃ³dulo')}</p></div><span class="badge ${role.is_system?'info':'ok'}">${role.is_system?'Rol del sistema':'Personalizado'}</span></div>
    <div class="role-meta"><span><b>${people.length}</b> usuario${people.length===1?'':'s'} Â· ${activePeople.length} activo${activePeople.length===1?'':'s'}${people.length!==activePeople.length?' Â· '+(people.length-activePeople.length)+' inactivos':''}</span><span><b>${modules}</b> de ${PERMISSION_MODULES.length} mÃ³dulos visibles</span></div>
    <details class="role-details"><summary>Ver permisos actuales <span aria-hidden="true">âŒ„</span></summary><div class="role-scope-list">${summary}</div></details>
    <div class="inline-actions role-actions">${buttons}</div></article>`;
 }).join('');
 return `<div class="stack role-page">
 <section class="card card-pad role-guide"><div class="section-head"><div><h2>Roles y permisos</h2><p>Crea puestos con acceso propio. Cada usuario hereda los permisos de su rol; las excepciones se ajustan desde Usuarios â†’ Permisos.</p></div>${btn('+ Crear rol','role-new','primary')}</div>
 <div class="note">El Administrador conserva el control total y no se puede eliminar. Puedes editar el nombre y los permisos de los puestos existentes. Su cÃ³digo se conserva. Los roles del sistema no se eliminan; los personalizados pueden borrarse cuando nadie los utiliza. Los ajustes de seguridad se validan tambiÃ©n en Supabase.</div></section>
 <div class="role-card-grid">${cards}</div></div>`;
}
function adminBusinessHtml(){
 const s=state.data.settings||{}; const locked=isAdmin()?'':'disabled';
 const stores=state.data.stores||[],allDrawers=state.data.drawers||[];
 const activeStores=stores.filter(st=>st.active!==false).length;
 const activeDrawers=allDrawers.filter(d=>d.active!==false).length;
 const linkedWebs=WEBSITE_CHOICES.filter(w=>w.status==='active').length;
 const storeRows=stores.map(st=>{
  const drawers=allDrawers.filter(d=>d.store_id===st.id);
  const activeCount=drawers.filter(d=>d.active!==false).length;
  const webs=WEBSITE_CHOICES.filter(w=>w.business_id===st.id);
  const typeLabel=drawers.length?`Tienda fÃ­sica Â· ${activeCount}/${drawers.length} ${drawers.length===1?'caja activa':'cajas activas'}`:'Solo online Â· Sin cajas fÃ­sicas';
  return `<article class="admin-entity business-store-card"><header class="business-store-header"><div><div class="business-store-title"><h3>${esc(st.name)}</h3><span class="badge ${st.active?'ok':'warn'}">${st.active?'Activo':'Inactivo'}</span>${webs.map(w=>`<span class="badge info">${esc(w.name)}</span>`).join('')}</div><div class="small muted">${esc(st.code||'Sin cÃ³digo')} Â· ${typeLabel}</div></div><div class="inline-actions">${isAdmin()?btn('+ AÃ±adir caja','drawer-new','primary',`data-store="${st.id}"`)+btn('Editar establecimiento','store-edit','secondary',`data-id="${st.id}"`)+btn('Limpiar o eliminar','admin-business-cleanup','secondary',`data-store="${st.id}"`):''}</div></header><div class="entity-children"><h4>Cajas del establecimiento (TotusTPV)</h4>${drawers.map(d=>`<div class="summary-row business-drawer-row"><div class="business-drawer-info"><strong>${esc(d.name)}</strong><span class="small muted">CÃ³digo: ${esc(d.code||'â€”')}</span>${stateBadge(d.active?'activa':'inactiva')}</div><div class="inline-actions">${isAdmin()?btn('Editar caja','drawer-edit','secondary',`data-id="${d.id}" data-store="${st.id}"`)+btn('Limpiar o eliminar caja','admin-business-cleanup','secondary',`data-store="${st.id}" data-drawer="${d.id}"`):''}</div></div>`).join('')||'<p class="small muted">Sin cajas fÃ­sicas. Si este establecimiento solo vende online (PrestaShop), no necesita cajas; si tiene mostrador, aÃ±ade una caja aquÃ­ para operar en TotusTPV.</p>'}</div></article>`;
 }).join('');
 return `<div class="stack business-page">
  <div class="kpis">${kpi('Establecimientos activos',activeStores+' de '+stores.length)}${kpi('Cajas TPV activas',activeDrawers+' de '+allDrawers.length)}${kpi('Tiendas web conectadas',String(linkedWebs))}${kpi('Operativa TPV',activeDrawers?'Listo para caja':'Sin cajas fÃ­sicas')}</div>
  <div class="split business-layout">
   <section class="card card-pad"><div class="section-head"><div><h2>Titular y datos fiscales</h2><p>Identidad que figura en los tickets del TPV, facturas y documentos del negocio.</p></div></div><div class="form-grid" style="margin-top:14px">${formField('Nombre y apellidos del titular','cfgBusiness',s.business_name||'','text',locked)}${formField('NIF','cfgTax',s.tax_id||'','text',locked)}${formField('Domicilio fiscal','cfgAddress',s.business_address||'','text',locked)}${formField('Email','cfgEmail',s.business_email||'','email',locked)}${formField('TelÃ©fono','cfgPhone',s.business_phone||'','text',locked)}</div>${isAdmin()?`<div class="form-actions">${btn('Guardar datos','config-save','primary')}</div>`:''}</section>
   <section class="card card-pad business-stores"><div class="section-head business-stores-head"><div><h2>Establecimientos y cajas TPV</h2><p>Organiza tus tiendas fÃ­sicas y cajas registradoras. Cada caja puede asignarse a operadores desde ConfiguraciÃ³n o TotusTPV.</p></div><div class="inline-actions"><button type="button" class="btn secondary" data-route="totustpv">Abrir TotusTPV</button>${isAdmin()?btn('+ Establecimiento','store-new','primary'):''}</div></div><div class="stack" style="margin-top:14px">${storeRows||'<div class="empty"><strong>Tu primer establecimiento</strong><p>Usa + Establecimiento para empezar. DespuÃ©s aÃ±ade una caja y autoriza los usuarios que van a trabajar con ella.</p></div>'}</div></section>
  </div>
 </div>`;
}
function adminFiscalHtml(){
 const s=state.data.settings||{}; const locked=isAdmin()?'':'disabled';
 const cats=(state.data.categories||[]).slice().sort((a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||String(a.name).localeCompare(String(b.name),'es'));
 const activeCats=cats.filter(c=>c.active!==false).length;
 return `<div class="stack fiscal-admin-page">
  <div class="kpis">${kpi('Periodo protegido',s.closed_through?fmtDate(s.closed_through):'Sin cierre')}${kpi('IVA venta por defecto',(s.default_sales_vat_rate??21)+' %')}${kpi('Pago fraccionado IRPF',(s.irpf_prepayment_rate??20)+' %')}${kpi('CategorÃ­as de gastos',activeCats+' activas de '+cats.length)}</div>
  <div class="split fiscal-admin-grid">
   <section class="card card-pad"><div class="section-head"><div><h2>ParÃ¡metros fiscales por defecto</h2><p>Valores propuestos en Precio, facturas nuevas y previsiÃ³n de Fiscalidad. Guardar aquÃ­ no recalcula documentos anteriores.</p></div></div>
    <h3 class="fiscal-subhead">Impuestos de venta y compra</h3>
    <div class="form-grid">${formField('IVA venta (%)','cfgVat',s.default_sales_vat_rate??21,'number',locked+' step="0.1"')}${formField('Recargo equivalencia compra (%)','cfgPurchaseRe',s.purchase_re_rate??5.2,'number',locked+' step="0.1"')}</div>
    <h3 class="fiscal-subhead">IRPF y difÃ­cil justificaciÃ³n</h3>
    <div class="form-grid">${formField('Pago fraccionado IRPF (%)','cfgIrpf',s.irpf_prepayment_rate??20,'number',locked+' step="0.1"')}${formField('DifÃ­cil justificaciÃ³n (%)','cfgDifficultPct',s.difficult_expense_pct??5,'number',locked+' step="0.1"')}${formField('Tope anual difÃ­cil justificaciÃ³n','cfgDifficultCap',s.difficult_expense_annual_cap??2000,'number',locked+' step="0.01"')}<label class="check-field wide"><input id="cfgDifficultEnabled" type="checkbox" ${s.difficult_expense_enabled===false?'':'checked'} ${locked}> Aplicar difÃ­cil justificaciÃ³n en previsiÃ³n</label><label class="wide">Notas fiscales<textarea id="cfgFiscalNotes" rows="3" ${locked}>${esc(s.fiscal_notes||'')}</textarea></label></div>
    <p class="note">Las cuotas de autÃ³nomos se registran en Gastos con la categorÃ­a Â«Seguridad Social de autÃ³nomosÂ».</p>
    ${isAdmin()?`<div class="form-actions">${btn('Guardar configuraciÃ³n fiscal','config-save','primary')}</div>`:''}
   </section>
   <section class="card card-pad"><div class="section-head"><div><h2>Cierre de periodos</h2><p>Bloquea importes, fechas y clasificaciones histÃ³ricas para evitar cambios accidentales.</p></div><span class="badge ${s.closed_through?'ok':'info'}">${s.closed_through?'Protegido hasta '+fmtDate(s.closed_through):'Abierto'}</span></div>
    <p class="note">${esc(s.period_close_notes||'Sin anotaciones de cierre.')}</p>
    ${isAdmin()?`<div class="form-grid">${formField('Ãšltimo dÃ­a del trimestre','periodCloseDate',s.closed_through||'','date')}<label class="wide">Motivo y pendientes<textarea id="periodCloseReason" rows="3">${esc(s.period_close_notes||'')}</textarea></label></div><div class="form-actions">${btn('Cerrar periodo','admin-period-close','primary')}${s.closed_through?btn('Reabrir periodos','admin-period-reopen','secondary'):''}</div>`:''}
   </section>
  </div>
  <section class="card card-pad"><div class="section-head"><div><h2>CategorÃ­as de gastos</h2><p>CÃ³digos y agrupaciÃ³n AEAT utilizados por Gastos, Fiscalidad y libros Excel.</p></div>${isAdmin()?btn('+ Nueva categorÃ­a','expense-category-new','primary'):''}</div>
   <div class="stack" style="margin-top:12px">${cats.length?cats.map(c=>`<div class="summary-row"><div><b>${esc(c.name)}</b><div class="small muted">${esc(c.code)}${c.aeat_group?' Â· '+esc(c.aeat_group):''}${c.manager_code?' Â· gestor '+esc(c.manager_code):''}</div><div class="small"><span class="brand-swatch" style="background:#${EXPENSE_REPORT_COLORS[categoryReportGroup(c)]}"></span> Excel: ${esc(EXPENSE_REPORT_GROUPS.find(g=>g.value===categoryReportGroup(c))?.label||'Gastos fijos')}${c.report_group?'':' Â· automÃ¡tico'}</div></div><div class="inline-actions">${stateBadge(c.active?'activo':'inactivo')}${isAdmin()?btn('Editar','expense-category-edit','secondary',`data-id="${c.id}"`):''}</div></div>`).join(''):'<div class="empty"><strong>Sin categorÃ­as</strong><span>Crea categorÃ­as antes de registrar gastos.</span></div>'}</div>
  </section>
 </div>`;
}
function adminStorageHtml(){
 const u=state.data.storageUsage||{},keep=backupRetentionCount(state.data.backupConfig?.retention_days);
 const bytes=v=>Number(v||0),mb=v=>(bytes(v)/1048576).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' MB';
 const healthy=u.status==='ok';
 if(!healthy)return `<div class="stack storage-dashboard storage-organized storage-compact">
  <header class="storage-page-heading"><div><h2>Almacenamiento</h2><p id="storageMeasuredAt">${u.status==='pending'?'Consultando la mediciÃ³n de Supabaseâ€¦':u.status==='error'?'No se pudo actualizar la mediciÃ³n de Supabase':'MediciÃ³n de Supabase pendiente'}</p></div><div class="inline-actions">${btn('Actualizar','storage-refresh','primary')}</div></header>
  ${oneDriveCredentialNotice()}
  <section class="card card-pad" role="status">
   <div class="section-head"><div><h3>Almacenamiento Â· Supabase</h3><p>La lectura de almacenamiento no se ha podido verificar. No mostramos 0 MB porque podrÃ­a ser incorrecto.</p></div></div>
   <div class="note ${u.status==='error'?'warn':''}"><b>${u.status==='pending'?'Consultando almacenamiento':u.status==='stale'?'MediciÃ³n desactualizada':'Datos no disponibles'}</b> Â· ${esc(u.message||(u.status==='pending'?'Esperando mediciÃ³n de Supabase.':u.status==='stale'?'Hay cambios pendientes de comprobar.':'Comprueba la conexiÃ³n a Supabase y los permisos de la sesiÃ³n.'))}</div>
  </section>
  <details class="storage-detail-panel" open data-storage-detail="onedrive"><summary>ConexiÃ³n y comprobaciones de OneDrive</summary>${oneDrivePanel()}</details>
 </div>`;
 const total=bytes(u.total_bytes),limit=Math.max(1,bytes(u.limit_bytes)),backups=bytes(u.backup_bytes);
 const dbSize=Number(u.database_bytes),measuredTotal=Number(u.observed_total_bytes);
 const measuredOk=Number.isFinite(dbSize)&&dbSize>=0&&Number.isFinite(measuredTotal)&&measuredTotal>=total+backups+dbSize-1;
 const measuredDenominator=measuredOk?Math.max(1,measuredTotal):1;
 const measurePercent=v=>(100*Math.max(0,bytes(v))/measuredDenominator).toFixed(4);
 const pct=Math.max(0,Math.min(100,total/limit*100));
 const stamp=u.measured_at?new Date(u.measured_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}):'Sin fecha';
 const remaining=Math.max(0,limit-total);
 const fileTotal=Number(u.all_buckets_bytes),fileTotalOk=u.all_buckets_bytes!=null&&Number.isFinite(fileTotal)&&fileTotal>=total+backups;
 const projectRef=String(SUPABASE_URL).match(/^https:\/\/([a-z0-9]+)\.supabase\.co(?:\/|$)/)?.[1];
 const providerUrl=projectRef?'https://supabase.com/dashboard/project/'+projectRef:'https://supabase.com/dashboard/organizations';
 const reference=state.data.settings?.storage_provider_reference||{};
 const verifiedReference=['Free','Pro','Team','Enterprise'].includes(reference.plan)&&reference.checked_at&&Number(reference.database_limit_bytes)>0&&Number(reference.files_limit_bytes)>0;
 const referenceDate=verifiedReference?new Date(reference.checked_at).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'}):'';
 const databaseRemaining=verifiedReference&&Number.isFinite(dbSize)?Math.max(0,Number(reference.database_limit_bytes)-dbSize):null;
 const capacityBar=(id,label,used,capacity,location,shared=false)=>{
  const other=shared?Math.max(0,fileTotal-used):0,available=Math.max(0,capacity-used-other);
  const width=n=>Math.min(100,Math.max(0,n/capacity*100)).toFixed(4);
  return `<article class="card card-pad storage-space-card"><h3>${label}</h3><p class="small">${location}</p><div class="storage-usage-header"><strong>${mb(used)} usados</strong><span>${mb(available)} ${shared?'de margen en este proyecto':'libres aprox.'}</span></div><div id="${id}" class="storage-space-bar" role="img" aria-label="${esc(label)}: ${mb(used)} usados; ${mb(other)} de otros archivos; ${mb(available)} de margen"><span class="storage-space-used" style="width:${width(used)}%"></span><span class="storage-space-other" style="width:${width(other)}%"></span></div><div class="storage-usage-footer"><span>${(used/capacity*100).toLocaleString('es-ES',{maximumFractionDigits:2})} % ${shared?'del espacio compartido':'ocupado'}</span><span>${mb(capacity)} ${shared?'compartidos':'de capacidad'}</span></div>${shared?`<p class="small muted">Azul: estos archivos. Gris: otros archivos de Totus (${mb(other)}). El espacio sin rellenar es comÃºn, no una reserva exclusiva para ${label.toLowerCase()}.</p>`:''}</article>`;
 };
 const spaceBars=verifiedReference&&fileTotalOk?`<section class="storage-space-section"><h2>Espacio usado y disponible</h2><p>Estas barras miden solo Supabase. Los documentos verificados se abren desde OneDrive. En Supabase, documentos pendientes, logos y copias comparten ${esc((Number(reference.files_limit_bytes)/1073741824).toLocaleString('es-ES'))} GB incluidos; la base de datos tiene su propia capacidad.</p><div class="storage-information-grid">${capacityBar('storageFilesCapacityBar','Todos los archivos',fileTotal,Number(reference.files_limit_bytes),'Supabase Storage Â· documentos + logos + copias')}${capacityBar('storageDatabaseCapacityBar','Base de datos',dbSize,Number(reference.database_limit_bytes),'Supabase Database Â· contabilidad, cajas, usuarios y permisos')}${capacityBar('storageDocumentsCapacityBar','Facturas y documentos',bytes(u.documents_bytes),Number(reference.files_limit_bytes),'Supabase Storage Â· business-documents',true)}${capacityBar('storageAssetsCapacityBar','Logos y recursos',bytes(u.assets_bytes),Number(reference.files_limit_bytes),'Supabase Storage Â· business-assets',true)}${capacityBar('storageBackupsCapacityBar','Copias de seguridad',backups,Number(reference.files_limit_bytes),'Supabase Storage Â· business-backups Â· '+Number(u.backup_count||0)+' archivos y partes',true)}</div><p class="note">Las copias completas verificadas estÃ¡n en OneDrive cuando asÃ­ lo indica Copias. En Supabase quedan sus Ã­ndices pequeÃ±os y el archivo privado de revisiÃ³n y recuperaciÃ³n. El margen de archivos mostrado descuenta todos los archivos de este proyecto. Otros proyectos de la organizaciÃ³n tambiÃ©n pueden consumir esa misma capacidad incluida: el libre global se confirma en Supabase â†’ Usage. Las copias locales descargadas no ocupan este espacio.</p></section>`:'';

 const planning=planStorage({usage:u,reference,keep,activeOriginalBytes:sum(state.data.documents,d=>Number(d.size_bytes||0))+Number(u.assets_bytes||0),runs:state.data.backupRuns||[],protectedPaths:(state.data.recoveryJobs||[]).flatMap(j=>[j.checkpoint_path,j.source_path])});
 const spacePlanning=planStorage({usage:u,reference,keep,activeOriginalBytes:sum(state.data.documents,d=>Number(d.size_bytes||0))+Number(u.assets_bytes||0),runs:state.data.backupRuns||[],protectedPaths:(state.data.recoveryJobs||[]).flatMap(j=>[j.checkpoint_path,j.source_path]),archiveLimit:Infinity});
 const duration=days=>{if(days==null)return 'MÃ¡s de 10 aÃ±os en esta simulaciÃ³n';if(days<30)return 'Unos '+days+' dÃ­as';if(days<365)return 'Unos '+(days/30.4375).toLocaleString('es-ES',{maximumFractionDigits:1})+' meses';const months=Math.floor(days/30.4375),years=Math.floor(months/12),rest=months%12;return 'Unos '+years+' '+(years===1?'aÃ±o':'aÃ±os')+(rest?' y '+rest+' '+(rest===1?'mes':'meses'):'');};
 const forecastHtml=`<section class="card card-pad storage-planning" aria-labelledby="storagePlanningTitle"><h2 id="storagePlanningTitle">CuÃ¡nto puede durar el espacio</h2>
 <p>EstimaciÃ³n al ritmo de vuestros 9 meses de datos.</p>
 <div class="kpis">
 ${kpi('Archivos de Supabase Â· duraciÃ³n',spacePlanning.available?duration(spacePlanning.days):'Sin estimaciÃ³n','SimulaciÃ³n conservadora sin trasladar nuevos archivos a OneDrive')}
 ${kpi('CÃ³digo publicado','Separado de los datos','El cÃ³digo fuente y la web no consumen espacio de facturas ni base de datos')}
 </div>
 <p id="storageForecastResult" class="note ${spacePlanning.available&&spacePlanning.days!=null&&spacePlanning.days<365?'warn':''}">${!spacePlanning.available?'Faltan datos para estimar la duraciÃ³n.':spacePlanning.days!=null&&spacePlanning.days<365?'Con las copias actuales, el espacio no alcanza para un aÃ±o.':'PrevisiÃ³n de archivos. El crecimiento de la base de datos se consulta por separado.'}</p>
 ${planning.available&&planning.reason==='archive'&&!(state.data.backupRuns||[]).some(r=>r.status==='success'&&r.archive_manifest?.bundle_version===4)?'<p class="note warn">Copias de seguridad: hay que ampliar su lÃ­mite tÃ©cnico antes de '+duration(planning.days).toLowerCase()+'.</p>':''}
 <div class="storage-forecast-method"><p>Base de datos: se consulta por separado en Supabase. CÃ³digo web: desplegado en Totus Central Final de forma independiente a vuestra contabilidad.</p>
 <p>${planning.available?mb(planning.monthlyOriginalBytes)+'/mes de documentos y logos. Una copia completa ocupa aproximadamente '+mb(planning.currentCopyBytes)+'.':'Falta la referencia de crecimiento.'} Las ${keep} copias configuradas se guardan en OneDrive cuando estÃ¡ conectado. Se reserva espacio para terminar la nueva antes de borrar la mÃ¡s vieja. Es una simulaciÃ³n; otros proyectos pueden consumir el espacio compartido.</p>
 <h3>QuÃ© puedes descargar y eliminar para liberar espacio</h3>
 <p>Copias antiguas: <b>${planning.available?planning.downloadableOlderCount+' copias Â· '+mb(planning.downloadableOlderBytes):'Consultar en Copias'}</b>. Descargar no libera espacio: despuÃ©s tendrÃ­as que eliminar las que decidas retirar. Las copias diarias volverÃ¡n a generarse hasta ${keep}.</p>
 <p>Conserva los originales de las facturas en OneDrive. Solo se retiran de Supabase sus duplicados comprobados y protegidos por una copia completa. La limpieza no borra vuestra contabilidad.</p>
 </div>
 <div class="inline-actions">${btn('Ver copias: descargar o eliminar','admin-section','primary','data-section="backups"')}<button class="btn secondary" data-route="documentos">Abrir documentos</button></div>
 </section>`;
 const caution=total/limit>=.9?'Almacenamiento interno cercano al lÃ­mite.':total/limit>=.75?'El espacio disponible estÃ¡ disminuyendo.':'Esta cifra se calcula con el lÃ­mite interno configurado en Totus.';
 const technicalHtml=`<div class="stack storage-dashboard">
  <section class="card card-pad">
   <div class="section-head"><div><h2>Detalle de mediciÃ³n y lÃ­mites</h2><p>TamaÃ±o actual de los archivos y de la base de datos, medido en este proyecto.</p></div>
    </div>
   <div class="storage-sync-line"><span class="storage-status"><span class="storage-online-dot" aria-hidden="true"></span> Datos verificados en Supabase</span><span>MediciÃ³n: <b >${esc(stamp)}</b> Â· Se actualiza cada 60 segundos</span></div>
   <div class="kpis" style="margin-top:16px">${kpi('Todos los archivos de Totus',fileTotalOk?mb(fileTotal):'No disponible','Incluye documentos, logos y archivos de copias')}${kpi('Base de datos Â· por separado',Number.isFinite(dbSize)?mb(dbSize):'No disponible','No comparte la cuota de los archivos')}</div>
   <p class="note">El espacio de archivos y el de la base de datos tienen lÃ­mites distintos en Supabase. El lÃ­mite de ${mb(limit)} de Totus es solo un control interno de documentos y logos; no es la capacidad del plan. <a href="${esc(providerUrl)}" target="_blank" rel="noopener noreferrer">Abrir este proyecto en Supabase</a> â†’ organizaciÃ³n â†’ Usage para consultar la cuota y el consumo del plan.</p>
   <div class="storage-observed-heading"><div><h3>Reparto de los componentes medidos</h3><p>Suma de archivos y base de datos. No es el espacio total del servidor ni una cuota Ãºnica del plan.</p></div><strong id="storageObservedTotal">${measuredOk?mb(measuredTotal):'No disponible'}</strong></div>
   ${measuredOk?`<div id="storageObservedBar" class="storage-breakdown-bar" role="img" aria-label="DistribuciÃ³n del almacenamiento observado: PostgreSQL ${mb(dbSize)}, documentos ${mb(u.documents_bytes)}, logos ${mb(u.assets_bytes)}, copias ${mb(backups)}">
    <span class="storage-segment-db" style="width:${measurePercent(dbSize)}%" title="PostgreSQL: ${mb(dbSize)}"></span><span class="storage-segment-docs" style="width:${measurePercent(u.documents_bytes)}%" title="Documentos: ${mb(u.documents_bytes)}"></span><span class="storage-segment-assets" style="width:${measurePercent(u.assets_bytes)}%" title="Logos: ${mb(u.assets_bytes)}"></span><span class="storage-segment-backups" style="width:${measurePercent(backups)}%" title="Copias: ${mb(backups)}"></span>
   </div><div class="storage-legend"><span><i class="storage-legend-db"></i> PostgreSQL Â· ${mb(dbSize)}</span><span><i class="storage-legend-docs"></i> Documentos Â· ${mb(u.documents_bytes)}</span><span><i class="storage-legend-assets"></i> Logos Â· ${mb(u.assets_bytes)}</span><span><i class="storage-legend-backups"></i> Copias Â· ${mb(backups)}</span></div>`:'<div class="note warn">No se dispone de una mediciÃ³n verificable de la base de datos. No se calcula una barra ficticia.</div>'}
   <div class="storage-quota-title"><h3>Control interno de subidas Â· documentos y logos</h3><p>Esta barra solo controla nuevas subidas en Totus. No incluye copias ni base de datos, y no indica cuÃ¡nto queda libre en el plan de Supabase.</p></div>
   <div class="storage-usage-header"><strong>${mb(total)} usados</strong><strong>${mb(remaining)} disponibles</strong></div>
   <progress id="storageUsageBar" aria-label="Porcentaje ocupado del lÃ­mite de documentos y logos" max="100" value="${pct.toFixed(2)}"></progress>
   <div class="storage-usage-footer"><span>${pct.toLocaleString('es-ES',{maximumFractionDigits:1})} % ocupado</span><span>LÃ­mite interno de Totus: ${mb(limit)}</span></div>
   <p class="note">${esc(caution)} Este indicador <b>no representa la cuota total contratada con Supabase</b>; mide el lÃ­mite operativo que Totus aplica a documentos y logos.</p>
  </section>
  <div class="kpis">
   ${kpi('Facturas y documentos',mb(u.documents_bytes||0))}
   ${kpi('Logos y recursos',mb(u.assets_bytes||0))}
   ${kpi('Archivos de copias en Supabase',mb(backups),'Pueden incluir partes o intentos; no es un recuento de copias completas')}
   ${kpi('Plan acordado',verifiedReference?esc(reference.plan):'Sin referencia verificada','La herramienta no contrata ampliaciones de pago')}
  </div>
  <div class="storage-information-grid">
   <section class="card card-pad">
    <h3>DistribuciÃ³n del almacenamiento</h3>
    <div class="summary-row"><span>Documentos originales</span><strong>${mb(u.documents_bytes)} Â· ${Number(u.documents_count||0)} archivo(s)</strong></div>
    <div class="summary-row"><span>Logos y recursos</span><strong>${mb(u.assets_bytes)} Â· ${Number(u.assets_count||0)} archivo(s)</strong></div>
    <div class="summary-row"><span>Backups Â· archivos y partes almacenados</span><strong>${mb(backups)} Â· ${Number(u.backup_count||0)} archivo(s)</strong></div>
    <div class="summary-row"><span>Total de archivos en estos tres espacios</span><strong>${mb(u.all_buckets_bytes)}</strong></div>
    <div class="summary-row"><span>Base de datos PostgreSQL (aprox.)</span><strong>${Number.isFinite(Number(u.database_bytes))?mb(u.database_bytes):'No disponible'}</strong></div>
    <div class="summary-row"><span>Total observado en Totus + PostgreSQL</span><strong>${Number.isFinite(Number(u.observed_total_bytes))?mb(u.observed_total_bytes):'No disponible'}</strong></div>
    <p class="small muted">Las copias y PostgreSQL consumen espacio en Supabase, pero no se descuentan del lÃ­mite interno de documentos y logos. La cifra de PostgreSQL incluye sobrecarga de la base y no equivale por sÃ­ sola a la cuota facturable de tu plan.</p>
   </section>
   <section class="card card-pad">
    <h3>Plan contratado y ubicaciÃ³n de los datos</h3>
    ${verifiedReference?`<p>Referencia del plan <b>${esc(reference.plan)}</b> consultada el ${esc(referenceDate)}. El uso actual se mide arriba; los lÃ­mites del plan no se sincronizan automÃ¡ticamente con facturaciÃ³n.</p>
    <div class="summary-row"><span>Base de datos Â· capacidad por proyecto</span><strong>${mb(reference.database_limit_bytes)}</strong></div>
    <div class="summary-row"><span>Base de datos Â· espacio libre aproximado</span><strong>${databaseRemaining==null?'No disponible':mb(databaseRemaining)}</strong></div>
    <div class="summary-row"><span>Archivos Â· capacidad compartida de la organizaciÃ³n</span><strong>${(Number(reference.files_limit_bytes)/1073741824).toLocaleString('es-ES')} GB</strong></div>
    <p class="note">Documentos, logos y copias comparten el espacio de archivos. Cada carpeta o contenedor no dispone de una cuota independiente. El espacio libre global depende tambiÃ©n de otros proyectos de la organizaciÃ³n: se comprueba en Supabase â†’ Usage, no se inventa a partir de este proyecto.</p>`:'<p class="note warn">Cuota del plan pendiente de verificar. Los tamaÃ±os medidos son reales; no se muestra una capacidad libre del proveedor sin referencia.</p>'}
    <div class="summary-row"><span>Contabilidad, cajas, usuarios y permisos</span><strong>Supabase Â· base de datos</strong></div>
    <div class="summary-row"><span>Facturas y justificantes originales</span><strong>OneDrive Â· originales verificados</strong></div>
    <div class="summary-row"><span>Logos de las tiendas</span><strong>Supabase Â· recursos</strong></div>
    <div class="summary-row"><span>Archivos de copias en la nube</span><strong>OneDrive Â· copias completas; Supabase Â· Ã­ndices y recuperaciÃ³n</strong></div>
    <p class="small muted">La aplicaciÃ³n se sirve desde Totus Central Final. Los datos de trabajo se guardan en Supabase; el navegador conserva la sesiÃ³n de acceso. Las descargas y copias locales que decidas guardar quedan fuera de estas cifras.</p>
    <p class="small muted">Supabase â†’ Usage puede mostrar un promedio del periodo y tardar en actualizarse. No es lo mismo que el tamaÃ±o actual de los archivos.</p>
    <p class="small muted"><a href="https://supabase.com/pricing" target="_blank" rel="noopener noreferrer">Condiciones y cuotas de Supabase</a>. Las capacidades incluidas no son un lÃ­mite tÃ©cnico ni autorizan sobrecostes. Consulta el consumo y el control de gasto en Supabase; Totus no contrata ampliaciones.</p>
   </section>
  </div>
 </div>`;
 const capacityRow=(label,used,capacity,forecast,shared=false)=>`<div class="storage-capacity-row"><div class="storage-capacity-label"><b>${label}</b><span>${mb(used)} de ${mb(capacity)}</span></div><div class="storage-capacity-meter"><progress aria-label="${esc(label)} Â· espacio ocupado" max="${capacity}" value="${used}"></progress><span><b>${mb(Math.max(0,capacity-used))}</b> ${shared?"de margen antes de otros proyectos":"de margen sobre el disco incluido"}</span></div><div class="storage-capacity-duration"><span>DuraciÃ³n estimada</span><b>${forecast}</b></div></div>`;
 const savedRuns=(state.data.backupRuns||[]).filter(r=>r.status==='success'&&r.storage_path),bc=state.data.backupConfig||{},backupTime=String(bc.run_hour??3).padStart(2,'0')+':'+String(bc.run_minute??0).padStart(2,'0');
 const locationsHtml=`<section class="storage-locations" aria-labelledby="storageLocationsTitle"><h2 id="storageLocationsTitle" class="sr-only">Espacio por servicio</h2><div class="storage-provider-grid">
 <article class="storage-provider-card storage-provider-supabase"><header class="storage-service-heading"><h3>Supabase</h3><p>Contabilidad, cajas, gastos y acceso de usuarios</p></header>${verifiedReference?capacityRow('Base de datos',dbSize,Number(reference.database_limit_bytes),'Sin estimaciÃ³n fiable'):'<p>Capacidad de la base de datos pendiente de verificar.</p>'}${verifiedReference&&fileTotalOk?capacityRow('Archivos auxiliares',fileTotal,Number(reference.files_limit_bytes),spacePlanning.available?duration(spacePlanning.days):'Sin estimaciÃ³n',true):'<p>Capacidad de archivos pendiente de verificar.</p>'}<p class="storage-service-footnote">Los archivos auxiliares incluyen logos, Ã­ndices y el relevo privado. Su duraciÃ³n simula nuevos archivos sin trasladarlos a OneDrive; no estima la duraciÃ³n de la base de datos. La cuota de archivos se comparte con otros proyectos.</p></article>
 ${oneDriveStorageCard(planning.available?planning.monthlyOriginalBytes:0)}
 <article class="storage-provider-card storage-provider-github"><header class="storage-service-heading"><h3>Totus Central Final</h3><p>AplicaciÃ³n web, mÃ³dulos y TPV</p></header><div class="storage-capacity-row storage-github-row"><div class="storage-capacity-label"><b>CÃ³digo separado</b><span>Despliegue independiente de datos</span></div><div class="storage-capacity-meter"><b>No consume espacio de facturas</b><span>Las facturas, productos y contabilidad se guardan en Supabase y OneDrive.</span></div><div class="storage-capacity-duration"><span>Estado</span><b>Activo</b></div></div></article>
 </div></section>`;
 return `<div class="stack storage-dashboard storage-organized storage-compact">
 <header class="storage-page-heading"><div><h2>Almacenamiento</h2><p id="storageMeasuredAt">Actualizado: ${esc(stamp)}</p></div><div class="inline-actions">${btn('Actualizar','storage-refresh','secondary')}</div></header>
 ${oneDriveCredentialNotice()}
 ${locationsHtml}
 <section class="storage-backup-strip" aria-label="Resumen de copias"><div><h3>Copias de seguridad</h3><p><b>${savedRuns.length} guardadas</b> Â· mÃ¡ximo ${keep} Â· ${bc.enabled?({daily:'diaria',weekly:'semanal',monthly:'mensual'}[bc.frequency]||'programada')+' a las '+backupTime+' (Madrid)':'programaciÃ³n desactivada'}</p></div>${btn('Gestionar copias','admin-section','secondary','data-section="backups"')}</section>
 ${planning.available&&planning.reason==='archive'&&!savedRuns.some(r=>r.archive_manifest?.bundle_version===4)?`<aside class="storage-backup-limit" role="note"><b>Mantenimiento de las copias Â· no es falta de espacio</b><p>El formato actual admite copias de 120 MB. Al ritmo observado, habrÃ¡ que ampliarlo en ${duration(planning.days).replace(/^Unos /,'unos ')}. OneDrive seguirÃ¡ teniendo espacio disponible.</p></aside>`:''}
 <details class="storage-detail-panel" data-storage-detail="onedrive"><summary>ConexiÃ³n y comprobaciones de OneDrive</summary>${oneDrivePanel()}</details>
 <details class="storage-detail-panel" data-storage-detail="capacity"><summary>Desglose de archivos de Supabase</summary><p>La base de datos tiene capacidad propia. Las categorÃ­as de archivos comparten su cuota; no son espacios independientes.</p>${spaceBars}</details>
 <details class="storage-detail-panel" data-storage-detail="forecast"><summary>CÃ³mo se calcula y quÃ© puedes limpiar</summary>${forecastHtml}</details>
 <details class="storage-detail-panel" data-storage-detail="cleaning"><summary>Revisar archivos que ya no se utilizan</summary><p>Descargar no libera espacio. Conserva las facturas y los documentos contables; solo retira duplicados comprobados y copias antiguas que no necesites.</p><div class="inline-actions">${btn('Ver copias: descargar o eliminar','admin-section','primary','data-section="backups"')}<button class="btn secondary" data-route="documentos">Abrir documentos</button>${isAdmin()?btn('Revisar logos sin uso','admin-unused-logos','secondary'):''}</div></details>
 <details class="storage-detail-panel storage-technical" data-storage-detail="technical"><summary>InformaciÃ³n tÃ©cnica y ubicaciÃ³n de los datos</summary>${technicalHtml}</details>
 </div>`;
}
function adminBackupHtml(){
 if(!isAdmin())return '<section class="card card-pad"><h2>Copias de seguridad</h2><p>Solo el administrador puede configurar y consultar copias.</p></section>';
 const config=state.data.backupConfig||{},keep=backupRetentionCount(config.retention_days),runs=(state.data.backupRuns||[]).slice().sort((a,b)=>String(b.started_at||'').localeCompare(String(a.started_at||'')));
 const active=!!config.enabled,frequency=config.frequency||'daily';
 const hh=String(config.run_hour??3).padStart(2,'0'),mm=String(config.run_minute??0).padStart(2,'0');
 const frequencyOptions=[['daily','Cada dÃ­a'],['weekly','Cada semana'],['monthly','Cada mes']].map(([v,label])=>`<option value="${v}" ${frequency===v?'selected':''}>${label}</option>`).join('');
 const weekOptions=[['1','Lunes'],['2','Martes'],['3','MiÃ©rcoles'],['4','Jueves'],['5','Viernes'],['6','SÃ¡bado'],['0','Domingo']].map(([v,label])=>`<option value="${v}" ${Number(config.weekday??1)===Number(v)?'selected':''}>${label}</option>`).join('');
 const days=Array.from({length:28},(_,i)=>`<option value="${i+1}" ${Number(config.month_day??1)===i+1?'selected':''}>DÃ­a ${i+1}</option>`).join('');
 const paths=runs.filter(x=>backupRunState(x)==='saved'),recent=paths[0];
 const backupBytes=state.data.storageUsage?.status==='ok'?Number(state.data.storageUsage.backup_bytes):null;
 const labels={saved:'Guardada',failed:'No se creÃ³ la copia',unfinished:'Sin finalizar',running:'Preparando copia',removed:'Eliminada por conservaciÃ³n'};
 const currentFiles=(state.data.documents||[]).filter(d=>d.storage_path).length;
 const outdated=recent&&Number(recent.files_count)<currentFiles;
 const lastAttempt=runs[0],lastState=lastAttempt?backupRunState(lastAttempt):null;
 const columns=[
  {label:'CreaciÃ³n',html:r=>esc(new Date(r.started_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))},
  {label:'Tipo',html:r=>r.mode==='scheduled'?'AutomÃ¡tica':'Manual'},
  {label:'Estado',html:r=>`<span class="badge ${backupRunState(r)==='saved'?'ok':backupRunState(r)==='running'?'info':'warn'}">${labels[backupRunState(r)]}</span><div class="small muted">${r.storage_provider==='onedrive'?'OneDrive':'Supabase'}</div>`},
  {label:'TamaÃ±o',html:r=>r.size_bytes?((Number(r.size_bytes)/1024/1024).toFixed(2)+' MB'):'â€”'},
  {label:'Datos / archivos',html:r=>`${Number(r.rows_count||0)} registros Â· ${Number(r.files_count||0)} archivos`},
  {label:'Incidencias',html:r=>r.error_message?`<span>${esc(r.status==='running'?r.error_message:backupFailureSummary(r.error_message))}</span><details><summary>Detalle tÃ©cnico</summary><p class="small">${esc(r.error_message)}</p></details>`:backupRunState(r)==='unfinished'?'No hay confirmaciÃ³n de que haya terminado. No cuenta como copia guardada.':'â€”'},
  {label:'',html:r=>r.status==='success'&&r.storage_path?`<div class="inline-actions">${btn('Descargar','backup-history-download','secondary',`data-id="${r.id}"`)}${btn('Verificar','backup-history-verify','secondary',`data-id="${r.id}"`)}${btn('Restaurar esta copia','backup-history-restore','primary',`data-id="${r.id}"`)}${btn('Eliminar','backup-history-delete','danger',`data-id="${r.id}" ${paths.length<=1?'disabled title="Conserva al menos una copia"':''}`)}</div>`:''}
 ];
 const recentAttempts=runs.filter(x=>['failed','unfinished','running'].includes(backupRunState(x))).slice(0,10);
 return `<div class="stack backup-page">
  <div class="kpis">${kpi('ProgramaciÃ³n',active?'Activada ('+hh+':'+mm+')':'Desactivada')}${kpi('Copias guardadas',paths.length+' de '+keep)}${kpi('Ãšltima copia vÃ¡lida',recent?new Date(recent.started_at).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'}):'Ninguna')}${kpi('Espacio en Supabase',backupBytes==null?'Sin mediciÃ³n':(backupBytes/1048576).toLocaleString('es-ES',{maximumFractionDigits:2})+' MB','Ãndices y puntos de recuperaciÃ³n')}</div>
  <section class="card card-pad backup-health"><div class="section-head"><div><h2>Estado de las copias de seguridad</h2><p>${recent?'Ãšltima copia guardada: <b>'+esc(new Date(recent.started_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))+'</b> Â· '+Number(recent.files_count||0)+' archivos incluidos ('+(recent.storage_provider==='onedrive'?'OneDrive':'Supabase')+').':'TodavÃ­a no hay una copia completa guardada.'}</p></div><div class="inline-actions">${btn('Actualizar historial','backup-refresh','secondary')}${btn('+ Crear copia ahora','backup-run-now','primary')}</div></div>
   ${lastAttempt?`<p>Ãšltimo intento: <b>${labels[lastState]}</b> Â· ${esc(new Date(lastAttempt.started_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))}.</p>`:''}
   ${lastState==='running'&&lastAttempt?.error_message?'<p class="note" role="status">'+esc(lastAttempt.error_message)+'</p>':''}
   ${['failed','unfinished'].includes(lastState)?`<p class="note warn">${esc(backupFailureSummary(lastAttempt?.error_message||''))} Las copias guardadas anteriores se conservan intactas.</p>`:''}
   ${outdated?`<p class="note warn"><b>Falta una copia actualizada.</b> La Ãºltima guardada contiene ${Number(recent.files_count)} archivos y ahora hay ${currentFiles} documentos con archivo adjunto.</p>`:''}
   <p class="note">${active?'Las copias automÃ¡ticas estÃ¡n activadas.':'Las copias automÃ¡ticas estÃ¡n desactivadas.'} Se conserva un mÃ¡ximo de ${keep} copias completadas; un intento fallido nunca borra ni sustituye las copias vÃ¡lidas.</p>
  </section>
  <section class="card table-card"><div class="section-head card-pad"><div><h2>Copias guardadas Â· descargar o restaurar</h2><p>Elige una copia para descargarla, comprobar su integridad o restaurar tus datos (siempre con confirmaciÃ³n previa).</p></div>${btn('Actualizar historial','backup-refresh','secondary')}</div>
   ${table(columns.filter(c=>c.label!=='Incidencias'),paths,{emptyTitle:'Sin copias guardadas',emptyText:'Pulsa Â«+ Crear copia ahoraÂ» para generar tu primera copia de seguridad.'})}
  </section>
  ${recentAttempts.length?`<details class="card card-pad backup-attempts-details"><summary>Intentos recientes no completados (${recentAttempts.length})</summary><p class="small muted" style="margin:8px 0 12px">Los intentos fallidos o interrumpidos no afectan a tus copias guardadas.</p>${table(columns.slice(0,6),recentAttempts,{emptyTitle:'Sin incidencias'})}</details>`:''}
  <section class="card card-pad backup-schedule-card"><div class="section-head"><div><h2>ProgramaciÃ³n automÃ¡tica</h2><p>Configura cuÃ¡ndo se crean copias completas en el servidor de forma automÃ¡tica (aunque cierres el navegador).</p></div></div>
   <div class="form-grid backup-schedule-grid">
    <label class="check-field wide emphasis-check"><input type="checkbox" id="backupEnabled" ${active?'checked':''}> Activar copias programadas</label>
    <div class="field"><label for="backupFrequency">Frecuencia</label><select id="backupFrequency">${frequencyOptions}</select></div>
    <div class="field"><label for="backupTime">Hora en EspaÃ±a (Madrid)</label><input id="backupTime" type="time" value="${hh}:${mm}"></div>
    <div class="field" id="backupWeekdayWrapper" ${frequency!=='weekly'?'hidden':''}><label for="backupWeekday">DÃ­a de la semana</label><select id="backupWeekday">${weekOptions}</select></div>
    <div class="field" id="backupMonthdayWrapper" ${frequency!=='monthly'?'hidden':''}><label for="backupMonthday">DÃ­a de cada mes</label><select id="backupMonthday">${days}</select></div>
    <div class="field"><label for="backupRetention">MÃ¡ximo de copias guardadas</label><input id="backupRetention" type="number" value="${keep}" min="1" max="${MAX_SAVED_BACKUPS}" step="1" required aria-describedby="backupRetentionHelp"><p id="backupRetentionHelp" class="small muted">Elige entre 1 y ${MAX_SAVED_BACKUPS} copias. Solo se retira la mÃ¡s antigua tras verificar la nueva.</p></div>
    <div class="field"><label for="backupFolder">Carpeta de destino (nube privada)</label><input id="backupFolder" value="${esc(config.destination_folder||'automaticas')}" maxlength="48" pattern="(?:[a-zA-Z0-9_]|-){3,48}" placeholder="automaticas"></div>
   </div>
   <div class="note">Destino principal: <b>OneDrive â†’ Apps â†’ Totus Central â†’ 02 Copias de seguridad</b> cuando estÃ¡ conectado (si no, Supabase). Las contraseÃ±as de usuario se conservan aparte por seguridad.</div>
   <div class="form-actions backup-control-actions">${btn('Guardar programaciÃ³n','backup-settings-save','primary')}</div>
  </section>
  <section class="card card-pad"><div class="section-head"><div><h2>Copia en tu ordenador y comprobaciÃ³n</h2><p>Descarga una copia directa a tu ordenador o selecciona un archivo <code>.totusbackup</code> y sus <code>.zip</code> para verificarlo o restaurarlo.</p></div>${btn('Descargar copia local','backup-create','secondary')}</div>
  <div class="form-grid" style="margin-top:12px"><label class="wide">Seleccionar copia para comprobar o restaurar
   <span class="backup-file-control"><span class="file-picker backup-file-picker">Elegir archivo de copia<input id="backupFile" data-draft-ignore multiple type="file" accept=".totusbackup,.zip,application/zip"></span>
   <span id="backupSelectedFile" role="status" class="small muted">NingÃºn archivo seleccionado</span></span>
  </label></div>
  <div class="form-actions">${btn('Verificar integridad','backup-verify','secondary')}${btn('Revisar para recuperar','recovery-review','primary')}</div>
  </section>
  ${adminRecoveryHistoryHtml()}
 </div>`;
}

function adminRecoveryHistoryHtml(){
 const labels={uploaded:'Pendiente de subida o confirmaciÃ³n',preparing:'Preparando',prepared:'Preparada; falta confirmar',committed:'Completada',failed:'Fallida'};
 return `<section class="card table-card"><div class="section-head card-pad"><div><h2>Recuperaciones</h2><p>Consulta el resultado antes de reintentar una operaciÃ³n interrumpida. La copia anterior permite recuperar el estado previo.</p></div>${btn('Actualizar','backup-refresh','secondary')}</div>${table([
  {label:'Fecha',html:r=>esc(new Date(r.created_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))},
  {label:'Solicitante',get:'requested_email'},
  {label:'Estado',html:r=>`<span class="badge ${r.status==='committed'?'ok':r.status==='failed'?'warn':'info'}">${esc(labels[r.status]||r.status)}</span>`},
  {label:'Incidencia',html:r=>esc(r.error||'â€”')},
  {label:'',html:r=>`<div class="inline-actions">${r.checkpoint_path?btn('Copia anterior','recovery-download','secondary',`data-id="${r.id}" data-kind="checkpoint"`):''}${r.source_path?btn('Copia solicitada','recovery-download','secondary',`data-id="${r.id}" data-kind="source"`):''}${r.requested_by===state.session?.user?.id&&['uploaded','prepared'].includes(r.status)?btn('Continuar recuperaciÃ³n','recovery-continue','secondary',`data-id="${r.id}"`):''}</div>`}
 ],(state.data.recoveryJobs||[]).slice(0,20),{emptyTitle:'Sin recuperaciones',emptyText:'Las recuperaciones y sus puntos de vuelta atrÃ¡s aparecerÃ¡n aquÃ­.'})}</section>`;
}
function adminSaludHtml(){
 const view=getView('administracion');
 const storeFilter=view.saludStore||'';
 const data=state.data.saludOverview||null;
 const loading=Boolean(state.data.saludLoading);
 const err=state.data.saludError||'';
 const stores=state.data.stores||[];
 const q=data?.queues||{};
 const inbound=q.inbound||{};
 const outProd=q.outboundProducts||{};
 const outDir=q.outboundDirectory||{};
 const locks=Array.isArray(data?.activeQueries)?data.activeQueries:[];
 const crons=Array.isArray(data?.crons)?data.crons:[];
 const items=Array.isArray(data?.items)?data.items:[];
 const fmtDate=v=>v?new Date(v).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}):'â€”';
 const queueLabel={inbound:'Entrada web',product_sync:'Salida producto',directory_sync:'Salida directorio'};
 const statusLabel={pending:'En cola',running:'En ejecuciÃ³n',conflict:'Conflicto',error:'Error',uncertain:'Sin confirmar',needs_configuration:'Falta config.'};
 const storeTabs=`<div class="tabs admin-user-store-tabs" role="tablist" aria-label="Filtrar colas por tienda"><button type="button" class="tab ${!storeFilter?'active':''}" data-action="admin-salud-store" data-store="">Todas</button>${stores.map(s=>`<button type="button" class="tab ${storeFilter===s.id?'active':''}" data-action="admin-salud-store" data-store="${esc(s.id)}">${esc(s.name)}</button>`).join('')}</div>`;
 const kpis=`<div class="kpis" style="margin:12px 0">
  <article class="card card-pad"><span>Entrada desde webs</span><h3>${Number(inbound.pending||0)+Number(inbound.running||0)+Number(inbound.conflict||0)}</h3><small class="muted">${Number(inbound.stuck||0)} atascados Â· ${Number(inbound.running||0)} en ejecuciÃ³n</small></article>
  <article class="card card-pad"><span>Salida de productos</span><h3>${Number(outProd.pending||0)+Number(outProd.running||0)+Number(outProd.problem||0)}</h3><small class="muted">${Number(outProd.stuck||0)} atascados Â· ${Number(outProd.problem||0)} con incidencia</small></article>
  <article class="card card-pad"><span>Salida de directorios</span><h3>${Number(outDir.pending||0)+Number(outDir.running||0)+Number(outDir.problem||0)}</h3><small class="muted">${Number(outDir.stuck||0)} atascados Â· ${Number(outDir.problem||0)} con incidencia</small></article>
  <article class="card card-pad"><span>Consultas lentas / bloqueos BD</span><h3>${locks.length}</h3><small class="muted">${locks.length?'Consultas activas > 1 s en Postgres':'Base de datos despejada'}</small></article>
 </div>`;
 const itemRows=items.map(r=>[
  esc(queueLabel[r.queue]||r.queue),
  esc(r.storeName||'â€”'),
  `<strong>${esc(r.title||'Sin nombre')}</strong>`,
  esc(statusLabel[r.status]||r.status||'â€”'),
  esc(String(r.attempts??0)),
  esc(fmtDate(r.since)),
  `<span class="small muted">${esc(r.notice||'â€”')}</span>`
 ]);
 const lockRows=locks.map(l=>[
  esc(String(l.pid)),
  esc(Math.round(Number(l.durationMs||0)/100)/10+' s'),
  esc(l.waitEvent||'CPU / activo'),
  `<code>${esc(l.query||'')}</code>`
 ]);
 const cronRows=crons.map(c=>[
  `<strong>${esc(c.name)}</strong>`,
  `<code>${esc(c.schedule)}</code>`,
  c.active?'Activo':'Pausado',
  esc(c.lastStatus||'â€”'),
  esc(fmtDate(c.lastStart)),
  `<span class="small muted">${esc(c.lastMessage||'â€”')}</span>`
 ]);
 return `<div class="stack">
  <section class="card card-pad">
   <div class="section-head"><div><h2>Colas de sincronizaciÃ³n y salud del sistema</h2><p>Vista en directo de colas de entrada/salida, procesos programados y bloqueos en base de datos.${data?.checkedAt?' Ãšltima lectura: '+esc(fmtDate(data.checkedAt)):''}</p></div>
   <div class="inline-actions">${btn('Actualizar','admin-salud-refresh','secondary',loading?'disabled':'')}${canUser(state.user,'productos','edit',state.data.userPermissions)?btn('Limpiar atascados (â‰¥5 min / error)','admin-salud-clean-stuck','secondary',loading?'disabled':'')+btn('Vaciar todas las colas','admin-salud-clean-all','danger',loading?'disabled':''):''}</div></div>
   ${storeTabs}
   ${loading?'<div class="note" role="status">Consultando colas y estado de la base de datosâ€¦</div>':''}
   ${err?`<div class="note warn" role="alert">${esc(err)}</div>`:''}
   ${kpis}
  </section>
  ${locks.length?`<section class="card table-card"><div class="section-head card-pad"><div><h3>Consultas lentas o bloqueos activos en Postgres (&gt; 1 s)</h3></div></div>${table(['PID','DuraciÃ³n','Espera','Consulta'],lockRows)}</section>`:''}
  <section class="card table-card"><div class="section-head card-pad"><div><h3>Elementos en cola o con error (${items.length})</h3><p>Muestra hasta 100 elementos activos, parados o con fallo de conexiÃ³n (por ejemplo errores de PrestaShop).</p></div></div>${table(['Cola','Tienda','Elemento','Estado','Intentos','Desde','Motivo / Error'],itemRows,{emptyTitle:'Sin elementos en cola',emptyText:'Todas las colas de entrada y salida estÃ¡n limpias.'})}</section>
  <section class="card table-card"><div class="section-head card-pad"><div><h3>Procesos automÃ¡ticos en segundo plano (Cron)</h3></div></div>${table(['Proceso','Frecuencia','Estado','Ãšltimo resultado','Ãšltima ejecuciÃ³n','Detalle'],cronRows,{emptyTitle:'Sin procesos visibles'})}</section>
 </div>`;
}
function adminLogHtml(){
 const f=state.filters.adminLog||{},all=state.data.audit||[];
 const hasSnapshot=!!state.data.auditUpdatedAt;
 const emptyTitle=hasSnapshot?'Sin eventos para estos filtros':state.data.auditError?'Historial no disponible':state.data.auditLoading?'Cargando historial':'Historial pendiente de consultar';
 const emptyText=hasSnapshot?'Comprueba las fechas o pulsa Limpiar filtros.':state.data.auditError?'Pulsa Actualizar para reintentar. No se ha confirmado que el historial estÃ© vacÃ­o.':'Los registros aparecerÃ¡n cuando termine la consulta.';
 const from=f.from||'',to=f.to||'';
 const areas=[...new Set(all.map(x=>String(x.area||'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 const actions=[...new Set(all.map(x=>String(x.action||'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 const rows=filterAuditEvents(all,f);
 const pageSize=100,pages=Math.max(1,Math.ceil(rows.length/pageSize));
 const page=Math.max(0,Math.min(pages-1,Number(getView('administracion').logPage)||0));
 const visible=rows.slice(page*pageSize,(page+1)*pageSize);
 const headers=[
  {label:'Fecha y hora',html:r=>esc(new Date(r.created_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))},
  {label:'Usuario',html:r=>esc(r.user_email||'â€”')},
  {label:'Ãrea',html:r=>esc(r.area||'â€”')},
  {label:'AcciÃ³n',html:r=>`<span title="${esc(r.action||'')}">${esc(auditActionLabel(r.action))}</span>`},
  {label:'Detalle',html:r=>{const d=r.detail&&typeof r.detail==='object'?r.detail:{};const isUuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));const summary=Object.entries(d).filter(([,v])=>v!=null&&v!==''&&!isUuid(v)).map(([k,v])=>`${k}: ${typeof v==='object'?JSON.stringify(v):String(v)}`).join(' Â· ');const txt=summary||(typeof r.detail==='string'?r.detail:'Registro de actividad');return `<span class="small muted">${esc(txt.slice(0,130))}${txt.length>130?'â€¦':''}</span>`;}},
  {label:'',html:r=>btn('Ver detalle','admin-log-detail','secondary',`data-id="${esc(r.id)}"`)}
 ];
 return `<div class="stack">
  <section class="card table-card"><div class="section-head card-pad audit-log-head"><div><h2>Registro de actividad (Log)</h2><p>Cambios guardados, usuarios, tareas, actividad del chat y copias visibles para tu cuenta. Incluye accesos a mÃ³dulos y secciones, consultas de documentos y descargas preparadas desde esta versiÃ³n. No registra cada pulsaciÃ³n ni el contenido de los formularios. ActualizaciÃ³n cada 30 segundos. El historial de cÃ³digo se consulta en GitHub; esta pantalla no acredita acciones que nunca se registraron.</p></div><div class="inline-actions">
  ${isAdmin()?btn('Copiar tiempos de arranque','admin-log-timings','secondary'):''}
  ${btn('Actualizar','admin-log-refresh','secondary')}
  ${isAdmin()?btn('Limpiar historial','admin-log-cleanup-open','secondary'):''}
  ${btn('Exportar CSV filtrado','admin-log-export','primary',state.data.auditUpdatedAt?'':'disabled title="Primero debe completarse la lectura del historial"')}
  </div></div>
  <div class="filters">
   <div class="field"><label for="logFrom">Desde</label><input id="logFrom" type="date" value="${esc(from)}"></div>
   <div class="field"><label for="logTo">Hasta</label><input id="logTo" type="date" value="${esc(to)}"></div>
   <div class="field"><label for="logActor">Usuario o email</label><input id="logActor" value="${esc(f.actor||'')}" placeholder="Buscar usuario"></div>
   <div class="field"><label for="logArea">Ãrea</label><select id="logArea"><option value="">Todas</option>${areas.map(v=>`<option value="${esc(v)}" ${f.area===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
   <div class="field"><label for="logAction">AcciÃ³n</label><select id="logAction"><option value="">Todas</option>${actions.map(v=>`<option value="${esc(v)}" ${f.action===v?'selected':''}>${esc(auditActionLabel(v))}</option>`).join('')}</select></div>
   <div class="field search"><label for="logQuery">Texto en detalle</label><input id="logQuery" value="${esc(f.query||'')}" placeholder="Buscar evento"></div>
   <div class="log-filter-actions">${btn('Aplicar filtros','admin-log-filter','primary')}${btn('Limpiar filtros','admin-log-clear','secondary')}</div>
  </div>
  ${state.data.auditLoading?'<div class="note" role="status">Consultando el historial del Logâ€¦</div>':!state.data.auditUpdatedAt&&!state.data.auditError?'<div class="note" role="status">El historial todavÃ­a no se ha consultado. Abre Log o pulsa Actualizar para obtenerlo.</div>':''}
  ${state.data.auditError?`<div class="note warn" role="alert">No se ha podido actualizar el registro: ${esc(state.data.auditError)}. Los datos mostrados pueden estar desactualizados.</div>`:''}<div class="card-pad small muted">${hasSnapshot?`Ãšltima lectura: ${esc(new Date(state.data.auditUpdatedAt).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))} Â· Historial consultado: ${all.length} eventos Â· Resultados: ${rows.length}`:'Historial pendiente de lectura; todavÃ­a no hay un recuento confirmado.'} Â· El CSV incluye todos los resultados filtrados. Se conservan las trazas originales.</div>
  ${table(headers,visible,{emptyTitle,emptyText})}
  ${hasSnapshot?`<div class="card-pad inline-actions">${btn('Anterior','admin-log-page','secondary',`data-page="${page-1}" ${page===0?'disabled':''}`)}<span>PÃ¡gina ${page+1} de ${pages}</span>${btn('Siguiente','admin-log-page','secondary',`data-page="${page+1}" ${page+1>=pages?'disabled':''}`)}</div>`:''}
  </section>
 </div>`;
}

export const renderers={totustpv:()=>'<div class="page totustpv-page"><section id="totusTpvRoot" class="totus-tpv" aria-label="TotusTPV"></section></div>',stock:()=>'<div class="page totustpv-page"><section id="stockRoot" class="totus-tpv tpv-active totus-stock-module" aria-label="Stock"></section></div>',apis:()=>'<div class="page"><section id="connectionsRoot" aria-label="APIs y conexiones">'+apiManagerHtml()+'</section></div>',zona_ia:()=>'<div class="page"><section id="aiZoneRoot" aria-label="Zona IA">'+aiZoneHtml()+'</section></div>',automatizaciones:automationsPage,ventas:salesWorkspacePage,productos:()=>productosWorkspacePage(),clientes:()=>directoryPageHtml('clientes',''),proveedores:suppliersDirectory,marcas:()=>directoryPageHtml('marcas',''),configuracion:appearancePage,tareas:()=>'<div class="page tasks-module-page"><section id="tasksRoot" aria-label="Tareas del equipo"><div class="card card-pad" role="status"><h2>Tareas del equipo</h2><p>Cargando el calendario y las tareas disponibles para tu cuentaâ€¦</p></div></section></div>',equipo:()=>'<div class="page chat-module-page"><section id="teamChatRoot" aria-label="Chat"><div class="card card-pad" role="status"><h2>Chat</h2><p>Cargando los canales disponibles para tu cuentaâ€¦</p></div></section></div>',cotejos:stockPage,inicio:()=>localStoreHost('summary')+inicio(),cajas,gastos,facturacion,documentos,fiscalidad,informes,administracion};

export function openingDrawerCash(storeId,drawerId,targetDate=isoToday()){
 const drawer=state.data.drawers.find(x=>x.id===drawerId);
 if(!drawer)return '';
 return lastDrawerBalance({closings:state.data.closings,closingDrawers:state.data.closingDrawers,storeId,drawer,before:targetDate})?.amount??'';
}

function drawerEditor(drawer,row,locked=false){
 let saved=row?state.data.closingDrawers.find(x=>x.closing_id===row.id&&x.drawer_id===drawer.id):null;
 if(!saved&&row?.entry_mode==='source_snapshot'&&getView('cajas').reconcileSource){
  const normalize=name=>String(name).toLocaleLowerCase('es').replace(/^caja\s+/,'').trim();
  const origin=JSON.parse(row.source_ref),captured=(origin.daily_drawers??origin.drawers).filter(d=>normalize(d.name)===normalize(drawer.name));
  const single=(origin.expected_drawers??origin.drawers.length)===1;
  saved={opening_cash:captured[0]?.opening??'',closing_cash:captured.at(-1)?.closing??'',card_sales:single?(origin.card_sales??''):'',cash_withdrawals:single?(origin.withdrawals??''):''};
 }
 if(saved&&row)saved={...saved,opening_cash:closingDrawerValue(row,drawer.id,'opening_cash',saved.opening_cash),closing_cash:closingDrawerValue(row,drawer.id,'closing_cash',saved.closing_cash)};
 const targetDate=getView('cajas').date||row?.business_date||isoToday();
 const open=saved?saved.opening_cash??'':openingDrawerCash(drawer.store_id,drawer.id,targetDate);
 return `<section class="card card-pad drawer-entry" data-drawer-id="${drawer.id}">
  <div class="section-head"><div><h3>${esc(drawer.name)}</h3><p>El efectivo que dejas aquÃ­ serÃ¡ la apertura de esta misma caja el prÃ³ximo dÃ­a.</p></div></div>
  <div class="form-grid" style="margin-top:12px">
   <div class="wide drawer-sales-entry">${formField('Ventas de esta caja',`drSales_${drawer.id}`,saved?.reported_total_sales??'','number','step="0.01" min="0" '+(locked?'disabled':''))}<p class="small muted">Total de ventas anotado para ${esc(drawer.name)}, incluyendo todos sus medios de cobro. Se sumarÃ¡ al de las otras cajas.</p><div class="small" id="drSalesDiff_${drawer.id}" role="status"></div></div>
   ${formField('Dinero que quedÃ³ del cierre anterior',`drOpen_${drawer.id}`,open,'number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Dinero que dejas para el prÃ³ximo dÃ­a',`drClose_${drawer.id}`,saved?.closing_cash??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Tarjeta',`drCard_${drawer.id}`,saved?.card_sales??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Bizum',`drBizum_${drawer.id}`,saved?.bizum_sales??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Pedidos online',`drOnline_${drawer.id}`,saved?.online_sales??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Otros ingresos',`drOther_${drawer.id}`,saved?.other_income??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Salidas de efectivo',`drWithdraw_${drawer.id}`,saved?.cash_withdrawals??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Gastos pagados en caja',`drCashExpense_${drawer.id}`,saved?.cash_expenses_declared??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Entradas extraordinarias',`drExtraIn_${drawer.id}`,saved?.cash_extra_in??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Salidas extraordinarias',`drExtraOut_${drawer.id}`,saved?.cash_extra_out??'','number','step="0.01" '+(locked?'disabled':''))}
   <fieldset class="wide cash-discrepancy"><legend>Descuadre pendiente de aclarar</legend><p class="small muted">Si sobra efectivo sin una venta identificada, indica un importe positivo (por ejemplo, +4,70). Si falta, indica un importe negativo. No lo anotes como entrada extraordinaria ni como venta; conserva el efectivo fÃ­sico real para la apertura siguiente. Para resolverlo, reabre este cierre, corrige la venta o el movimiento identificado y retira el descuadre.</p><div class="form-grid">
   ${formField('Sobra (+) o falta (âˆ’)',`drDiscrepancy_${drawer.id}`,saved?.cash_discrepancy??'','number','step="0.01" '+(locked?'disabled':''))}
   ${formField('Motivo pendiente de aclarar',`drDiscrepancyReason_${drawer.id}`,saved?.cash_discrepancy_reason??'','text','maxlength="1000" '+(locked?'disabled':''))}
   </div></fieldset>
  </div>
 </section>`;
}

export function closingRecordHtml(row=null){
 const sourceReconcile=row?.entry_mode==='source_snapshot'&&getView('cajas').reconcileSource;
 if(row?.entry_mode==='source_snapshot'&&!sourceReconcile)return sourceClosingRecordHtml(row);
 const storeOptions=editableReferences(state.data.stores,row?.store_id).map(s=>({value:s.id,label:s.name}));
 const view=getView('cajas');
 const sid=view.storeId||row?.store_id||storeOptions[0]?.value||'';
 const recordDate=view.date||row?.business_date||isoToday();
 const drawers=state.data.drawers.filter(x=>x.store_id===sid&&(x.active!==false||state.data.closingDrawers.some(d=>d.closing_id===row?.id&&d.drawer_id===x.id)));
 const calculated=Number(row?.cash_sales||0)+Number(row?.card_sales||0)+Number(row?.bizum_sales||0)+Number(row?.online_sales||0)+Number(row?.other_income||0);
 const locked=row?.status==='cerrado'&&!sourceReconcile;
 return `<div class="page record-page">
  ${sourceReconcile?`<section class="note warn"><b>${row.status==='cerrado'?'Modificar el cierre importado':'Conciliar el cierre importado'}</b><p>Las ventas del dÃ­a y la referencia fiscal mensual se conservan. AquÃ­ se comprueban la apertura, los movimientos de efectivo y el dinero que queda en cada caja. Completa los campos vacÃ­os con el dato real, o con 0 si confirmas que no hubo movimiento. No se inventa el reparto entre cajas.</p><p>Referencia de la tienda: tarjeta ${JSON.parse(row.source_ref).card_sales==null?'sin anotaciÃ³n':money(JSON.parse(row.source_ref).card_sales)} Â· retiradas ${JSON.parse(row.source_ref).withdrawals==null?'sin anotaciÃ³n':money(JSON.parse(row.source_ref).withdrawals)} Â· ventas del dÃ­a registradas ${money(row.reported_total_sales)}.</p></section>`:''}
  <div class="record-toolbar"><div><button class="btn link tc-back-btn" data-action="closing-back">â† Volver a cierres</button><div class="eyebrow">Cajas Â· ${row?'Cierre '+fmtDate(row.business_date):'Nuevo cierre'}</div><h2>${row?esc(storeName(row.store_id)):'Nuevo cierre de caja'}</h2></div><div>${row?stateBadge(row.status):'<span class="badge info">Nuevo</span>'}</div></div>
  <div class="record-layout">
   <div class="record-main stack">
    <section class="card card-pad">
     <div class="section-head"><div><h3>Datos del cierre</h3><p>Indica la tienda y el dÃ­a trabajado. DespuÃ©s completa cada caja por separado.</p></div></div>
     <div class="form-grid" style="margin-top:14px">
      ${selectField('Tienda','clStore',storeOptions,sid,locked||sourceReconcile?'disabled':'')}
      ${formField('Fecha','clDate',recordDate,'date',locked||sourceReconcile?'disabled':'')}
      ${formField('Total ventas','clReported',sourceReconcile&&!sourceClosingReconciled(row)?'':row?.reported_total_sales??'','number','step="0.01" min="0" '+(locked?'disabled':''))}
      <p class="small muted wide" id="clSalesHint">Si indicas las ventas de cada caja, el total de la tienda se suma automÃ¡ticamente. Si solo dispones del total de tienda, puedes conservarlo sin inventar un reparto.</p>
      ${!locked&&!sourceReconcile?selectField('Estado al guardar','clSaveStatus',[{value:'cerrado',label:'Conciliar y aceptar el cierre'},{value:'borrador',label:'Borrador Â· terminar despuÃ©s'}],'cerrado'):''}
      <label class="wide">Observaciones<textarea id="clNotes" rows="3" ${locked?'disabled':''}>${esc(row?.notes||'')}</textarea></label>
     </div>
    </section>
    <section class="stack" id="closingDrawers">${drawers.map(d=>drawerEditor(d,row,locked)).join('')||'<div class="note bad">Esta tienda no tiene cajas activas configuradas.</div>'}</section>
   </div>
   <aside class="record-side">
    <section class="card card-pad sticky-summary">
     <h3>Resumen</h3>
     ${row?.reported_total_sales!=null?`<div class="summary-row"><span>Total ventas anotado</span><strong>${money(row.reported_total_sales)}</strong></div>`:''}
     <div class="summary-row"><span>Total calculado (cajas)</span><strong id="clCalcTotal">${money(calculated)}</strong></div>
     <div class="summary-row"><span>Diferencia sin justificar</span><strong id="clDifference" class="${Math.abs(Number(row?.difference||0))>.01?'danger-text':'good-text'}">${row?.reported_total_sales==null?'Sin total para comparar':money(row?.difference||0)}</strong></div>
     <p class="small" id="clPendingDiscrepancy" role="status"></p>
     <div class="note" style="margin-top:12px">Las ventas en efectivo se obtienen con el dinero que queda, mÃ¡s lo retirado y los gastos pagados en caja, menos el dinero con el que abriste. Las entradas y otras salidas se ajustan aparte. No confundas las ventas con lo que dejas para maÃ±ana.</div>
     <div class="stack" style="margin-top:14px">
      ${closingHasOrigin(row)?btn('Ver registro anterior','closing-view-source','secondary',`data-id="${row.id}"`):''}
      ${row&&locked?btn('Reabrir cierre','closing-reopen','secondary',`data-id="${row.id}"`):sourceReconcile?'':btn('Guardar para terminar despuÃ©s','closing-save-draft','secondary',row?`data-id="${row.id}"`:'')}
      ${row&&!locked?btn('Entrar al TPV','closing-open-tpv','secondary',`data-id="${row.id}"`):''}
      ${!locked?btn(sourceReconcile?'Comprobar y cerrar':drawers.length>1?'Cerrar las cajas':'Cerrar caja','closing-save-close','primary',row?`data-id="${row.id}"`:''):''}
      ${row?btn('Eliminar','closing-delete','danger',`data-id="${row.id}"`):''}
     </div>
    </section>
   </aside>
  </div>
 </div>`;
}

export function sourceClosingRecordHtml(row,{embedded=false}={}){
 let origin;try{origin=JSON.parse(row.source_ref)}catch{throw new Error('No se puede leer el origen del cierre importado.');}
 if(origin?.kind!=='closing_source_snapshot'||!Array.isArray(origin.drawers))throw new Error('El origen del cierre importado estÃ¡ incompleto.');
 const amount=value=>value==null?'Sin anotaciÃ³n':money(value);
 return `<div class="page record-page"><div class="record-toolbar"><div>${embedded?'':btn('â† Volver a cierres','closing-back','link tc-back-btn')}<div class="eyebrow">Cierre de caja Â· ${fmtDate(row.business_date)}</div><h2>${esc(storeName(row.store_id))}</h2></div><span class="badge ${row.status==='cerrado'||acceptedClosing(row)?'good':'warn'}">${acceptedClosing(row)?'Conciliado y aceptado':row.status==='cerrado'?'Conciliado':'Pendiente de conciliaciÃ³n'}</span></div>
 <section class="card card-pad"><h3>Datos del registro anterior</h3><p>Datos conservados sin repartir tarjetas ni retiradas entre cajas cuando el origen solo indica el total de tienda.</p>${origin.missing_drawers?.length?`<p class="note warn">Sin captura de ${esc(origin.missing_drawers.join(', '))} en esta fecha. No se ha creado una caja con importes a cero.</p>`:''}${table([
 {label:'Caja',html:d=>esc(d.name)}, {label:'Dinero que quedÃ³ del cierre anterior',html:d=>amount(d.opening)},
 {label:sourceClosingReconciled(row)?'Importe Â«al finÂ» de la captura':'Ventas del dÃ­a anotadas',html:d=>amount(d.al_fin)}, {label:'Dinero para abrir el siguiente dÃ­a',html:d=>amount(d.closing)},
 {label:'AnotaciÃ³n original',html:d=>esc(d.comment)}, {label:'Referencia',html:d=>esc(d.source_id)}
 ],origin.drawers)}</section>
 <section class="card card-pad"><h3>Excel de la misma tienda</h3><div class="summary-row"><span>Tarjeta Â· venta ${fmtDate(row.business_date)}</span><strong>${amount(origin.card_sales)}</strong></div><p class="small muted">Ingreso en banco: ${fmtDate(origin.bank_date)}. ${esc(origin.book)} Â· filas ${esc((origin.card_rows||[]).join(', ')||'sin anotaciÃ³n')}.</p>
 <div class="summary-row"><span>Retiradas registradas Â· total tienda</span><strong>${amount(origin.withdrawals)}</strong></div><p class="note">${(origin.expected_drawers??origin.drawers.length)>1?'El reparto de las retiradas entre Vape y Head no figura en el Excel. Se conserva el total de tienda, sin asignarlo a una caja ficticiamente.':'Importe de la caja de este establecimiento.'}</p></section>
 <section class="card card-pad"><h3>Ventas e ingresos fiscales</h3><p>${row.include_in_income===false?(closingMonthlyReference(row)?`Fiscalidad utiliza la referencia mensual registrada: ${money(closingMonthlyReference(row).amount)} para esta tienda. Este cierre se conserva para contrastar el detalle; no se aÃ±ade otra vez al total mensual. ${(()=>{try{return !acceptedClosing(row)&&JSON.parse(closingMonthlyReference(row).notes).gestoria_income_compared===false?'Origen: Excel original; pendiente de contraste con el libro de ingresos de gestorÃ­a.':''}catch{return ''}})()}`:'No hay una referencia fiscal mensual que cubra este cierre.'): sourceClosingReconciled(row)?`Se incorporan ${money(closingIncomeAmount(row))} de ventas verificadas. Las tarjetas y retiradas no se suman de nuevo.`:'El cierre requiere comprobaciÃ³n: el origen no acredita todavÃ­a unas ventas conciliadas. Revisa los datos antes de aceptarlo.'} Conciliar el efectivo no cambia por sÃ­ solo el criterio fiscal ni corrige importes de gestorÃ­a.</p><details><summary>Notas conservadas del registro anterior</summary><p>${esc(String(row.notes||'').replace('Este registro no se suma a los ingresos fiscales.',''))}</p></details><div class="form-actions">${!embedded&&(!state.data.settings?.closed_through||row.business_date>state.data.settings.closed_through)?btn(row.status==='cerrado'||acceptedClosing(row)?'Modificar cierre':'Conciliar cierre','closing-reconcile-source','primary',`data-id="${row.id}"`):''}</div></section></div>`;
}

export function expenseLineRow(line={},index=0,categories=[]){
 return `<div class="expense-line" data-line-index="${index}">
  <div class="form-grid">
   ${selectField('CategorÃ­a',`exLineCategory_${index}`,[{value:'',label:'Sin categorÃ­a'},...categories],line.category_id||'')}
   ${formField('DescripciÃ³n',`exLineDesc_${index}`,line.description||'')}
   ${formField('Base',`exLineBase_${index}`,line.base_amount??'','number','step="0.01"')}
   ${formField('IVA (%)',`exLineVat_${index}`,line.vat_rate??21,'number','step="0.1" min="0"')}
   ${formField('Recargo (%)',`exLineRe_${index}`,line.re_rate??0,'number','step="0.1" min="0"')}
   ${formField('RetenciÃ³n (%)',`exLineWh_${index}`,line.withholding_rate??0,'number','step="0.1" min="0"')}
   ${selectField('Modelo',`exLineModel_${index}`,[{value:'',label:'Sin modelo'},{value:'111',label:'111 Â· NÃ³minas y profesionales'},{value:'115',label:'115 Â· Alquiler del local'}],line.withholding_model||'')}
   ${formField('% deducible',`exLineDedPct_${index}`,line.deductible_pct??100,'number','min="0" max="100"')}
   <label class="check-field"><input id="exLineDed_${index}" type="checkbox" ${line.deductible_irpf===false?'':'checked'}> Este gasto reduce el IRPF</label>
   <label class="check-field"><input id="exLineFixed_${index}" type="checkbox" ${line.fixed_asset?'checked':''}> Equipo o inversiÃ³n para varios aÃ±os</label>
   ${formField('AÃ±os amortizaciÃ³n',`exLineAmort_${index}`,line.amortization_years??'','number','step="0.1" min="0"')}
  </div>
  <div class="inline-actions" style="justify-content:flex-end;margin-top:8px">${btn('Quitar lÃ­nea','expense-line-remove','danger',`data-index="${index}"`)}</div>
 </div>`;
}

export function expenseRecordHtml(row=null){
 const taxRecord=!!row?._taxPayment,isTax=taxRecord;
 const storeOptions=[{value:'',label:'ComÃºn al autÃ³nomo Â· ambas tiendas'},...editableReferences(state.data.stores,row?.store_id).map(s=>({value:s.id,label:s.name}))];
 const rawSuppliers=editableReferences(state.data.suppliers,row?.supplier_id);
 const supplierCounts=rawSuppliers.reduce((m,s)=>m.set(s.name,(m.get(s.name)||0)+1),new Map());
 const suppliers=[{value:'',label:'Proveedor manual'},...rawSuppliers.map(x=>{const dup=(supplierCounts.get(x.name)||0)>1;const suffix=dup?[x.store_id?storeName(x.store_id):'',x.tax_id||''].filter(Boolean).join(' Â· '):'';return {value:x.id,label:suffix?`${x.name} (${suffix})`:x.name};})];
 const categories=editableReferences(state.data.categories,row?state.data.expenseLines.filter(x=>x.expense_id===row.id).map(x=>x.category_id):[]).map(x=>({value:x.id,label:x.name||x.code||'CategorÃ­a'}));
 const lines=taxRecord?[{description:row.description,base_amount:row.amount_paid,vat_rate:0,re_rate:0,withholding_rate:0,deductible_irpf:false,deductible_pct:0}]:row?state.data.expenseLines.filter(x=>x.expense_id===row.id).sort((a,b)=>a.sort_order-b.sort_order):[{description:'',base_amount:'',vat_rate:21,re_rate:0,withholding_rate:0,deductible_irpf:true,deductible_pct:100,fixed_asset:false}];
 const doc=row?.document_id?state.data.documents.find(x=>x.id===row.document_id):null;
 const total=Number(row?.gross_expense??row?.accounting_amount??row?.amount_paid??0);
 return `<div class="page record-page">
  ${bookPaymentPending(row)?`<div class="note warn">Asiento fiscal contrastado con el libro de gestorÃ­a. El pago del banco estÃ¡ registrado en el Excel original y pendiente de conciliaciÃ³n; no significa que estÃ© impagado. El adjunto es un soporte del libro, no el documento individual original. ${esc(row.notes||'')}</div>`:''}
  <div class="record-toolbar"><div><button class="btn link tc-back-btn" data-action="expense-back">â† Volver a gastos</button><div class="eyebrow">Gastos Â· ${row?'Registro':'Nuevo'}</div><h2>${row?esc(row.supplier_name||'Gasto'):'Nuevo gasto'}</h2></div><div>${acceptedExpense(row)?acceptedBadge:row?(row.management_only?'<span class="badge warn">Solo control interno</span>':'<span class="badge info">Fiscal</span>'):'<span class="badge info">Nuevo</span>'}</div></div>
  <div class="record-layout">
   <div class="record-main stack">
    <section class="card card-pad"><div class="section-head"><div><h3>1 Â· Documento y proveedor</h3><p>La tienda clasifica el gasto. La factura recibida debe identificar a ${esc(state.data.settings?.business_name||'tu nombre como autÃ³nomo')} con su NIF y domicilio fiscal comunes.</p></div></div>
     <div class="form-grid" style="margin-top:14px">
      ${selectField('Tienda','exStore',storeOptions,expenseStoreSelection(row,stores(),taxRecord))}
      ${formField('Fecha','exDate',row?.expense_date||isoToday(),'date')}
      ${selectField('Proveedor guardado','exSupplierId',suppliers,row?.supplier_id||'')}
      ${formField('Proveedor','exSupplier',row?.supplier_name||'')}
      ${formField('NIF/CIF','exTax',row?.supplier_tax_id||'')}
      ${formField('NÂº factura / justificante','exInvoice',row?.invoice_number||'')}
      ${selectField('Tipo documento','exDocKind',[{value:'factura',label:'Factura'},{value:'rectificativa',label:'Rectificativa'},{value:'ticket',label:'Ticket'},{value:'nomina',label:'NÃ³mina'},{value:'seguridad_social',label:'Seguridad Social'},{value:'recibo',label:'Recibo'},{value:'otro',label:'Otro'},{value:'control_interno',label:'Control interno'},...(!row||taxRecord?[{value:'impuesto',label:'Pago de impuesto Â· solo control interno'}]:[])],row?.management_only&&row?.document_kind==='otro'?'control_interno':row?.document_kind||'factura')}
     </div>
     <div class="attachment-box" style="margin-top:14px">
      <div><b>Justificante</b><div class="small muted">${doc?esc(doc.original_name):'Sin archivo vinculado'}</div></div>
      <div class="inline-actions">${doc?btn('Vista previa','expense-document-preview','secondary',`data-id="${doc.id}"`):''}${doc?btn('Descargar','expense-document-download','secondary',`data-id="${doc.id}"`):''}${doc&&!taxRecord?btn('Quitar','expense-document-unlink','danger',`data-expense="${row.id}" data-document="${doc.id}"`):''}</div>
      <div class="expense-attachment-picker"><label class="file-picker">${doc?'Sustituir factura adjunta':'Seleccionar factura o justificante'}<input id="exFile" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls,.csv,.txt,.md"></label>
      <div id="exSelectedFile" class="small muted" aria-live="polite">No se ha seleccionado una factura nueva.</div><p class="small muted">Si aÃºn no has recibido la factura, conserva este gasto y adjÃºntala aquÃ­ cuando estÃ© disponible. Subir el archivo no cambia los importes ni lo marca como revisado. Si la factura ya figura en otro gasto, vincula el pago a ese registro; no registres el coste dos veces.</p>
      ${btn('Vista previa antes de guardar','expense-file-preview','secondary','id="exFilePreview" disabled')}${row?btn('Guardar solo adjunto',taxRecord?'expense-tax-attach-save':'expense-attach-save','primary',`data-id="${row.id}"`):''}</div>
     </div>
    </section>
    ${!taxRecord?`<section class="card card-pad"><h3>CategorÃ­a del pago en el Excel</h3><p>Elige cÃ³mo quieres agrupar y colorear este gasto en los diarios mensuales.</p><div class="form-grid" style="margin-top:14px">${selectField('CategorÃ­a del pago en el Excel','exReportGroup',[{value:'',label:'AutomÃ¡tico Â· categorÃ­a del gasto / color original'},...EXPENSE_REPORT_GROUPS.map(g=>({value:g.value,label:g.label+' Â· '+({other:'verde',payroll:'naranja',orders:'azul',fixed:'amarillo',irpf:'verde claro'})[g.value]}))],expenseReportOverride(row))}</div><p class="small muted">Esta elecciÃ³n tiene prioridad sobre el color importado y el de la categorÃ­a general. Solo cambia su presentaciÃ³n y subtotal en el Excel; no cambia importes, impuestos ni conciliaciÃ³n.</p>${row?`<div class="form-actions">${btn('Guardar solo categorÃ­a del Excel','expense-report-group-save','secondary',`data-id="${row.id}"`)}</div><p class="small muted">Disponible tambiÃ©n en periodos cerrados. Guarda Ãºnicamente esta elecciÃ³n, sin guardar otros cambios que hayas escrito en la ficha. Esos cambios permanecen en pantalla pendientes de guardar.</p>`:'<p class="small muted">Se guarda al pulsar Guardar en el gasto nuevo.</p>'}</section>`:''}
    <section class="card card-pad"><div class="section-head"><div><h3>2 Â· Conceptos</h3><p>Una factura puede tener varias lÃ­neas fiscales. Para un abono de proveedor, selecciona Â«RectificativaÂ» e introduce las bases y el importe devuelto con signo negativo; los porcentajes siguen positivos.</p></div>${btn('+ AÃ±adir lÃ­nea','expense-line-add','secondary')}</div>
     <p id="exTaxConcept" class="note" hidden>Pago de impuesto Â· solo control interno. Indica el importe y su fecha de pago en Â«Tratamiento generalÂ». No tiene IVA, recargo ni gasto fiscal deducible.</p><div id="expenseLines" class="stack" style="margin-top:14px">${lines.map((l,i)=>expenseLineRow(l,i,categories)).join('')}</div>
    </section>
    <section class="card card-pad"><div class="section-head"><div><h3>3 Â· Tratamiento general</h3><p>Control interno, pago y observaciones.</p></div></div>
     <div class="form-grid" style="margin-top:14px">
      <div id="exTaxPaymentFields" class="wide form-grid" ${isTax?'':'hidden'}>
       ${selectField('Impuesto pagado','exTaxPaymentModel',[{value:'130',label:'130 Â· IRPF del autÃ³nomo'},{value:'111',label:'111 Â· Retenciones de nÃ³minas y profesionales'},{value:'115',label:'115 Â· Retenciones del alquiler'},{value:'309',label:'309 Â· IVA ocasional'}],row?._taxPayment?.tax_type||'130')}
       ${formField('AÃ±o del impuesto','exTaxPaymentYear',row?._taxPayment?.fiscal_year||Number(isoToday().slice(0,4)),'number','min="2020" max="2100"')}
       ${selectField('Trimestre del impuesto','exTaxPaymentQuarter',[1,2,3,4].map(q=>({value:String(q),label:q+'T'})),String(row?._taxPayment?.quarter||Math.ceil(Number(isoToday().slice(5,7))/3)))}
       <p class="small muted wide">Pago comÃºn del autÃ³nomo. Se guarda una sola vez y tambiÃ©n aparece en Fiscalidad. Elige el trimestre al que corresponde, aunque se pague despuÃ©s.</p>
      </div>
      <label class="check-field wide emphasis-check"><input id="exManagement" type="checkbox" ${row?.management_only?'checked':''}> Solo informaciÃ³n interna Â· excluir del cÃ¡lculo fiscal</label>
      <label class="check-field wide"><input id="exFiscalReviewed" type="checkbox" ${row?.fiscal_reviewed===true?'checked':''}> He cotejado el documento, sus conceptos e impuestos; gasto fiscal revisado</label>
      <p class="small muted wide">Un gasto nuevo permanece sin revisar hasta que marques esta casilla. Los gastos internos nunca se incluirÃ¡n en el cÃ¡lculo fiscal.</p>
      ${formField('Tipo interno','exPersonnelKind',row?.personnel_kind||'')}
      ${selectField('Forma de pago','exPayment',[...(taxRecord?[{value:'',label:'No indicado'}]:[]),{value:'efectivo',label:'Efectivo'},{value:'tarjeta',label:'Tarjeta'},{value:'transferencia',label:'Transferencia'},{value:'bizum',label:'Bizum'},{value:'domiciliado',label:'Domiciliado'},{value:'otro',label:'Otro'}],row?.payment_method||(taxRecord?'':'tarjeta'))}
      ${selectField('Estado de pago','exPaidStatus',[{value:'pagado',label:'Pagado'},{value:'pendiente',label:'Pendiente'},{value:'parcial',label:'Parcial'}],row?.paid_status||'pagado')}
      ${formField('Fecha de pago','exPaidDate',row?.paid_date||(row?'':isoToday()),'date')}
      ${formField('Importe pagado / devuelto','exPaidAmount',row?.amount_paid??'','number','step="0.01"')}
      <label class="wide">Observaciones<textarea id="exNotes" rows="4">${esc(row?.notes||'')}</textarea></label>
     </div>
    </section>
   </div>
   <aside class="record-side"><section class="card card-pad sticky-summary"><h3>Resumen</h3>
    <div class="summary-row"><span>Base</span><strong id="exSumBase">${money(row?.base_amount||0)}</strong></div>
    <div class="summary-row"><span>IVA</span><strong id="exSumVat">${money(row?.vat_amount||0)}</strong></div>
    <div class="summary-row"><span>Recargo</span><strong id="exSumRe">${money(row?.re_amount||0)}</strong></div>
    <div class="summary-row"><span>RetenciÃ³n</span><strong id="exSumWh">${money(row?.withholding_amount||0)}</strong></div>
    <div class="summary-row"><span>Total gasto</span><strong id="exSumTotal">${money(total)}</strong></div>
    <div class="stack" style="margin-top:14px">${row&&!taxRecord?btn('Eliminar gasto','expense-delete','danger',`data-id="${row.id}"`):''}${btn('Guardar','expense-save','primary',row?`data-id="${row.id}"`:'')}${btn('Cancelar','expense-back','secondary')}</div>
   </section></aside>
  </div>
 </div>`;
}

export function invoiceLineRow(line={},index=0){
 return `<div class="invoice-line" data-line-index="${index}">
  <div class="form-grid">
   ${formField('DescripciÃ³n',`ivDesc_${index}`,line.description||'')}
   ${formField('Cantidad',`ivQty_${index}`,line.quantity??1,'number','step="0.01"')}
   ${formField('Precio sin IVA',`ivUnit_${index}`,line.unit_price_base??'','number','step="0.000001"')}
   ${formField('Descuento (%)',`ivDisc_${index}`,line.discount_pct??0,'number','step="0.1" min="0" max="100"')}
   ${formField('IVA (%)',`ivVat_${index}`,line.vat_rate??state.data.settings?.default_sales_vat_rate??21,'number','step="0.1" min="0"')}
  </div>
  <div class="inline-actions" style="justify-content:flex-end;margin-top:8px">${btn('Quitar lÃ­nea','invoice-line-remove','danger',`data-index="${index}"`)}</div>
 </div>`;
}

export function invoiceRecordHtml(row=null,docType='factura',invoiceKind='invoice',origin='totus'){
 const draft=row||getView('facturacion').prestashopDraft;
 const isProforma=docType==='proforma';
 const isRect=invoiceKind==='rectifying';
 const isExternal=origin==='externa';
 const originalId=isRect?(row?.rectified_invoice_id||getView('facturacion').rectifiedInvoiceId):null;
 const rectified=state.data.invoices.find(x=>x.id===originalId);
 const rectifiedOptions=[{value:'',label:'Selecciona la factura emitida'},...state.data.invoices.filter(x=>x.id!==row?.id&&x.document_type==='factura'&&x.status==='emitida').map(x=>({value:x.id,label:(x.display_number||x.external_number_text||'Factura')+' Â· '+fmtDate(x.issue_date)+' Â· '+x.customer_name}))];
 const storeOptions=editableReferences(state.data.stores,draft?.store_id).map(s=>({value:s.id,label:s.name}));
 const view=getView('facturacion');
 const selectedStore=draft?.store_id||rectified?.store_id||view.storeId||storeOptions[0]?.value||'';
 const series=state.data.series.filter(s=>s.id===draft?.series_id||s.active!==false&&Number(s.year)===Number(String(draft?.issue_date||isoToday()).slice(0,4))&&s.document_type===docType&&(!s.store_id||s.store_id===selectedStore)&&(!isProforma?s.series_kind===(isRect?'rectifying':'invoice'):true)).sort((a,b)=>Number(!!a.store_id)-Number(!!b.store_id)).map(s=>({value:s.id,label:s.code}));
 const activeTemplates=state.data.templates.filter(x=>x.id===draft?.template_id||x.active!==false&&(!x.store_id||x.store_id===selectedStore));
 const defaultTemplate=activeTemplates.find(x=>x.store_id===selectedStore&&(isProforma?x.default_proforma:x.default_invoice))
   ||activeTemplates.find(x=>!x.store_id&&(isProforma?x.default_proforma:x.default_invoice));
 const configuredTemplate=state.data.templates.find(t=>t.id===draft?.template_id)||defaultTemplate;
 const templates=[{value:'',label:'Sin plantilla'},...activeTemplates.map(x=>({value:x.id,label:x.name+(x.store_id?' Â· '+storeName(x.store_id):' Â· General')}))];
 const customers=[{value:'',label:'Cliente nuevo / manual'},...editableReferences(state.data.customers,draft?.customer_id).map(x=>({value:x.id,label:x.name}))];
 const lines=row?state.data.invoiceLines.filter(x=>x.invoice_id===row.id).sort((a,b)=>a.sort_order-b.sort_order):draft?.prestashop_source?draft.lines:isRect&&rectified?state.data.invoiceLines.filter(x=>x.invoice_id===rectified.id).sort((a,b)=>a.sort_order-b.sort_order).map(x=>({...x,quantity:-Number(x.quantity)})):[{description:'',quantity:1,unit_price_base:'',discount_pct:0,vat_rate:state.data.settings?.default_sales_vat_rate??21}];
 const original=row?.source_document_id?state.data.documents.find(x=>x.id===row.source_document_id):null;
 const title=isProforma?'Proforma':isRect?'Factura rectificativa':isExternal?'Factura externa':'Factura';
 const issued=!!row&&row.status!=='borrador',lock=issued?'disabled':'';
 return `<div class="page record-page">
  <div class="record-toolbar"><div><button class="btn link tc-back-btn" data-action="invoice-back">â† Volver a facturaciÃ³n</button><div class="eyebrow">FacturaciÃ³n Â· ${title}</div><h2>${row?esc(row.display_number||row.external_number_text||'Borrador'):'Nueva '+title.toLowerCase()}</h2></div><div class="inline-actions">${btn('Vista previa ampliada','invoice-draft-preview','secondary')}${row?stateBadge(row.status):'<span class="badge info">Nuevo</span>'}</div></div>
  ${draft?.prestashop_source?'<section class="note"><b>Borrador preparado desde PrestaShop</b><p>Comprueba el cliente y el documento original antes de emitir. No se ha asignado nÃºmero ni registrado una venta adicional.</p></section>':''}<p class="small muted invoice-issuer-note">Emisor: <b>${esc(state.data.settings?.business_name||'Titular pendiente de configurar')}</b>. NIF y domicilio fiscal comunes. Elige la tienda para aplicar su logo; la serie de facturas es compartida.</p><div class="record-layout invoice-workspace">
   <div class="record-main stack">
    <section class="card card-pad"><div class="section-head"><div><h3>1 Â· Documento</h3><p>Serie, fechas y referencia.</p></div></div>
     <div class="form-grid" style="margin-top:14px">
      ${selectField('Tienda','ivStore',storeOptions,selectedStore,draft?.purchase_order_ref?.startsWith('prestashop:')?'disabled':lock)}
      ${selectField('Serie','ivSeries',series,draft?.series_id||series[0]?.value||'',lock)}
      ${formField('Fecha emisiÃ³n','ivDate',draft?.issue_date||isoToday(),'date',lock)}
      ${formField('Fecha operaciÃ³n','ivOperation',draft?.operation_date||'','date',lock)}
      ${formField('Fecha vencimiento','ivDue',draft?.due_date||'','date',lock)}
      ${isExternal?formField('NÃºmero externo','ivExternalNumber',row?.external_number_text||'','text',lock):''}
      ${formField('Referencia pedido','ivPO',draft?.purchase_order_ref||'','text',draft?.purchase_order_ref?.startsWith('prestashop:')?'disabled':lock)}
      ${isRect?selectField('Factura original','ivRectifiedInvoice',rectifiedOptions,originalId||'',lock):''}
      ${isRect?`<label class="wide">Motivo de rectificaciÃ³n<textarea id="ivRectificationReason" rows="2" ${lock}>${esc(row?.rectification_reason||'')}</textarea></label><p class="note wide">RectificaciÃ³n por diferencias: las lÃ­neas indican el importe que se aÃ±ade o se resta a la factura original. Introduce una cantidad negativa para una devoluciÃ³n.</p>`:''}
     </div>
     ${isExternal?`<div class="attachment-box" style="margin-top:14px"><div><b>Original obligatorio</b><div class="small muted">${original?esc(original.original_name):'Sin archivo original'}</div></div><div class="inline-actions">${original?btn('Vista previa','invoice-source-preview','secondary',`data-id="${original.id}"`):''}${original?btn('Descargar','invoice-source-download','secondary',`data-id="${original.id}"`):''}</div>${!issued?'<label class="file-picker">Seleccionar original<input id="ivSourceFile" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"></label>':''}</div>`:''}
    </section>
    <section class="card card-pad"><div class="section-head"><div><h3>2 Â· Cliente</h3></div></div><div class="form-grid" style="margin-top:14px">
      ${selectField('Cliente guardado','ivCustomerId',customers,draft?.customer_id||'',lock)}
      ${formField('Cliente','ivCustomer',draft?.customer_name??rectified?.customer_name??'','text',lock)}
      ${formField('NIF/CIF','ivTax',draft?.customer_tax_id??rectified?.customer_tax_id??'','text',lock)}
      ${formField('Email','ivEmail',draft?.customer_email??rectified?.customer_email??'','email',lock)}
      <label class="wide">DirecciÃ³n<textarea id="ivAddress" rows="2" ${lock}>${esc(draft?.customer_address??rectified?.customer_address??'')}</textarea></label>
     </div></section>
    <section class="card card-pad"><div class="section-head"><div><h3>3 Â· LÃ­neas</h3><p>Conceptos facturados.</p></div>${!issued?btn('+ AÃ±adir lÃ­nea','invoice-line-add','secondary'):''}</div><div id="invoiceLines" class="stack" style="margin-top:14px">${lines.map((l,i)=>issued?invoiceLineRow(l,i).replaceAll('<input ','<input disabled ').replaceAll('data-action="invoice-line-remove"','disabled data-action="invoice-line-remove"'):invoiceLineRow(l,i)).join('')}</div></section>
    <section class="card card-pad"><div class="section-head"><div><h3>4 Â· Cobro${issued&&!isProforma?' Â· editable tras emitir':' y notas'}</h3><p>${issued&&!isProforma?'Solo estos datos de cobro pueden cambiar despuÃ©s de emitir.':'Forma de pago, estado y notas internas.'}</p></div></div><div class="form-grid" style="margin-top:14px">
      ${formField('Concepto general','ivConcept',draft?.concept||'','text',lock)}
      ${selectField('Forma de pago','ivPayment',[{value:'efectivo',label:'Efectivo'},{value:'tarjeta',label:'Tarjeta'},{value:'transferencia',label:'Transferencia'},{value:'bizum',label:'Bizum'},{value:'domiciliado',label:'Domiciliado'},{value:'otro',label:'Otro'}],draft?.payment_method||'transferencia')}
      ${!isProforma?selectField(isRect?'Estado de liquidaciÃ³n':'Estado de cobro','ivPaidStatus',[{value:'pendiente',label:'Pendiente'},{value:'pagada',label:isRect?'Saldada':'Pagada'},{value:'parcial',label:'Parcial'}],draft?.paid_status||'pendiente'):''}
      ${!isProforma?formField(isRect?'Fecha de liquidaciÃ³n':'Fecha de cobro','ivPaidDate',draft?.paid_date||'','date'):''}
      ${!isProforma?formField(isRect?'Importe cobrado o devuelto':'Importe cobrado','ivPaidAmount',draft?.paid_amount??0,'number','step="0.01" min="0"'):''}
      ${isRect?'<p class="note wide">En una rectificativa negativa, este importe corresponde al dinero devuelto al cliente y se escribe en positivo. Deja Pendiente si todavÃ­a no se ha devuelto.</p>':''}
      ${!isProforma?`<label class="check-field wide"><input id="ivIncludeIncome" type="checkbox" ${(draft?.include_in_income??(isRect?rectified?.include_in_income:false))?'checked':''} ${issued?'disabled':''}> Sumar esta factura a ingresos porque no estÃ¡ incluida en los cierres diarios</label>`:''}
      <label class="wide">Notas internas<textarea id="ivNotes" rows="3" data-template-default="${esc(configuredTemplate?.notes_default||'')}" ${issued?'disabled':''}>${esc(draft?.notes??configuredTemplate?.notes_default??'')}</textarea></label>
     </div></section>
    <details class="card card-pad design-details invoice-presentation"><summary><b>5 Â· Plantilla y presentaciÃ³n</b><span class="small muted">Secundario</span></summary><div class="form-grid invoice-presentation-fields" style="margin-top:14px">${selectField('Plantilla','ivTemplate',templates,draft?.template_id||defaultTemplate?.id||'',lock)}<label class="wide">TÃ©rminos<textarea id="ivTerms" rows="2" ${lock}>${esc(draft?.terms_text||'')}</textarea></label><label class="wide">Pie<textarea id="ivFooter" rows="2" ${lock}>${esc(draft?.footer_text||'')}</textarea></label></div></details>
   </div>
   <aside class="record-side"><section class="card card-pad sticky-summary"><h3>Resumen</h3><div class="summary-row"><span>Base</span><strong id="ivSumBase">${money(row?.base_amount||0)}</strong></div><div class="summary-row"><span>IVA</span><strong id="ivSumVat">${money(row?.vat_amount||0)}</strong></div><div class="summary-row"><span>Total</span><strong id="ivSumTotal">${money(row?.total_amount||0)}</strong></div><div class="stack" style="margin-top:14px">${row?.status==='borrador'||!row?btn('Guardar borrador','invoice-save','secondary',`${row?`data-id="${row.id}" `:''}data-type="${docType}" data-kind="${invoiceKind}" data-origin="${origin}"`):''}${row?.status==='borrador'?btn(isProforma?'Emitir proforma':'Emitir documento','invoice-finalize','primary',`data-id="${row.id}"`):''}${row&&issued&&!isProforma?btn(isRect?'Guardar liquidaciÃ³n':'Guardar cobro','invoice-payment-save','primary',`data-id="${row.id}"`):''}${row&&isProforma&&['emitida','aceptada'].includes(row.status)?btn('Convertir en factura','proforma-convert','primary',`data-id="${row.id}"`):''}${row?.status==='borrador'?btn('Eliminar borrador','invoice-delete','danger',`data-id="${row.id}"`):''}${row&&issued&&!isProforma?btn('Crear rectificativa','invoice-rectify','secondary',`data-id="${row.id}"`):''}${row&&issued?'<p class="small muted">La factura emitida conserva su numeraciÃ³n: para corregirla, crea una rectificativa.</p>':''}</div></section><section class="card card-pad invoice-preview-card"><h3>Vista previa en vivo</h3><p class="small muted">Se actualiza mientras completas el documento. No guarda ni emite la factura.</p><div id="invoiceDraftPreview" class="invoice-live-preview"></div></section></aside>
  </div>
 </div>`;
}

export function invoicePreview(row,logoUrl='',options={}){
 const lines=[...(options.lines||state.data.invoiceLines.filter(x=>x.invoice_id===row.id))].sort((a,b)=>a.sort_order-b.sort_order);
 const frozen=row.status!=='borrador'&&row.template_snapshot&&Object.keys(row.template_snapshot||{}).length?row.template_snapshot:null;
 const tpl=frozen||options.template||(state.data.templates.find(x=>x.id===row.template_id)||{});
 const title=row.document_type==='proforma'?(tpl.proforma_title||'FACTURA PROFORMA'):(row.invoice_kind==='rectifying'?'FACTURA RECTIFICATIVA':(tpl.invoice_title||'FACTURA'));
 const primary=tpl.primary_color||'#17365D',secondary=tpl.secondary_color||'#4472C4',biz=frozen?.issuer||state.data.settings||{};
 const paymentText=[row.payment_method?('Forma de pago: '+row.payment_method):'',row.paid_status&&row.document_type!=='proforma'?('Estado: '+row.paid_status):'',tpl.bank_details||'',row.terms_text||tpl.payment_terms_default||''].filter(Boolean).join(' Â· ');
 const textColor=tpl.text_color||'#17202A',font=tpl.font_family==='courier'?'Courier New, monospace':tpl.font_family==='georgia'?'Georgia, serif':tpl.font_family==='times'?'Times New Roman, serif':'Arial, Helvetica, sans-serif',style=({brand:'modern',clean:'minimal',compact:'classic'})[tpl.style]||tpl.style||'modern';
 const logoPosition=['center','right'].includes(tpl.logo_position)?tpl.logo_position:'left';
 const logo=logoUrl&&tpl.show_logo!==false?`<img src="${esc(logoUrl)}" alt="Logo" class="invoice-logo" style="width:${Math.max(10,Math.min(70,Number(tpl.logo_width_mm)||34))}mm;max-width:100%">`:'';
 return `<article class="invoice-preview invoice-style-${esc(style)}" style="--invoice-primary:${esc(primary)};--invoice-secondary:${esc(secondary)};--invoice-text:${esc(textColor)};--invoice-font:${esc(font)}">
  ${logo&&logoPosition!=='left'?`<div class="invoice-logo-banner invoice-logo-${logoPosition}">${logo}</div>`:''}
  <header class="invoice-document-head">
   <div class="invoice-company">
    ${logoPosition==='left'?logo:''}
    <div><b class="invoice-company-name">${esc(biz.business_name||'')}</b><div>${esc(biz.tax_id||'')}</div><div>${esc(biz.business_address||'')}</div>${tpl.show_company_email!==false&&biz.business_email?`<div>${esc(biz.business_email)}</div>`:''}${tpl.show_company_phone!==false&&biz.business_phone?`<div>${esc(biz.business_phone)}</div>`:''}</div>
   </div>
   <div class="invoice-identity"><div class="invoice-title">${esc(title)}</div><div class="invoice-number">${esc(row.display_number||row.external_number_text||'BORRADOR')}</div><div>EmisiÃ³n: <b>${fmtDate(row.issue_date)}</b></div>${row.operation_date?`<div>OperaciÃ³n: <b>${fmtDate(row.operation_date)}</b></div>`:''}${row.due_date?`<div>Vencimiento: <b>${fmtDate(row.due_date)}</b></div>`:''}</div>
  </header>
  ${tpl.header_text?`<div class="invoice-header-text">${esc(tpl.header_text)}</div>`:''}
  <section class="invoice-client-box"><div class="eyebrow">Cliente</div><b>${esc(row.customer_name||'â€”')}</b><div>${esc(row.customer_tax_id||'')}</div><div>${esc(row.customer_address||'')}</div>${row.customer_email?`<div>${esc(row.customer_email)}</div>`:''}</section>
  ${row.concept?`<div class="invoice-concept"><b>Concepto:</b> ${esc(row.concept)}</div>`:''}
  ${row.invoice_kind==='rectifying'?`<section class="invoice-payment-box"><b>RectificaciÃ³n por diferencias</b><div>Factura original: ${esc(row.rectified_invoice_snapshot?.number||'Pendiente')} Â· ${fmtDate(row.rectified_invoice_snapshot?.issue_date)}</div><div>Motivo: ${esc(row.rectification_reason||'Pendiente')}</div></section>`:''}
  <div class="invoice-lines-wrap">${table([
   {label:'DescripciÃ³n',html:l=>esc(l.description)},{label:'Cantidad',num:true,html:l=>String(l.quantity)},{label:'Precio',num:true,html:l=>moneyCell(l.unit_price_base)},
   {label:'Dto.',num:true,html:l=>`${Number(l.discount_pct||0).toFixed(1).replace('.',',')} %`},{label:'IVA',num:true,html:l=>`${Number(l.vat_rate||0).toFixed(1).replace('.',',')} %`},{label:'Total',num:true,html:l=>moneyCell(l.total_amount)}
  ],lines,{emptyTitle:'Sin lÃ­neas'})}</div>
  <div class="invoice-totals"><div class="summary-row"><span>Base imponible</span><strong>${money(row.base_amount)}</strong></div><div class="summary-row"><span>IVA</span><strong>${money(row.vat_amount)}</strong></div><div class="summary-row invoice-grand-total"><span>Total</span><strong>${money(row.total_amount)}</strong></div>${row.document_type!=='proforma'&&Number(row.paid_amount||0)>0?`<div class="summary-row"><span>${isInvoiceRefund(row)?'Devuelto':'Cobrado'}</span><strong>${money(row.paid_amount)}</strong></div><div class="summary-row"><span>${isInvoiceRefund(row)?'Pendiente de devolver':'Pendiente'}</span><strong>${money(invoiceOutstanding(row))}</strong></div>`:''}</div>
  ${paymentText&&tpl.show_payment_details!==false?`<section class="invoice-payment-box"><b>Pago</b><div>${esc(paymentText)}</div></section>`:''}
  ${(row.footer_text||tpl.footer_text)?`<footer class="invoice-footer">${esc(row.footer_text||tpl.footer_text)}</footer>`:''}
  ${options.actions===false?'':`<div class="form-actions no-print">${btn('Imprimir / Guardar PDF','invoice-print','primary',`data-id="${row.id}"`)}</div>`}
 </article>`;
}
