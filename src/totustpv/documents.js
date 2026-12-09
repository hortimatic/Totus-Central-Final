import {code128Modules} from './code128.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {barcodeSvg} from './barcode-labels.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {promotionReceiptHtml} from './promotions.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {loyaltyReceiptHtml} from './loyalty.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {ticketLogoData} from './ticket-branding.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {giftDiscountState,giftReceiptBase,giftReceiptWithDiscounts} from './gift-discounts.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {receiptPriceVisible,historicalGroupRate,receiptGroupDiscountHtml} from './receipt-discount-display.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {receiptVouchersHtml} from './receipt-vouchers.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {RECEIPT_MERCHANT_FIELDS,receiptOptions,receiptLogoUrl,receiptBarcodeUrl,receiptWebsiteUrl} from './receipt-options.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {taxSummaryHtml} from './tax-summary.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {receiptNumber} from './receipt-series.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {documentPaymentReferences} from './payment-reference.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {marginPercent} from '../calculations.js?v=767319d99276c2b3115fc432d5429e1745556622';
import {money as euros} from '../utils.js?v=767319d99276c2b3115fc432d5429e1745556622';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>euros(value/100);
const unitMoney=value=>euros(value/1000000,{minimumFractionDigits:2,maximumFractionDigits:6});
function linePriceDetails(line,o,gift){if(gift||!receiptPriceVisible(line,o))return '';
 return `${o.showUnitMeasure&&typeof line.unit_measure?.label==='string'&&line.unit_measure.label.length<=80&&Number.isSafeInteger(line.unit_measure.price_micros)&&line.unit_measure.price_micros>=0?`<small>${unitMoney(line.unit_measure.price_micros)} / ${esc(line.unit_measure.label)}</small>`:''}${o.showOriginalPrice&&Number.isSafeInteger(line.original_unit_tax_incl_micros)?`<small>Precio original: ${unitMoney(line.original_unit_tax_incl_micros)}</small>`:''}${o.showLineTax&&Number.isSafeInteger(line.tax_cents)?`<small>Impuesto de línea: ${money(line.tax_cents)}</small>`:''}`;}
const paymentLabel=method=>({cash:'Efectivo',card:'Tarjeta',bizum:'Bizum',transfer:'Transferencia'}[method]||method);
export function receiptLinePresentation(line,showAttributes=true){
 const valid=text=>typeof text==='string'&&Array.from(text).length<=512&&!/[\x00-\x1f\x7f]/.test(text);
 if(!valid(line.base_name)||!line.base_name.trim()||!valid(line.variant_name))return {name:line.name,variant:''};
 return {name:line.base_name,variant:showAttributes?line.variant_name:''};
}
function receiptLineRows(lines,o,gift,giftDiscounts=null){
 return lines.map((line,index)=>{
  const presentation=receiptLinePresentation(line,o.showAttributes);
  const name=`<strong class="tpv-receipt-item-title">${o.numberLines?`${index+1}. `:''}${esc(presentation.name)}</strong>`;
  const identification=[presentation.variant,o.showReferences?line.reference:''].filter(Boolean).map(esc).join(' · ');
  const giftAmount=giftDiscounts?.lines[index];
  const details=linePriceDetails(line,o,gift)+(!gift?receiptGroupDiscountHtml(line,o):giftDiscounts&&giftAmount>0?'<small>Descuento del artículo: −'+money(giftAmount)+'</small>':'');
  const discount=Number.isSafeInteger(line.line_discount_cents)&&line.line_discount_cents>0?'−'+money(line.line_discount_cents):'—';
  const unit=receiptPriceVisible(line,o)&&Number.isSafeInteger(line.unit_tax_incl_micros)?unitMoney(line.unit_tax_incl_micros):'—';
  return `<tr><td>${name}${identification?`<small class="tpv-receipt-item-identification">${identification}</small>`:''}${details?`<div class="tpv-receipt-item-details">${details}</div>`:''}</td><td>${esc(line.quantity)}</td>
   ${!gift&&o.showLineDiscount?`<td>${discount}</td>`:''}
   ${!gift&&o.showUnitPrice?`<td>${unit}</td>`:''}
   ${gift?'':`<td>${receiptPriceVisible(line,o)?money(line.line_cents):'—'}</td>`}</tr>`;
 }).join('');
}
function customerHtml(customer,o){if(!o.showCustomer||!customer?.invoice)return '';
 const address=a=>[a.address1,a.address2,[a.postcode,a.city].filter(Boolean).join(' '),a.country].filter(Boolean).map(esc).join(' · '),invoice=customer.invoice;
 return `<section class="tpv-receipt-customer" aria-label="Cliente"><strong>Cliente</strong><div>${esc(invoice.name)}</div>
  ${o.showCustomerCompany&&invoice.company?`<div>${esc(invoice.company)}</div>`:''}<p>${address(invoice)}</p>
  ${o.showCustomerPhone&&invoice.phone?`<div>Tel. ${esc(invoice.phone)}</div>`:''}${o.showCustomerEmail&&customer.email?`<div>${esc(customer.email)}</div>`:''}
  ${o.showAddressComment&&invoice.comment?`<p style="white-space:pre-wrap">${esc(invoice.comment)}</p>`:''}
  ${o.showDeliveryAddress&&customer.delivery?`<strong>Entrega</strong><div>${esc(customer.delivery.name)}</div><p>${address(customer.delivery)}</p>`:''}</section>`;}
