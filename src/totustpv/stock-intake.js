import {moneyCents} from '../utils.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
import {LABEL_PAPERS,labelSheetHtml,printBarcodeLabels} from './barcode-labels.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
import {printTpvMarkup} from './documents.js?v=37dcd72b5b0ed5321cc277ec101ead6d82c8259f';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusLabel=status=>({pending:'Preparada',processing:'En curso',verified:'Verificada',uncertain:'Pendiente de recuperar',dispatched:'Consultando resultado',cancelled:'Cancelada'}[status]||status);
export function createStockIntake({adapter,canEdit=()=>false,canEditProduct=()=>false,canReadCost=()=>false,saveProduct=null}){
 let rows=[],reason='',receipts=[],active=null,labels=null,paper='thermal58',epoch=0;
 const hasProductId=product=>typeof product.productId==='string'&&/^[a-f0-9-]{36}$/i.test(product.productId);
 const money=cents=>Number.isSafeInteger(cents)?moneyCents(cents):'—';
 const labelStyle={showName:true,showPrice:true,showReference:false};
 const hasDraft=()=>rows.length>0||reason.trim()!=='';
 const pending=()=>receipts.some(row=>['pending','processing'].includes(row.status));
 function reset(){epoch++;rows=[];reason='';receipts=[];active=null;labels=null;}
 function add(product){
  if(!canEdit())throw Error('No tienes permiso para registrar mercancía.');
  if(product.chooseVariant)throw Error('Elige la variante del artículo.');
  const row=rows.find(row=>row.productId===product.id);
  if(row&&row.quantity>=10000)throw Error('Una línea admite hasta 10.000 unidades.');
  if(row)row.quantity++;else{if(rows.length>=200)throw Error('Una entrada admite hasta 200 artículos distintos.');rows.push({productId:product.id,name:product.name,quantity:1,product,expected:{ean13:String(product.ean13??product.barcode??''),wholesale_price:product.costCents??null,price:product.priceCents??null},draft:{}});}
 }
 const writable=row=>canEdit()&&canEditProduct()&&!!saveProduct&&hasProductId(row.product);
 const priceText=cents=>Number.isSafeInteger(cents)?(cents/100).toFixed(2).replace('.',','):'';
 function priceValue(value){
  const normalized=String(value).trim().replace(',','.');
  if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(normalized))throw Error('Introduce un precio válido con hasta dos decimales.');
  return Math.round(Number(normalized)*100);
 }
 function staged(row){
  const edits={};
  for(const [field,draft] of Object.entries(row.draft)){
   const text=draft.trim();
   if(field==='ean13'&&!/^\d{0,13}$/.test(text))throw Error('El EAN admite hasta 13 dígitos.');
   const value=field==='ean13'?text:priceValue(text);
   if(value!==row.expected[field])edits[field]=value;
  }
  return edits;
 }
 function editCell(row,field,label){
  const value=row.draft[field]??(field==='ean13'?row.expected[field]:priceText(row.expected[field]));
  return writable(row)?`<input class="tpv-stock-inline" aria-label="${esc(label+' · '+row.name)}" data-tpv-stock-edit="${field}" data-tpv-stock-item="${esc(row.productId)}" value="${esc(value)}" inputmode="${field==='ean13'?'numeric':'decimal'}" maxlength="${field==='ean13'?13:10}" autocomplete="off" placeholder="—">`:
   `<span>${esc(field==='ean13'?value||'—':money(row.expected[field]))}</span>`;
 }
 function rowHtml(row){
  const p=row.product;
  return `<div class="tpv-stock-row"><div class="tpv-stock-item">${p.imageUrl?`<img src="${esc(p.imageUrl)}" width="28" height="28" alt="" referrerpolicy="no-referrer">`:''}<strong title="${esc(row.name)}">${esc(row.name)}</strong></div>
   <span>${esc(p.stock??'—')}</span>
   <input class="tpv-stock-inline" aria-label="Unidades recibidas · ${esc(row.name)}" data-tpv-stock-quantity="${esc(row.productId)}" type="number" min="1" max="10000" step="1" required value="${row.quantity}">
   ${editCell(row,'ean13','EAN')}${canReadCost()?editCell(row,'wholesale_price','Coste sin IVA'):''}${editCell(row,'price','Venta con IVA')}
   <button class="tpv-stock-remove" type="button" data-tpv-stock-remove="${esc(row.productId)}" aria-label="Quitar ${esc(row.name)}">×</button></div>`;
 }
 function labelsHtml(){
  if(!active?.lines.some(line=>line.status==='verified')||typeof adapter().stockReceiptLabels!=='function')return '';
  let preview='';if(labels?.items.length)try{preview=labelSheetHtml({...labels,items:[{...labels.items[0],quantity:1}]},{paper,...labelStyle,receivedQuantities:true});}catch(error){preview=`<p class="note" role="status">${esc(error.message)}</p>`;}
  return `<section class="tpv-stock-review"><h4>Etiquetas de la mercancía recibida <details class="tpv-info-help"><summary aria-label="Ayuda: etiquetas de mercancía">i</summary><div role="note">Una etiqueta por unidad recibida y verificada. Puedes ajustar las copias sin cambiar las existencias. Los productos sin código se indican para asignarlo antes de imprimir. El precio es el de mostrador con IVA en el momento de consultar. Imprime al 100 %, sin ajustar a página.</div></details></h4><button type="button" class="btn secondary" data-tpv-stock-labels>Preparar etiquetas recibidas</button>${labels?`
   <div class="tpv-receipt-label-options"><label>Papel<select data-tpv-stock-label-paper>${Object.entries(LABEL_PAPERS).map(([id,profile])=>`<option value="${id}" ${id===paper?'selected':''}>${esc(profile.label)}</option>`).join('')}</select></label>${Object.entries({showName:'Nombre',showPrice:'Precio con IVA',showReference:'Referencia'}).map(([key,title])=>`<label><input type="checkbox" data-tpv-stock-label-style="${key}" ${labelStyle[key]?'checked':''}> ${title}</label>`).join('')}</div>
   ${labels.skipped.length?`<p class="note" role="status">${labels.skipped.length} artículos sin código válido: ${labels.skipped.map(row=>esc(active.lines.find(line=>line.productId===row.productId&&line.attributeId===row.attributeId)?.label||row.productId)).join(', ')}. Asigna su código y vuelve a preparar las etiquetas.</p>`:''}
   <div class="tpv-receipt-label-list">${labels.items.map(row=>`<label><span>${esc(row.name)} ${esc(row.variantName)} · ${new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(row.priceCents/100)}</span><input aria-label="Etiquetas de ${esc(row.name)} ${esc(row.variantName)}" type="number" min="0" max="${row.receivedQuantity}" step="1" value="${row.quantity}" data-tpv-stock-label-quantity="${row.productId}:${row.attributeId}"></label>`).join('')}</div>
   <p>${labels.items.reduce((n,row)=>n+(Number.isSafeInteger(row.quantity)?row.quantity:0),0)} etiquetas seleccionadas</p><div class="tpv-barcode-label-preview" aria-label="Ejemplo de etiqueta recibida">${preview}</div><button type="button" class="btn primary" data-tpv-stock-label-print ${!labels.items.length?'disabled':''}>Imprimir etiquetas</button>`:''}</section>`;
 }
 function html(){return `<section class="tpv-panel tpv-stock-intake" aria-labelledby="tpv-stock-intake-title"><header><h4 id="tpv-stock-intake-title">Mercancía recibida</h4></header>
  <form data-tpv-form="stock-batch"><label>Albarán o motivo<input name="reason" data-tpv-stock-reason maxlength="500" required value="${esc(reason)}" placeholder="Ej.: Albarán del proveedor 1582"></label>
  <div class="tpv-stock-rows ${canReadCost()?'has-cost':''}">${rows.length?`<div class="tpv-stock-row tpv-stock-column-labels" aria-hidden="true"><span>Artículo</span><span>Stock</span><span>Entrada</span><span>EAN</span>${canReadCost()?'<span>Coste</span>':''}<span>Venta</span><span></span></div>`:''}${rows.map(rowHtml).join('')||'<p class="tpv-empty">Elige un producto o escanea su código para añadir unidades.</p>'}</div>
  <footer class="tpv-stock-total"><span><b>${rows.length}</b> artículos · <b data-tpv-stock-units>${rows.reduce((n,row)=>n+row.quantity,0)}</b> unidades</span><button class="btn primary" type="submit" ${!rows.length||!canEdit()?'disabled':''}>Registrar entrada</button></footer></form>
  ${active?`<section class="tpv-stock-review"><h4>${esc(active.reason)} · ${esc(statusLabel(active.status))}</h4><p>La entrada ya está guardada en Central. Cada línea conserva su resultado aunque cierres el navegador.</p>
  ${active.lines.map(line=>`<div class="tpv-stock-result"><span>${esc(line.label)} · ${line.quantity} ud.</span><strong>${esc(statusLabel(line.status))}</strong>${line.result?`<small>Existencias: ${line.result.before} → ${line.result.after}</small>`:''}</div>`).join('')}
  <div class="inline-actions">${['pending','processing'].includes(active.status)?`<button type="button" class="btn primary" data-tpv-stock-run="${esc(active.id)}">${active.status==='pending'?'Confirmar y registrar mercancía':'Recuperar y continuar entrada'}</button>`:''}${active.status==='processing'&&active.lines.some(l=>l.status==='uncertain')?`<button type="button" class="btn secondary" data-tpv-stock-retry-uncertain="${esc(active.id)}">Reintentar líneas pendientes</button>`:''}${active.status==='pending'?`<button type="button" class="btn secondary" data-tpv-stock-cancel="${esc(active.id)}">Cancelar entrada sin registrar</button>`:''}<button type="button" class="btn secondary" data-tpv-stock-download="${esc(active.id)}">Descargar albarán (CSV)</button><button type="button" class="btn secondary" data-tpv-stock-print="${esc(active.id)}">Imprimir albarán</button></div></section>`:''}
  ${labelsHtml()}
  <details class="tpv-stock-history" ${pending()?'open':''}><summary>Entradas guardadas · esta tienda</summary><button class="btn secondary" type="button" data-tpv-stock-refresh>Actualizar entradas</button>${receipts.map(row=>`<button class="btn secondary" type="button" data-tpv-stock-receipt="${esc(row.id)}">${esc(row.reason)} · ${esc(statusLabel(row.status))}</button>`).join('')||'<p>No hay entradas guardadas en esta tienda.</p>'}</details></section>`;}
 async function load(){labels=null;receipts=await adapter().stockReceipts();if(active)active=receipts.find(row=>row.id===active.id)||active;}
 async function save(){
  if(!canEdit()||!rows.length||!reason.trim())throw Error('Añade artículos e indica el albarán o motivo.');
  if(rows.some(row=>!Number.isSafeInteger(row.quantity)||row.quantity<1||row.quantity>10000))throw Error('Indica unidades enteras entre 1 y 10.000.');
  const edits=rows.map(row=>({row,changes:staged(row)}));
  if(edits.some(({row,changes})=>Object.keys(changes).length&&!writable(row)))throw Error('No tienes permiso para editar los artículos.');
  for(const {row,changes} of edits){
   if(!Object.keys(changes).length)continue;
   row.publication=await saveProduct(row.product,changes,row.expected);
   Object.assign(row.expected,changes);row.draft={};
  }
  const publications=rows.map(row=>row.publication).filter(Boolean);
  active=await adapter().createStockReceipt({reason:reason.trim(),lines:rows.map(({productId,name,quantity})=>({productId,name,quantity}))});rows=[];reason='';await load();return {receipt:active,publications};
 }
 async function run(id){
  if(!canEdit())throw Error('No tienes permiso para registrar mercancía.');
  active=await adapter().getStockReceipt(id);
  for(let step=0;step<200&&['pending','processing'].includes(active.status);step++){
   const beforePending=active.lines.filter(line=>line.status==='pending').length;
   const beforeVerified=active.lines.filter(line=>line.status==='verified').length;
   active=await adapter().advanceStockReceipt(id);
   const afterPending=active.lines.filter(line=>line.status==='pending').length;
   const afterVerified=active.lines.filter(line=>line.status==='verified').length;
   if(afterPending>=beforePending&&afterVerified<=beforeVerified)break;
  }
  await load();
  if(['pending','processing'].includes(active.status))throw Error('Hay una línea pendiente de recuperar. Pulsa Recuperar y continuar entrada; las líneas verificadas se conservan.');
  return active;
 }
 async function prepareLabels(){
  if(!canEdit()||!active||typeof adapter().stockReceiptLabels!=='function')throw Error('No tienes acceso a las etiquetas de esta entrada.');
  const born=epoch,id=active.id,result={items:[],skipped:[]};let after=0;
  for(let page=0;page<4;page++){
   const response=await adapter().stockReceiptLabels(id,{after});
   if(born!==epoch||active?.id!==id||!canEdit())throw Error('La entrada o el puesto han cambiado.');
   if(response?.receiptId!==id||response.after!==after||!Array.isArray(response.items)||!Array.isArray(response.skipped)||response.items.length+response.skipped.length>50)throw Error('No se han confirmado las etiquetas de esta entrada.');
   result.items.push(...response.items.map(row=>({...row,receivedQuantity:row.quantity})));result.skipped.push(...response.skipped);
   if(response.hasMore===false){labels=result;return;}
   if(response.hasMore!==true||!Number.isSafeInteger(response.nextAfter)||response.nextAfter<=after)throw Error('No se ha podido continuar la lista de etiquetas.');
   after=response.nextAfter;
  }
  throw Error('No se ha podido consultar la lista completa de etiquetas.');
 }
 async function printLabels(){
  if(!labels)throw Error('Prepara las etiquetas antes de imprimir.');
  const reviewed=JSON.stringify(labels.items.map(row=>[row.productId,row.attributeId,row.code,row.priceCents,row.receivedQuantity]));
  const wanted=new Map(labels.items.map(row=>[row.productId+':'+row.attributeId,row.quantity]));
  if([...wanted.values()].some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Indica cantidades enteras de etiquetas.');
  // Re-read codes and prices. Printing never repeats the stock operation.
  await prepareLabels();
  if(JSON.stringify(labels.items.map(row=>[row.productId,row.attributeId,row.code,row.priceCents,row.receivedQuantity]))!==reviewed)throw Error('Han cambiado códigos, precios o unidades. Revisa las etiquetas actualizadas antes de imprimir.');
  const items=labels.items.map(row=>({...row,quantity:wanted.get(row.productId+':'+row.attributeId)??0}));
  if(items.some(row=>row.quantity>row.receivedQuantity))throw Error('No puedes imprimir más copias que unidades recibidas en esta tanda.');
  const selected=items.filter(row=>row.quantity>0);if(!selected.length)throw Error('Selecciona al menos una etiqueta.');
  const born=epoch,id=active.id;
  printBarcodeLabels({items:selected},{paper,...labelStyle,receivedQuantities:true},{current:()=>born===epoch&&active?.id===id&&canEdit()});
 }
 function downloadReceipt(id){
  const item=active?.id===id?active:receipts.find(r=>r.id===id);
  if(!item)throw Error('Selecciona una entrada de mercancía.');
  const csvCell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const when=item.verifiedAt||item.createdAt||new Date().toISOString();
  const header=['Albaran','Fecha','Estado','Articulo','Cantidad','Estado_linea','Stock_anterior','Stock_nuevo'].map(csvCell).join(';');
  const body=(item.lines||[]).map(l=>[item.reason,new Date(when).toLocaleString('es-ES'),statusLabel(item.status),l.label,l.quantity,statusLabel(l.status),l.result?.before??'',l.result?.after??''].map(csvCell).join(';')).join('\r\n');
  const blob=new Blob(['\ufeff'+header+'\r\n'+body],{type:'text/csv;charset=utf-8'});
  const slug=String(item.reason||'albaran').toLowerCase().replace(/[^a-z0-9_-]+/gi,'-').replace(/^-|-$/g,'').slice(0,40)||'albaran';
  const url=URL.createObjectURL(blob),a=globalThis.document.createElement('a');
  a.href=url;a.download=`entrada-${slug}-${new Date(when).toISOString().slice(0,10)}.csv`;
  a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function printReceipt(id,delivery={}){
  const item=active?.id===id?active:receipts.find(r=>r.id===id);
  if(!item)throw Error('Selecciona una entrada de mercancía.');
  const when=new Date(item.verifiedAt||item.createdAt||Date.now()).toLocaleString('es-ES');
  const totalUnits=(item.lines||[]).reduce((n,l)=>n+(Number(l.quantity)||0),0);
  const markup=`<article class="tpv-document"><h3>Entrada de mercancía</h3><p><strong>${esc(item.reason)}</strong><br><small>${esc(when)} · ${esc(statusLabel(item.status))}</small></p><table><thead><tr><th>Artículo</th><th>Uds.</th><th>Stock</th></tr></thead><tbody>${(item.lines||[]).map(l=>`<tr><td>${esc(l.label)}<small>${esc(statusLabel(l.status))}</small></td><td>${esc(l.quantity)}</td><td>${l.result?`${esc(l.result.before)}→${esc(l.result.after)}`:'—'}</td></tr>`).join('')}</tbody></table><p><strong>Total: ${esc(item.lines?.length||0)} artículos · ${esc(totalUnits)} unidades</strong></p></article>`;
  printTpvMarkup(markup,'TotusTPV · Entrada '+item.reason,delivery);
 }
 async function retryUncertain(id){
  if(!canEdit())throw Error('No tienes permiso para registrar mercancía.');
  const current=await adapter().getStockReceipt(id);
  const pendingLines=(current.lines||[]).filter(l=>l.status!=='verified');
  if(!pendingLines.length){active=current;await load();return active;}
  active=await adapter().createStockReceipt({
   reason:(current.reason||'Entrada')+' (reintento)',
   lines:pendingLines.map(l=>({productId:`${l.productId}:${l.attributeId||0}`,name:l.label,quantity:l.quantity}))
  });
  await load();
  return run(active.id);
 }
 return Object.freeze({html,prepareLabels,printLabels,downloadReceipt,printReceipt,retryUncertain,add,reset,hasDraft,pending,load,save,run,
  snapshot:()=>structuredClone({rows,reason,receipts,active}),
  input(target){
   if(target.hasAttribute('data-tpv-stock-label-paper')){if(Object.hasOwn(LABEL_PAPERS,target.value))paper=target.value;return true;}
   if(target.dataset.tpvStockLabelStyle&&Object.hasOwn(labelStyle,target.dataset.tpvStockLabelStyle)){labelStyle[target.dataset.tpvStockLabelStyle]=target.checked;return true;}
   if(target.dataset.tpvStockLabelQuantity){const row=labels?.items.find(row=>row.productId+':'+row.attributeId===target.dataset.tpvStockLabelQuantity);if(row)row.quantity=Number(target.value);const total=target.form?.querySelector('[data-tpv-stock-units]');if(total)total.textContent=rows.reduce((n,item)=>n+item.quantity,0);return true;}
   if(target.hasAttribute('data-tpv-stock-reason')){reason=target.value;return true;}
   if(target.dataset.tpvStockEdit){const row=rows.find(item=>item.productId===target.dataset.tpvStockItem);if(row&&writable(row))row.draft[target.dataset.tpvStockEdit]=target.value;return true;}
   if(target.hasAttribute('data-tpv-stock-quantity')){const row=rows.find(row=>row.productId===target.dataset.tpvStockQuantity);if(row)row.quantity=Number(target.value);const total=target.form?.querySelector('[data-tpv-stock-units]');if(total)total.textContent=rows.reduce((n,item)=>n+item.quantity,0);return true;}return false;},
  remove(id){rows=rows.filter(row=>row.productId!==id);},
  async select(id){epoch++;labels=null;active=await adapter().getStockReceipt(id);},
  async cancel(id){active=await adapter().cancelStockReceipt(id);await load();}
 });
}
