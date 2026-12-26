import {moneyCents as money} from '../utils.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import {ticketLogoData} from './ticket-branding.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
import {printTpvMarkup} from './documents.js?v=100bb449a7cf8fae4a119c2ac23cf72fe9602869';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=value=>value?new Date(value).toLocaleString('es-ES'):'—';
const label=method=>({cash:'Efectivo',card:'Tarjeta',bizum:'Bizum',transfer:'Transferencia',cheque:'Cheque',voucher:'Vale de descuento'}[method]||method);
export function cashReportHtml(report,{logoData=''}={}){
 if(!report||report.currency!=='EUR'||report.environment!=='qa'||!['open','closed'].includes(report.status)||
  report.cashSummaryHidden!==true&&!Number.isSafeInteger(report.expectedCashCents))throw Error('Informe de caja no válido.');
 if(report.cashSummaryHidden===true)return `<article class="tpv-cash-report"><h4>${report.status==='closed'?'Cierre de caja':'Informe de caja abierta'}</h4><p><strong>${esc(report.storeName)} · ${esc(report.drawerName)}</strong><br>Apertura: ${esc(date(report.openedAt))}<br>Cierre: ${esc(date(report.closedAt))}</p><p role="status">Los importes de este resumen están ocultos para tu cuenta. El cierre y los importes reales se conservan.</p>${report.unresolvedSales||report.pendingRefunds?'<p>Hay operaciones pendientes de recuperar.</p>':''}</article>`;
 const methods=[...new Set([...Object.keys(report.payments||{}),...Object.keys(report.refunds||{})])];
 const totalPaymentsCents=Object.values(report.payments||{}).reduce((s,v)=>s+(Number.isSafeInteger(v)?v:0),0);
 const totalRefundsCents=Object.values(report.refunds||{}).reduce((s,v)=>s+(Number.isSafeInteger(v)?v:0),0);
 const netSalesCents=totalPaymentsCents-totalRefundsCents;
 const averageTicketCents=Number(report.orderCount)>0?Math.round(totalPaymentsCents/Number(report.orderCount)):0;
 const cashInCents=Number.isSafeInteger(report.cashInCents)?report.cashInCents:(report.movements||[]).reduce((s,m)=>s+(m.kind==='cash-in'&&Number.isSafeInteger(m.amountCents)?m.amountCents:0),0);
 const cashOutCents=Number.isSafeInteger(report.cashOutCents)?report.cashOutCents:(report.movements||[]).reduce((s,m)=>s+(m.kind!=='cash-in'&&Number.isSafeInteger(m.amountCents)?m.amountCents:0),0);
 const hasMargin=report.showCost!==false&&Number.isSafeInteger(report.marginRevenueCents)&&Number.isSafeInteger(report.marginCostCents);
 const marginTotalLines=Number(report.marginTotalLines??0),marginCostLines=Number(report.marginCostLines??(hasMargin?1:0));
 const marginCents=hasMargin?report.marginRevenueCents-report.marginCostCents:null;
 const marginPct=hasMargin&&report.marginRevenueCents>0?((marginCents/report.marginRevenueCents)*100).toFixed(1).replace('.',',')+' %':'0,0 %';
 const marginScopeNote=marginTotalLines>0&&marginCostLines>0&&marginCostLines<marginTotalLines?` (${marginCostLines}/${marginTotalLines} líneas con coste)`:'';
 return `<article class="tpv-cash-report"><header class="tpv-cash-document-heading">${logoData?`<img src="${esc(ticketLogoData(logoData))}" alt="Logo del establecimiento" style="display:block;max-width:100%;max-height:70px;object-fit:contain;margin:0 auto 10px">`:''}<small>TOTUSTPV · CONTROL DE CAJA</small><h4>${report.status==='closed'?'Cierre de caja':'Informe de caja abierta'}</h4><span>${report.status==='closed'?'Sesión cerrada':'Sesión en curso'}</span></header>
  <p><strong>${esc(report.storeName)} · ${esc(report.drawerName)}</strong><br>Apertura: ${esc(date(report.openedAt))} · ${esc(report.openedByName)}<br>Cierre: ${esc(date(report.closedAt))}${report.closedAt?' · '+esc(report.closedByName):''}</p>
  <small>Consultado: ${esc(date(report.generatedAt))}</small><dl class="tpv-cash-document-totals">
   <div><dt>Fondo inicial</dt><dd>${money(report.openingCents)}</dd></div>
   <div><dt>Total ventas (cobrado)</dt><dd>${money(totalPaymentsCents)}</dd></div>
   <div><dt>Total devoluciones (reintegrado)</dt><dd>${money(totalRefundsCents)}</dd></div>
   <div><dt>Ventas netas</dt><dd>${money(netSalesCents)}</dd></div>
   ${Number.isSafeInteger(report.totalTaxExclCents)?`<div><dt>Base imponible (sin IVA)</dt><dd>${money(report.totalTaxExclCents)}</dd></div>`:''}
   ${Number.isSafeInteger(report.totalDiscountCents)&&report.totalDiscountCents>0?`<div><dt>Descuentos aplicados</dt><dd>−${money(report.totalDiscountCents)}</dd></div>`:''}
   <div><dt>Ticket medio</dt><dd>${money(averageTicketCents)}</dd></div>
   <div><dt>Pedidos / devoluciones</dt><dd>${report.orderCount} / ${report.refundCount}</dd></div>
   ${methods.map(method=>{const paid=report.payments?.[method]||0,ref=report.refunds?.[method]||0,net=paid-ref,netText=net<0?'−'+money(-net):money(net);return `<div><dt>${esc(label(method))}${ref>0?`<small>Cobros ${money(paid)} · Reintegros −${money(ref)}</small>`:''}</dt><dd>${netText}</dd></div>`;}).join('')}
   <div><dt>Entradas / retiradas de efectivo</dt><dd>${money(cashInCents)} / ${money(cashOutCents)}</dd></div>
   ${report.showCost!==false&&marginCostLines>0&&hasMargin?`<div><dt>Coste de mercancía${esc(marginScopeNote)}</dt><dd>${money(report.marginCostCents)}</dd></div><div><dt>Margen de ganancia${esc(marginScopeNote)}</dt><dd>${money(marginCents)} (${marginPct})</dd></div>`:(report.showCost!==false&&marginTotalLines>0?`<div><dt>Margen de ganancia</dt><dd>Sin coste registrado (0/${marginTotalLines} líneas)</dd></div>`:'')}
   <div class="tpv-cash-expected"><dt>Efectivo esperado</dt><dd>${money(report.expectedCashCents)}</dd></div>
   ${Number.isSafeInteger(report.reservedCashCents)&&report.reservedCashCents>0?`<div><dt>Efectivo reservado</dt><dd>${money(report.reservedCashCents)}</dd></div><div><dt>Efectivo disponible</dt><dd>${money(report.availableCashCents??(report.expectedCashCents-report.reservedCashCents))}</dd></div>`:''}
   ${report.status==='closed'?`<div><dt>Efectivo contado</dt><dd>${money(report.countedCents)}</dd></div><div class="tpv-cash-difference"><dt>Diferencia</dt><dd>${money(report.differenceCents)}</dd></div>`:''}</dl>
  ${report.note?`<p>Observaciones: ${esc(report.note)}</p>`:''}
  ${report.unresolvedSales||report.pendingRefunds?'<p>Hay operaciones pendientes de recuperar. Este informe no es un cierre definitivo.</p>':''}
  <h4>Movimientos de efectivo</h4>${(report.movements||[]).map(row=>`<p><strong>${row.kind==='cash-in'?'Entrada':'Retirada'} · ${money(row.amountCents)}</strong><br>${esc(row.reason)}<small>${esc(date(row.recordedAt))}</small></p>`).join('')||'<p>Sin movimientos de efectivo.</p>'}
  ${report.movementCount>(report.movements?.length||0)?'<p>Se muestran los últimos 200 movimientos. El resumen incluye todos.</p>':''}</article>`;
}
export function createCashReportsPanel({adapter,getLogo=()=>'',canReadCost=()=>true,capturePrintContext=()=>()=>true,canOpenCentral=()=>false}){
 let visible=false,rows=[],report=null,dateFrom='',dateTo='';
 const reset=()=>{visible=false;rows=[];report=null;dateFrom='';dateTo='';};
 const madridDay=iso=>{if(!iso)return '';const d=new Date(iso);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(d);};
 const filteredRows=()=>rows.filter(row=>{const day=madridDay(row.openedAt);if(dateFrom&&day&&day<dateFrom)return false;if(dateTo&&day&&day>dateTo)return false;return true;});
 async function select(id){
  const data=await adapter().cashReports({sessionId:id});
  if(data.length!==1)throw Error('No se encuentra este informe en la caja seleccionada.');
  report={...data[0],showCost:canReadCost()===true};
 }
 return {reset,isOpen:()=>visible,selectedSession:()=>report?.sessionId,
  async open(){visible=true;dateFrom='';dateTo='';rows=await adapter().cashReports();report=null;if(rows.length)await select(rows[0].sessionId);},
  html(){if(!visible)return '';const visibleRows=filteredRows();return `<section class="card card-pad tpv-cash-reports" aria-label="Informes de caja"><header class="inline-actions"><h3>Informes de caja · últimas 30 sesiones</h3><button type="button" class="btn secondary" data-tpv-report-action="close">Cerrar informes</button></header>
   <div class="inline-actions" style="flex-wrap:wrap;gap:8px;align-items:end;margin:6px 0"><label>Desde<input type="date" data-tpv-report-from value="${esc(dateFrom)}"></label><label>Hasta<input type="date" data-tpv-report-to value="${esc(dateTo)}"></label>${dateFrom||dateTo?'<button type="button" class="btn secondary" data-tpv-report-action="clear-dates">Limpiar fechas</button>':''}</div>
   ${visibleRows.length?`<label>Sesión de caja<select data-tpv-report-id>${visibleRows.map(row=>`<option value="${esc(row.sessionId)}" ${row.sessionId===report?.sessionId?'selected':''}>${esc(date(row.openedAt))} · ${esc(row.drawerName)} · ${row.status==='closed'?'cerrada':'abierta'}</option>`).join('')}</select></label>`:`<p>${rows.length?'No hay sesiones de caja en el rango de fechas seleccionado.':'Todavía no hay sesiones registradas para esta caja.'}</p>`}
   ${report?cashReportHtml(report,{logoData:getLogo()})+'<div class="inline-actions"><button type="button" class="btn secondary" data-tpv-report-action="print">Imprimir informe</button>'+(canOpenCentral()?'<button type="button" class="btn secondary" data-tpv-report-action="central">Ver en Cajas de Central</button>':'')+'</div>':''}</section>`;},
  async change(target){
   if(target.hasAttribute('data-tpv-report-from')){dateFrom=String(target.value||'');const vis=filteredRows();if(!vis.some(r=>r.sessionId===report?.sessionId)){report=null;if(vis.length)await select(vis[0].sessionId);}return true;}
   if(target.hasAttribute('data-tpv-report-to')){dateTo=String(target.value||'');const vis=filteredRows();if(!vis.some(r=>r.sessionId===report?.sessionId)){report=null;if(vis.length)await select(vis[0].sessionId);}return true;}
   if(!target.hasAttribute('data-tpv-report-id'))return false;await select(target.value);return true;
  },
  async click(target){if(!target.dataset.tpvReportAction)return false;
   if(target.dataset.tpvReportAction==='close')reset();
   else if(target.dataset.tpvReportAction==='clear-dates'){dateFrom='';dateTo='';const vis=filteredRows();if(!vis.some(r=>r.sessionId===report?.sessionId)){report=null;if(vis.length)await select(vis[0].sessionId);}}
   else if(target.dataset.tpvReportAction==='print'&&report)printTpvMarkup(cashReportHtml(report,{logoData:getLogo()}),'TotusTPV · informe de caja',{current:capturePrintContext()});return true;}
 };
}