function barcodeHtml(document,o,preview){if(!o.showBarcode)return '';
 const url=receiptBarcodeUrl(document.reference_barcode,document.reference);
 // Preserve the quiet zones and at least two thermal dots per module at 203 dpi when the paper allows it.
 const minNativeWidthMm=url?(code128Modules('R:'+document.reference).length+22)*.264:0;
 const local=(document.central_sale===true||!preview&&!url&&document.kind==='receipt')&&typeof document.reference==='string'&&/^[A-Za-z0-9/_-]{1,21}$/.test(document.reference)?barcodeSvg(code128Modules('R:'+document.reference)):null;
 const content=local?'<div class="tpv-local-barcode" style="width:'+o.barcodeWidth+'%;height:'+o.barcodeHeightMm+'mm;margin:0 auto;overflow:hidden">'+local.replace('<svg ','<svg style="display:block;width:100%;height:100%" ')+'</div>'+ (o.showOrderReference?'<small>'+esc(document.reference)+'</small>':''):preview?
  '<div class="tpv-sample-barcode" style="width:'+o.barcodeWidth+'%;height:'+o.barcodeHeightMm+'mm;margin:0 auto" aria-label="Ejemplo de código de barras"></div><small>Ejemplo · sin pedido real</small>':url?
  `<img class="tpv-reference-barcode" src="${url}" alt="Código de barras del pedido #${esc(document.order_id)}" style="display:block;box-sizing:border-box;width:min(100%,max(${o.barcodeWidth}%,${minNativeWidthMm.toFixed(2)}mm));height:${o.barcodeHeightMm}mm;margin:0 auto;background:#fff">${o.showOrderReference?`<small>${esc(document.reference)}</small>`:''}`:
  '<small>Código de barras no disponible. Usa el número de pedido.</small>';
 return `<figure class="tpv-order-barcode" style="margin:6px 0 0;text-align:center">${content}</figure>`;}
function cashTenderHtml(document,options){
 if(!options.showPayments||document.kind!=='receipt'||!Array.isArray(document.payment_intent))return '';
 const cash=document.payment_intent.filter(row=>row?.method==='cash');
 if(cash.length!==1)return '';
 const [{amount_cents:amount,received_cents:received}]=cash;
 if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(received)||amount<=0||received<amount||amount!==document.payments?.cash)return '';
 return `<div><dt>Entregado en efectivo</dt><dd>${money(received)}</dd></div><div><dt>Cambio</dt><dd>${money(received-amount)}</dd></div>`;
}
export function receiptHtml(document,options,{preview=false,designOnly=false}={}){
 if(!preview&&!document?.existing_document||!['receipt','gift','credit-note'].includes(document?.kind)||document.currency!=='EUR'||!Array.isArray(document.lines))throw Error('Documento no válido.');
 const gift=document.kind==='gift',o=receiptOptions(options),merchant={...document.merchant,...Object.fromEntries(Object.entries(RECEIPT_MERCHANT_FIELDS).filter(([key])=>o[key]).map(([key,field])=>[field,o[key]]))},giftDiscounts=gift&&o.showGiftDiscounts?giftDiscountState(document):null,logo=ticketLogoData(options?.logoData||'')||receiptLogoUrl(document.merchant_logo_origin,merchant.logo_path);
 const number=receiptNumber(document.ticket_number);
 const serial=gift?'REG-'+(number?.label||document.order_id):number?.label||document.return_reference||(document.order_id?'#'+document.order_id:'');
 let date=document.created_at;if(o.dateFormat!=='native'){const parsed=new Date(String(date).replace(' ','T'));if(Number.isFinite(parsed.getTime()))date=new Intl.DateTimeFormat('es-ES',{dateStyle:o.dateFormat==='long'?'long':'short',timeStyle:o.dateFormat==='long'?'medium':'short'}).format(parsed);}
 const title=document.kind==='credit-note'?o.returnTitle:gift?o.giftTitle:document.external_order?'Copia del pedido':o.title;
 const footerText=o.footer.split(/\r\n?|\n/).map(line=>line.replace(/[^\S\n]+/g,' ').trim()).join('\n').trim();
 const footer=footerText?`<p class="tpv-receipt-footer" style="white-space:pre-line;text-align:${o.footerAlign}">${esc(footerText)}</p>`:'';
 return `<article class="tpv-document" data-tc-static-table aria-label="Documento de venta" style="font-family:${o.fontFamily==='monospace'?'monospace':'Arial,sans-serif'};font-size:${o.fontSize}px"><header>${o.showLogo?logo?`<img class="tpv-receipt-logo" src="${esc(logo)}" alt="${esc(merchant.name)}" referrerpolicy="no-referrer" style="display:block;max-width:100%;max-height:${o.logoMaxHeight}px;object-fit:contain;margin:0 auto 6px">`:preview&&!designOnly?'<div class="tpv-sample-logo" aria-label="Ejemplo de logo">LOGO</div>':'':''}<div class="tpv-receipt-merchant" style="text-align:${o.headerAlign};font-size:${o.headerSize}px"><strong>${esc(merchant.name)}</strong>
  ${o.showAddress&&[merchant.address,merchant.address2].some(Boolean)?`<div>${[merchant.address,merchant.address2].filter(Boolean).map(esc).join(' · ')}</div>`:''}
  ${o.showAddress&&(merchant.postcode||merchant.city)?`<div>${[merchant.postcode,merchant.city].filter(Boolean).map(esc).join(' ')}</div>`:''}
  ${o.showMerchantRegistration&&merchant.registration?`<div>${esc(merchant.registration)}</div>`:''}${o.showPhone&&merchant.phone?`<div>Tel. ${esc(merchant.phone)}</div>`:''}</div>
  ${title?`<h3 style="font-size:${o.titleSize}pt;line-height:1.16;text-align:${o.titleAlign};overflow-wrap:anywhere">${esc(title)}</h3>`:''}
  ${!designOnly&&o.showOrderReference&&document.reference?`<div class="tpv-receipt-reference" style="text-align:${o.headerAlign}">Ref. ${esc(document.reference)}</div>`:''}</header>
  ${designOnly?footer:`<div class="tpv-receipt-meta"><strong class="tpv-ticket-number">${esc(serial)}</strong>${o.showDate&&date?`<span>${esc(date)}</span>`:''}</div>
  ${gift?'':customerHtml(document.customer,o)}
  ${!gift&&o.showCustomer&&o.showCustomerExtra&&document.customer_extra?.field===o.customerExtraField&&typeof document.customer_extra.value==='string'&&document.customer_extra.value.trim()?`<p class="tpv-receipt-customer-extra"><strong>${esc(o.customerExtraLabel)}:</strong> ${esc(document.customer_extra.value)}</p>`:''}
  ${!gift&&o.showUnitMeasure&&document.unit_measure_unavailable?'<small>Este pedido no dispone de todos los precios por unidad de medida guardados.</small>':''}
  ${!gift&&!preview&&(o.showOriginalPrice||o.showLineDiscount||o.includeLineDiscountsInTotal||!o.showDiscountedPrices)&&document.line_discounts_complete!==true?'<small>Este pedido no dispone del desglose histórico de precios y descuentos de artículos.</small>':''}
  ${!gift&&!o.showDiscountedPrices&&document.lines.some(line=>historicalGroupRate(line)===null)?'<small>Algunos artículos no tienen datos históricos suficientes para distinguir sus descuentos; sus importes se mantienen ocultos.</small>':''}
  ${!gift&&o.showGroupDiscount&&document.lines.some(line=>historicalGroupRate(line)===null)?'<small>El porcentaje histórico del grupo no está disponible para algunos artículos.</small>':''}
  <table class="tpv-receipt-items${gift?' tpv-receipt-items-gift':''}"><thead><tr><th scope="col">Artículo</th><th scope="col">Ud.</th>${!gift&&o.showLineDiscount?`<th scope="col" title="Descuento">Des.</th>`:""}${!gift&&o.showUnitPrice?`<th scope="col">Precio ud.</th>`:""}${gift?'':'<th scope="col">Importe</th>'}</tr></thead><tbody>${receiptLineRows(document.lines,o,gift,giftDiscounts)}</tbody></table>
  ${gift&&o.showGiftDiscounts?giftDiscounts?`${giftDiscounts.ticketCents>0?`<p>Descuento del ticket: −${money(giftDiscounts.ticketCents)}</p>`:''}${giftDiscounts.partial?'<small>Algunos descuentos no tienen un importe histórico desglosado disponible.</small>':!giftDiscounts.lines.some(value=>value>0)&&giftDiscounts.ticketCents===0?'<small>No hay importes de descuento registrados en este justificante.</small>':''}`:'<small>No se ha podido comprobar el desglose de descuentos del regalo. No se muestran importes sin verificar.</small>':''}
  ${gift?'':`${receiptVouchersHtml(document,o.showVouchers)}<dl>${o.showDiscounts&&(document.discount_cents||o.includeLineDiscountsInTotal&&document.line_discounts_complete&&document.line_discount_cents)?`<div><dt>${o.includeLineDiscountsInTotal&&document.line_discounts_complete?'Total descuentos':'Descuentos de ticket'}</dt><dd>−${money((document.discount_cents??0)+(o.includeLineDiscountsInTotal&&document.line_discounts_complete?document.line_discount_cents:0))}</dd></div>`:''}${document.external_order&&document.shipping_cents?`<div><dt>Envío</dt><dd>${money(document.shipping_cents)}</dd></div>`:''}${document.external_order&&document.wrapping_cents?`<div><dt>Envoltorio</dt><dd>${money(document.wrapping_cents)}</dd></div>`:''}${document.central_sale&&Number.isSafeInteger(document.fee_cents)&&document.fee_cents>0&&document.fee_cents<=document.total_cents?`<div><dt>Artículos</dt><dd>${money(document.total_cents-document.fee_cents)}</dd></div><div><dt>Recargo de cobro</dt><dd>${money(document.fee_cents)}</dd></div>`:''}</dl><dl class="tpv-receipt-total"><div><dt>${document.external_order?'Total del pedido':'Total'}</dt><dd><strong>${money(document.total_cents)}</strong></dd></div></dl>${taxSummaryHtml({creditNote:document.kind==='credit-note',totalCents:document.total_cents,totalTaxExclCents:document.central_sale&&document.tax_breakdown_complete===false?undefined:document.total_tax_excl_cents},options?.showTaxBreakdown===true)}<dl>${cashTenderHtml(document,o)}
   ${document.central_sale&&Number.isSafeInteger(document.paid_at_issue_cents)&&Number.isSafeInteger(document.outstanding_at_issue_cents)&&document.paid_at_issue_cents>=0&&document.outstanding_at_issue_cents>=0&&document.paid_at_issue_cents+document.outstanding_at_issue_cents===document.total_cents?`<div><dt>Cobrado al emitir</dt><dd>${money(document.paid_at_issue_cents)}</dd></div><div><dt>Pendiente al emitir</dt><dd>${money(document.outstanding_at_issue_cents)}</dd></div>`:''}
   ${o.showPayments?Object.entries(document.payments).map(([method,cents])=>`<div><dt>${esc(paymentLabel(method))}${o.showPaymentReferences&&documentPaymentReferences(document)[method]?`<small>Operación: ${esc(documentPaymentReferences(document)[method])}</small>`:''}</dt><dd>${money(cents)}</dd></div>`).join(''):''}</dl>${preview?'':document.external_order?'<small>Copia de un pedido existente. No registra un cobro en caja ni sustituye su factura.</small>':''}`}
  ${!gift&&o.showCustomer&&o.showCustomerExtra&&document.customer_extra_unavailable?'<small>El dato adicional del cliente no está disponible con tu acceso actual.</small>':''}
  ${document.external_order&&o.showCustomer&&document.customer_details_unavailable?'<small>Los datos del cliente no están disponibles con tu acceso actual. La copia se muestra sin ellos.</small>':''}
  ${document.external_order&&document.merchant?.details_unavailable?'<small>La tienda no permite consultar su dirección y datos comerciales. Se identifica por su web.</small>':''}
  ${loyaltyReceiptHtml(document)}${promotionReceiptHtml(document,{preview})}
  ${footer}
  ${o.showWebsite&&receiptWebsiteUrl(document.merchant_origin)?`<small class="tpv-receipt-contact">${esc(receiptWebsiteUrl(document.merchant_origin))}</small>`:''}
  ${o.showOperator&&typeof document.operator_name==='string'&&document.operator_name.trim()?`<small class="tpv-receipt-contact">Te atendió: ${esc(document.operator_name)}</small>`:''}
  ${barcodeHtml(document,o,preview)}
  ${preview?'':'<div class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="close-document">Cerrar documento</button><button type="button" class="btn primary" data-tpv-action="print-document">Imprimir</button></div>'}`}</article>`;
}
function receiptPreviewDocument(){return {kind:'receipt',existing_document:true,order_id:1,reference:'EJEMPLO',ticket_number:{kind:'sale',prefix:'T-',number:1,label:'T-1'},currency:'EUR',created_at:'2026-11-16 12:30:00',
 merchant_origin:'https://tienda.ejemplo.invalid',operator_name:'Operador de ejemplo',
 merchant:{name:'Tu establecimiento',address:'Dirección del establecimiento',city:'Localidad',phone:'Teléfono',registration:'Datos fiscales'},
 customer:{email:'cliente@ejemplo.invalid',invoice:{name:'Cliente de ejemplo',company:'Empresa de ejemplo',address1:'Dirección del cliente',postcode:'00000',city:'Localidad',country:'País',phone:'Teléfono del cliente',comment:'Comentario de ejemplo'},delivery:{name:'Destinatario de ejemplo',address1:'Dirección de entrega',postcode:'00000',city:'Localidad',country:'País'}},
 lines:[{name:'Artículo de ejemplo · Azul · M',base_name:'Artículo de ejemplo',variant_name:'Color: Azul · Talla: M',reference:'REF-001',quantity:2,line_cents:1000,unit_tax_incl_micros:5000000,original_unit_tax_incl_micros:6000000,original_line_cents:1200,line_discount_cents:200,group_reduction_percent_micros:5000000,tax_cents:174}],payments:{cash:400,card:500},payment_intent:[{method:'cash',amount_cents:400,received_cents:400},{method:'card',amount_cents:500,external_reference:'OP-EJEMPLO-0042'}],total_cents:900,total_tax_excl_cents:744,discount_cents:100,vouchers:[{name:"Vale de ejemplo",amount_cents:100}],vouchers_complete:true,line_discount_cents:200,line_discounts_complete:true};}
export function receiptPreviewHtml(options){const o=receiptOptions(options),sample=receiptPreviewDocument();if(options?.loyaltyPreview)sample.loyalty=options.loyaltyPreview;if(options?.promotionPreview)sample.promotion=options.promotionPreview;sample.lines[0].unit_measure={label:'kg',price_micros:10000000};sample.customer_extra={field:o.customerExtraField,value:{taxId:'ID-EJEMPLO',company:'Empresa de ejemplo',comment:'Información de ejemplo del cliente'}[o.customerExtraField]};return receiptHtml(sample,options,{preview:true});}
export function giftReceiptPreviewHtml(options){const receipt=receiptPreviewDocument();receipt.lines=receipt.lines.map(line=>({...line,group_reduction_percent_micros:0}));const gift=giftReceiptBase({...receipt,kind:'gift'});return receiptHtml(receiptOptions(options).showGiftDiscounts?giftReceiptWithDiscounts(gift,receipt):gift,options,{preview:true});}

export function thermalReturnDocument(sale,refund,id){
 if(sale?.kind!=='receipt'||refund?.refundId!==id||!Number.isSafeInteger(refund.totalCents)||refund.totalCents<0||!Array.isArray(refund.items)||!refund.payments)throw Error('No se ha podido verificar el ticket de devolución.');
 const lines=refund.items.map(item=>{
  if(!Number.isSafeInteger(item.quantity)||item.quantity<1||!Number.isSafeInteger(item.amount)||item.amount<0||!Number.isSafeInteger(item.detail))throw Error('La devolución contiene una línea sin verificar.');
  const original=sale.lines.find(line=>Number(line.detail_id||line.order_detail_id)===item.detail);
  return {name:original?.name||'Línea '+item.detail,quantity:item.quantity,line_cents:item.amount};
 });
 return {kind:'credit-note',existing_document:true,currency:'EUR',order_id:sale.order_id,reference:sale.reference,
  merchant:sale.merchant,merchant_logo_origin:sale.merchant_logo_origin,merchant_origin:sale.merchant_origin,
  created_at:new Date(refund.createdAt).toLocaleString('es-ES'),total_cents:refund.totalCents,lines,payments:refund.payments,
  ticket_number:refund.ticketNumber,return_reference:'DEV-'+id.toUpperCase()};
}
export function receiptPreviewSampleDocument(merchant={}){
 const sample=receiptPreviewDocument();
 return {...sample,merchant:{...sample.merchant,...merchant},merchant_origin:null,customer:null,operator_name:'Operador de muestra',reference:'MUESTRA',lines:sample.lines.map(line=>({...line,name:'Bolsa pequeña',base_name:'Bolsa pequeña',variant_name:'Transparente'})),central_sale:true};
}
export function receiptPaperPreview(options,{kind='receipt',document=null,empty=false,sampleProduct=false,merchant={}}={}){
 const sample=receiptPreviewDocument();
 const specimen=sampleProduct?receiptPreviewSampleDocument(merchant):null;
 const markup=document?receiptHtml(document,options):specimen?
  receiptHtml(kind==='gift'?giftReceiptWithDiscounts(giftReceiptBase({...specimen,kind}),specimen):kind==='credit-note'?{...specimen,kind,ticket_number:{kind:'return',prefix:'D-',number:1,label:'D-1'}}:specimen,options,{preview:true}):empty?receiptHtml({kind,currency:'EUR',lines:[],merchant},options,{preview:true,designOnly:true}):kind==='gift'?giftReceiptPreviewHtml(options):kind==='credit-note'?
  receiptHtml({...sample,kind:'credit-note',ticket_number:{kind:'return',prefix:'D-',number:1,label:'D-1'}},options,{preview:true}):receiptPreviewHtml(options);
 return `<iframe class="tpv-paper-preview" style="width:${receiptOptions(options).paperMm}mm" sandbox title="Vista de impresión" srcdoc="${esc(prepareTpvPrintHtml(markup,'Vista de impresión',{preview:true,options}))}"></iframe>`;
}
export async function downloadNativePdf(document){
 if(document?.mime!=='application/pdf'||!document.existing_document||!/^totus-(invoice|delivery|credit-note)-[1-9][0-9]*\.pdf$/.test(document.filename||'')||
  !/^[a-f0-9]{64}$/.test(document.sha256||'')||typeof document.base64!=='string'||document.base64.length>1900000)throw Error('PDF nativo no válido.');
 const bytes=Uint8Array.from(atob(document.base64),c=>c.charCodeAt(0));
 if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('PDF nativo no válido.');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(value=>value.toString(16).padStart(2,'0')).join('');
 if(hash!==document.sha256)throw Error('El documento recibido está incompleto. Descárgalo de nuevo.');
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),link=globalThis.document.createElement('a');
 link.href=url;link.download=document.filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function printReceipt(document,options,delivery){
 return printTpvMarkup(receiptHtml(document,options),'TotusTPV · pedido '+(document.order_id||document.reference||'prueba'),{...delivery,options});
}
export const TOTUS_PRINTER_PROFILE=Object.freeze({model:'Bisofice VTR-T58W',paperMm:58,printableMm:54,marginMm:2});
function printerMetrics(options){
 const o=receiptOptions(options);
 const paperMm=o.paperMm===80?80:58;
 const marginMm=Number.isInteger(o.marginMm)&&o.marginMm>=0&&o.marginMm<=10?o.marginMm:TOTUS_PRINTER_PROFILE.marginMm;
 const marginTopMm=Number.isInteger(o.marginTopMm)&&o.marginTopMm>=0&&o.marginTopMm<=10?o.marginTopMm:TOTUS_PRINTER_PROFILE.marginMm;
 const marginBottomMm=Number.isInteger(o.marginBottomMm)&&o.marginBottomMm>=0&&o.marginBottomMm<=10?o.marginBottomMm:TOTUS_PRINTER_PROFILE.marginMm;
 const printableMm=o.contentWidthMm>0?Math.min(paperMm,Math.max(30,o.contentWidthMm)):Math.max(30,paperMm-marginMm*2);
 return {paperMm,marginMm,marginTopMm,marginBottomMm,printableMm,lineDensity:o.lineDensity};
}
export function fitTpvPrintPage(document,options=null){
 const {paperMm,marginMm,marginTopMm,marginBottomMm}=printerMetrics(options);
 const heightMm=Math.max(30,Math.min(1000,Math.ceil(document.body.getBoundingClientRect().height*25.4/96+marginTopMm+marginBottomMm+2)));
 const paper=document.createElement('style');paper.textContent=`@page{size:${paperMm}mm ${heightMm}mm;margin:${marginTopMm}mm ${marginMm}mm ${marginBottomMm}mm ${marginMm}mm}`;
 document.head.append(paper);return {paperMm,heightMm};
}
export function prepareTpvPrintHtml(html,title,{preview=false,options=null}={}){
 const {marginMm,marginTopMm,marginBottomMm,printableMm,lineDensity}=printerMetrics(options);
 const densityCss=lineDensity==='wide'
  ?'h3,p{margin:4px 0}.tpv-receipt-merchant{margin-bottom:6px}.tpv-receipt-meta{padding:3px 0;margin-bottom:7px}.tpv-document .tpv-receipt-total{margin:7px 0}.tpv-document dl{margin:8px 0}.tpv-receipt-footer{margin-top:9px;padding-top:6px}th,td{padding:5px 2px}dl>div{padding:3px 0}.tpv-receipt-items td small{line-height:1.25;margin-top:2px}.tpv-receipt-item-details{margin-top:4px}'
  :lineDensity==='normal'
  ?'h3,p{margin:3px 0}.tpv-receipt-merchant{margin-bottom:4px}.tpv-receipt-meta{padding:2px 0;margin-bottom:5px}.tpv-document .tpv-receipt-total{margin:5px 0}.tpv-document dl{margin:6px 0}.tpv-receipt-footer{margin-top:6px;padding-top:4px}th,td{padding:3px 2px;line-height:1.22}dl>div{padding:2px 0}.tpv-receipt-items td small{line-height:1.2;margin-top:1px}.tpv-receipt-item-details{margin-top:2px}'
  :'h3,p{margin:2px 0}.tpv-receipt-merchant{margin-bottom:3px}.tpv-receipt-meta{padding:2px 0;margin-bottom:4px}.tpv-document .tpv-receipt-total{margin:4px 0}.tpv-document dl{margin:4px 0}.tpv-receipt-footer{margin-top:5px;padding-top:4px}th,td{padding:2px 1px;line-height:1.15}dl>div{padding:1px 0}.tpv-receipt-items td small{line-height:1.15;margin-top:1px}.tpv-receipt-item-details{margin-top:1px}';
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:auto;margin:${marginTopMm}mm ${marginMm}mm ${marginBottomMm}mm ${marginMm}mm}*{box-sizing:border-box}body{display:flow-root;font:11px Arial,sans-serif;color:#111;margin:0;width:${printableMm}mm;overflow-wrap:anywhere}.tpv-document header{margin-bottom:3px}.tpv-receipt-merchant,.tpv-receipt-reference,.tpv-receipt-contact{text-align:center}.tpv-receipt-meta{display:flex;justify-content:space-between;gap:4px;border-block:1px dashed #777;font-size:.9em}.tpv-document .tpv-receipt-total{border-block:1px solid #bbb;font-weight:700}.tpv-receipt-contact{margin-top:2px}.tpv-document h3{margin:0 0 4px}.tpv-document .tpv-ticket-number{margin:4px 0 2px}.tpv-document dl strong{font-size:1.12em}.tpv-receipt-footer{border-top:1px solid #bbb}.tpv-document header>small:empty{display:none}table{table-layout:fixed;border-collapse:collapse;width:100%;font-size:10px}th,td{text-align:left;border-bottom:1px solid #ddd}.tpv-budget-document table{width:100%}.tpv-budget-document th:last-child{width:54px}.tpv-budget-document td:last-child{white-space:normal}th:first-child{width:auto}th:nth-child(2){width:24px;white-space:nowrap}th:last-child,td:last-child{text-align:right;white-space:nowrap}small{display:block;font-size:9px}dl>div{display:flex;justify-content:space-between;gap:5px}dt{min-width:0}dd{margin:0;text-align:right;white-space:nowrap}.tpv-document th:last-child{font-size:.85em;white-space:nowrap}.tpv-document table{font-size:.91em}.tpv-document small{font-size:.82em}.tpv-document .tpv-tax-summary{margin:4px 0;font-size:.9em}.tpv-document .tpv-tax-summary>div{padding:1px 0}.tpv-receipt-items th:first-child{width:auto}.tpv-receipt-items th:nth-child(2){width:24px}.tpv-receipt-items th:last-child{width:48px}.tpv-receipt-items:has(th:nth-child(4)) th:nth-child(3){width:38px}.tpv-receipt-items:has(th:nth-child(5)) th:nth-child(3){width:36px}.tpv-receipt-items:has(th:nth-child(5)) th:nth-child(4){width:44px}.tpv-receipt-items :is(th,td):nth-child(n+3){text-align:right;font-variant-numeric:tabular-nums}.tpv-receipt-items td:nth-child(n+3){font-size:.9em}.tpv-receipt-items td:last-child{white-space:normal;overflow-wrap:anywhere}.tpv-receipt-items :is(th,td):nth-child(2){text-align:center}.tpv-receipt-items-gift th:first-child{width:85%}.tpv-receipt-items td{vertical-align:top}.tpv-receipt-item-title{display:block;font-weight:700}.tpv-receipt-item-identification{color:#333}.inline-actions{display:none}${densityCss}${preview?`body{max-width:100%;width:${printableMm}mm;margin:${marginTopMm}mm ${marginMm}mm ${marginBottomMm}mm ${marginMm}mm;padding:0}img,svg{max-width:100%}td:last-child,dd{white-space:normal;overflow-wrap:anywhere}`:''}</style></head><body>${html}</body></html>`;
}
export function printTpvMarkup(html,title,{current=()=>true,options=null}={}){
 return new Promise(resolve=>{
  const frame=globalThis.document.createElement('iframe');let settled=false,timer;
  const finish=result=>{if(!settled){settled=true;resolve(result);}};
  const abandon=()=>{frame.remove();clearTimeout(timer);finish({requested:false});};
  frame.title='Impresión de TotusTPV';frame.setAttribute('sandbox','allow-same-origin allow-modals');
  frame.style.cssText='position:fixed;width:1px;height:1px;right:0;bottom:0;border:0;opacity:0';
  frame.onload=()=>{try{
   if(!frame.isConnected||!current()){abandon();return;}
   fitTpvPrintPage(frame.contentDocument,options);frame.contentWindow.addEventListener('afterprint',()=>{frame.remove();clearTimeout(timer);},{once:true});
   frame.contentWindow.print();finish({requested:true});
  }catch{abandon();}};
  frame.srcdoc=prepareTpvPrintHtml(html,title,{options});
  globalThis.document.body.append(frame);timer=setTimeout(abandon,60000);
 });
}
export const CLOSE_TICKET_DEFAULTS=Object.freeze({
 title:'Cierre de caja (Z)',showLogo:true,showOperators:true,showSalesSummary:true,
 showPayments:true,showMovements:true,showExpectedCounted:true,showMargin:true,
 showNote:true,autoPrintOnClose:false,footer:''
});
export function closeTicketOptions(value){
 const out={...CLOSE_TICKET_DEFAULTS};
 if(typeof value?.title==='string'&&value.title.length<=80&&!/[\x00-\x1f\x7f]/.test(value.title))out.title=value.title.trim()||CLOSE_TICKET_DEFAULTS.title;
 if(typeof value?.footer==='string'&&value.footer.length<=500&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value.footer))out.footer=value.footer;
 for(const key of ['showLogo','showOperators','showSalesSummary','showPayments','showMovements','showExpectedCounted','showMargin','showNote','autoPrintOnClose']){
  if(typeof value?.[key]==='boolean')out[key]=value[key];
 }
 return out;
}
function closeDate(value,format='native'){
 if(!value)return '—';
 const parsed=new Date(String(value).replace(' ','T'));
 if(!Number.isFinite(parsed.getTime()))return String(value);
 return new Intl.DateTimeFormat('es-ES',{dateStyle:format==='long'?'long':'short',timeStyle:format==='long'?'medium':'short'}).format(parsed);
}
export function cashCloseTicketHtml(report,options={},closeOpts={}, {preview=false}={}){
 const o=receiptOptions(options),co=closeTicketOptions(closeOpts);
 const merchant={...report?.merchant,...Object.fromEntries(Object.entries(RECEIPT_MERCHANT_FIELDS).filter(([key])=>o[key]).map(([key,field])=>[field,o[key]]))};
 const logo=ticketLogoData(options?.logoData||'')||receiptLogoUrl(report?.merchant_logo_origin,merchant.logo_path);
 const hidden=report?.cashSummaryHidden===true;
 const signedMoney=cents=>`${cents<0?'−':cents>0?'+':''}${money(Math.abs(cents||0))}`;
 const paymentKeys=[...new Set([...Object.keys(report?.payments||{}),...Object.keys(report?.refunds||{})])].filter(m=>(report?.payments?.[m]||0)>0||(report?.refunds?.[m]||0)>0);
 const rev=report?.marginRevenueCents,cost=report?.marginCostCents;
 const hasMargin=!hidden&&co.showMargin&&Number.isSafeInteger(rev)&&Number.isSafeInteger(cost);
 const profit=hasMargin?rev-cost:0;
 const marginPct=hasMargin&&rev>0?marginPercent(rev,cost).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' %':'—';
 const footerText=String(co.footer||'').split(/\r\n?|\n/).map(line=>line.replace(/[^\S\n]+/g,' ').trim()).join('\n').trim();
 const salesCents=Number(report?.salesCents||0),refundCents=Number(report?.refundCents||0);
 const netSales=salesCents-refundCents;
 return `<article class="tpv-document tpv-close-ticket" aria-label="Ticket de cierre de caja" style="font-family:${o.fontFamily==='monospace'?'monospace':'Arial,sans-serif'};font-size:${o.fontSize}px">
  <header>${co.showLogo&&o.showLogo?(logo?`<img class="tpv-receipt-logo" src="${esc(logo)}" alt="${esc(merchant.name||report?.storeName||'Logo')}" referrerpolicy="no-referrer" style="display:block;max-width:100%;max-height:${o.logoMaxHeight}px;object-fit:contain;margin:0 auto 6px">`:preview?'<div class="tpv-sample-logo" aria-label="Ejemplo de logo">LOGO</div>':''):''}
   <div class="tpv-receipt-merchant" style="text-align:${o.headerAlign};font-size:${o.headerSize}px"><strong>${esc(merchant.name||report?.storeName||'Establecimiento')}</strong>
   ${o.showAddress&&[merchant.address,merchant.address2].some(Boolean)?`<div>${[merchant.address,merchant.address2].filter(Boolean).map(esc).join(' · ')}</div>`:''}
   ${o.showAddress&&(merchant.postcode||merchant.city)?`<div>${[merchant.postcode,merchant.city].filter(Boolean).map(esc).join(' ')}</div>`:''}
   ${o.showMerchantRegistration&&merchant.registration?`<div>${esc(merchant.registration)}</div>`:''}${o.showPhone&&merchant.phone?`<div>Tel. ${esc(merchant.phone)}</div>`:''}</div>
   <h3 style="font-size:${o.titleSize}pt;line-height:1.16;text-align:${o.titleAlign};overflow-wrap:anywhere">${esc(co.title)}</h3>
   <div class="tpv-receipt-reference" style="text-align:${o.headerAlign}">${esc([report?.storeName,report?.drawerName].filter(Boolean).join(' · '))}</div></header>
  <div class="tpv-receipt-meta"><strong>Cierre</strong><span>${esc(closeDate(report?.closedAt||new Date().toISOString(),o.dateFormat))}</span></div>
  <dl>
   <div><dt>Apertura</dt><dd>${esc(closeDate(report?.openedAt,o.dateFormat))}</dd></div>
   ${co.showOperators&&report?.openedByName?`<div><dt>Abrió</dt><dd>${esc(report.openedByName)}</dd></div>`:''}
   ${co.showOperators&&report?.closedByName?`<div><dt>Cerró</dt><dd>${esc(report.closedByName)}</dd></div>`:''}
  </dl>
  ${hidden?'<p style="margin:6px 0">Los importes del resumen están ocultos para tu cuenta. El recuento ha quedado registrado.</p>':`
   ${co.showSalesSummary?`<dl class="tpv-receipt-total">
    ${Number.isSafeInteger(report?.orderCount)?`<div><dt>Operaciones (ped. / dev.)</dt><dd>${report.orderCount} / ${report.refundCount||0}</dd></div>`:''}
    <div><dt>Ventas brutas</dt><dd>${money(salesCents)}</dd></div>
    <div><dt>Devoluciones</dt><dd>${refundCents>0?'−'+money(refundCents):money(0)}</dd></div>
    <div><dt><strong>Ventas netas</strong></dt><dd><strong>${money(netSales)}</strong></dd></div>
   </dl>`:''}
   ${co.showPayments?`<dl>
    <div><dt><strong>Desglose por forma de pago</strong></dt><dd></dd></div>
    ${paymentKeys.length?paymentKeys.map(m=>`<div><dt>${esc(paymentLabel(m))}</dt><dd>${money(report.payments?.[m]||0)}${(report.refunds?.[m]||0)>0?' / −'+money(report.refunds[m]):''}</dd></div>`).join(''):'<div><dt>Sin cobros registrados</dt><dd>0,00 €</dd></div>'}
   </dl>`:''}
   ${co.showMovements?`<dl>
    <div><dt><strong>Movimientos de efectivo</strong></dt><dd></dd></div>
    <div><dt>Entradas de caja</dt><dd>+${money(report?.cashInCents||0)}</dd></div>
    <div><dt>Salidas de caja</dt><dd>−${money(report?.cashOutCents||0)}</dd></div>
   </dl>`:''}
   ${co.showExpectedCounted?`<dl class="tpv-receipt-total">
    <div><dt>Fondo inicial</dt><dd>${money(report?.openingCents||0)}</dd></div>
    <div><dt>Ventas en efectivo</dt><dd>${money(report?.cashCents||0)}</dd></div>
    ${(report?.refundCashCents||0)>0?`<div><dt>Reintegros efectivo</dt><dd>−${money(report.refundCashCents)}</dd></div>`:''}
    <div><dt>Efectivo esperado</dt><dd>${money(report?.expectedCashCents||0)}</dd></div>
    <div><dt><strong>Efectivo contado</strong></dt><dd><strong>${money(report?.countedCents||0)}</strong></dd></div>
    <div><dt><strong>Diferencia</strong></dt><dd><strong>${signedMoney(report?.differenceCents||0)}</strong></dd></div>
   </dl>`:''}
   ${hasMargin?`<dl>
    <div><dt><strong>Margen de ganancia (día)</strong></dt><dd></dd></div>
    <div><dt>Base imponible ventas</dt><dd>${money(rev)}</dd></div>
    <div><dt>Coste mercancía</dt><dd>${money(cost)}</dd></div>
    <div><dt><strong>Beneficio neto</strong></dt><dd><strong>${signedMoney(profit)} (${esc(marginPct)})</strong></dd></div>
   </dl>`:''}
  `}
  ${co.showNote&&report?.note?`<p class="tpv-receipt-customer-extra"><strong>Observaciones:</strong> ${esc(report.note)}</p>`:''}
  ${footerText?`<p class="tpv-receipt-footer" style="white-space:pre-line;text-align:${o.footerAlign}">${esc(footerText)}</p>`:''}
  ${o.showWebsite&&receiptWebsiteUrl(report?.merchant_origin)?`<small class="tpv-receipt-contact">${esc(receiptWebsiteUrl(report.merchant_origin))}</small>`:''}
  ${preview?'':'<div class="inline-actions"><button type="button" class="btn secondary" data-tpv-action="close-document">Cerrar</button><button type="button" class="btn primary" data-tpv-action="print-document">Imprimir</button></div>'}
 </article>`;
}
export function cashCloseSampleData(merchant={}){
 const now=new Date(),opened=new Date(now.getTime()-8*3600*1000);
 return {
  storeName:merchant?.name||'Tienda de muestra',drawerName:'Mostrador',
  openedAt:opened.toISOString(),closedAt:now.toISOString(),
  openedByName:'Operador de muestra',closedByName:'Operador de muestra',
  openingCents:15000,salesCents:42850,refundCents:1200,
  cashCents:18450,refundCashCents:1200,cashInCents:0,cashOutCents:5000,
  expectedCashCents:27250,countedCents:27250,differenceCents:0,
  orderCount:18,refundCount:1,
  payments:{cash:18450,card:21900,bizum:2500},refunds:{cash:1200},
  marginRevenueCents:34421,marginCostCents:18240,
  note:'Cierre de muestra sin incidencias',merchant
 };
}
export function cashClosePaperPreview(options={},closeOpts={}, {closeData=null,merchant={}}={}){
 const data=closeData||cashCloseSampleData(merchant);
 const markup=cashCloseTicketHtml(data,options,closeOpts,{preview:true});
 return `<iframe class="tpv-paper-preview" style="width:${receiptOptions(options).paperMm}mm" sandbox title="Vista previa ticket de cierre" srcdoc="${esc(prepareTpvPrintHtml(markup,'Ticket de cierre',{preview:true,options}))}"></iframe>`;
}
