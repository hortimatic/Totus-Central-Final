import {RECEIPT_DEFAULTS} from './receipt-options.js?v=c95e824cd93e7397321367c7c2a4637fa1996f30';
import {workstationIcon} from './workstation-visual.js?v=c95e824cd93e7397321367c7c2a4637fa1996f30';
import {REFERENCE_PREFERENCE_FIELDS,RECEIPT_LAYOUT_FIELDS,normalizeReferencePreferences} from './reference-preferences.js?v=c95e824cd93e7397321367c7c2a4637fa1996f30';
import {REFERENCE_SETTINGS} from './reference-settings-catalogue.js?v=c95e824cd93e7397321367c7c2a4637fa1996f30';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const folderIcon='<svg viewBox="0 0 160 112" aria-hidden="true"><path fill="#277da8" d="M2 15Q2 5 12 5h40l18 14h78q10 0 10 10v67H2z"/><path fill="#c5e2ef" d="M5 29h148v68H5z"/><path fill="#349bd4" d="M0 38q0-9 10-9h140q10 0 10 9v65q0 9-10 9H10q-10 0-10-9z"/></svg>';
export const productIcon='<svg viewBox="0 0 120 120" aria-hidden="true"><path fill="#2e89ba" d="M60 5 111 33 60 62 9 33zM5 42l48 28v47L5 89zm110 0L67 70v47l48-28z"/></svg>';
const helpText={
 'CFG-02-04':'Elige cómo se escriben la fecha y la hora de la venta.',
 'UI-RECEIPT-DATE':'Muestra la fecha y hora del documento en el formato seleccionado.',
 'UI-RECEIPT-PHONE':'Muestra el teléfono que figura en los datos del establecimiento.',
 'CFG-02-05':'Título de la compra. Déjalo vacío para que no aparezca en el ticket.',
 'CFG-02-09':'Escribe el texto normalmente. Usa un salto de línea para separar párrafos y el selector para alinearlos.',
 'CFG-02-10':'Añade al ticket el nombre y la dirección de facturación del cliente seleccionado.',
 'CFG-02-11':'Imprime el teléfono guardado en la dirección de facturación.',
 'CFG-02-12':'Imprime el correo del cliente si figura en el pedido.',
 'CFG-02-13':'Incluye las observaciones guardadas en la dirección de facturación.',
 'CFG-02-14':'Añade la dirección de entrega junto a los datos de facturación.',
 'CFG-02-15':'Muestra la empresa que figura en la dirección de facturación.',
 'CFG-02-18':'Ajusta el tamaño del texto del ticket impreso.',
 'CFG-02-19':'Cambia la tipografía del ticket de venta y de regalo.',
 'CFG-02-20':'Permite consultar e imprimir copias de los pedidos de la web desde el TPV.',
 'CFG-02-21':'Abre el justificante en pantalla después de confirmar la venta.',
 'CFG-02-23':'Muestra la referencia del pedido como texto para poder buscarla a mano.',
 'CFG-02-24':'Indica la variante vendida, como color o talla, cuando figura en el pedido.',
 'CFG-02-25':'Imprime la referencia del catálogo bajo el nombre del artículo.',
 'CFG-02-26':'Añade una columna con el descuento en euros de cada línea.',
 'CFG-02-28':'Muestra el precio anterior al descuento si quedó registrado en la venta.',
 'CFG-02-29':'Muestra el precio de una unidad, aunque la línea tenga varias.',
 'CFG-02-30':'Detalla el porcentaje de descuento por grupo de cliente cuando consta en el pedido.',
 'CFG-02-31':'Permite mostrar los descuentos del regalo sin revelar sus precios ni el total pagado.',
 'CFG-02-32':'Controla si se muestran los importes de artículos rebajados. El total del ticket se conserva.',
 'CFG-02-33':'Imprime los medios de pago y el importe registrado por cada uno.',
 'CFG-02-34':'Incluye el nombre del operador que atendió la venta.',
 'CFG-02-35':'Imprime la dirección del establecimiento en la cabecera.',
 'CFG-02-37':'Añade la dirección web del comercio a la cabecera.',
 'CFG-02-38':'Muestra el impuesto correspondiente a cada línea.',
 'CFG-02-39':'Numera los artículos en el mismo orden en que aparecen impresos.',
 'CFG-02-40':'El ticket de compra lleva siempre un código para buscar el pedido. Esta opción lo muestra también en otros documentos cuando tienen un código disponible.',
 'CFG-02-41':'Muestra el total descontado en el resumen del justificante.',
 'CFG-02-42':'Incluye en el total los descuentos de línea y de precios específicos que figuran en el pedido.',
 'CFG-02-43':'Detalla los vales o descuentos del ticket con sus importes.',
 'CFG-02-44':'Imprime la referencia de la operación guardada por el operador para localizar el cobro.',

 'CFG-01-01':'Confirma con un sonido cada artículo añadido al ticket o a una entrada de mercancía.',
 'CFG-01-02':'Muestra u oculta el desglose del IVA. Los impuestos se siguen calculando en ambos casos.',
 'CFG-02-02':'El logo se configura en la cabecera de este apartado. Desactiva esta opción para imprimir sin imagen.',
 'CFG-02-27':'Muestra el precio por kg, litro u otra unidad del producto cuando se guardó con la venta. No reconstruye precios de pedidos antiguos con datos actuales. El ticket regalo lo oculta.',
 'CFG-02-16':'Muestra el dato elegido de la dirección de facturación del cliente. Requiere Datos del cliente activado y permiso para consultar Clientes. El ticket regalo no lo muestra.',
 'UI-CUSTOMER-EXTRA-FIELD':'Elige un dato ya guardado en la dirección de facturación. No crea ni modifica los datos del cliente.',
 'UI-CUSTOMER-EXTRA-LABEL':'Nombre con el que aparecerá este dato en el ticket.',
 'CFG-02-22':'Abre la impresión después de confirmar una venta. Puedes volver a imprimir desde Tickets.',
 'CFG-09-13':'Elige cómo se presentan los precios del catálogo. El cobro conserva el cálculo fiscal de la tienda.',
 'CFG-09-14':'Muestra las unidades disponibles junto al artículo. Su visibilidad no autoriza vender sin existencias.',
 'CFG-09-15':'Muestra la referencia interna junto al nombre del producto.'
};
const fieldHelp=(f,binding)=>f.id.startsWith('UI-RECEIPT-MERCHANT-')?'Dato que se imprime en la cabecera. Si queda vacío, se conserva el dato original del establecimiento.':helpText[f.id]||(binding.member?'Incluye este campo entre los criterios de búsqueda de artículos.':binding.initialCategory?'Categoría que se muestra al abrir el catálogo del puesto seleccionado.':binding.text?'Este texto se incluye en la presentación del documento según las opciones activas.':binding.group==='customerDisplay'?'Se aplica a la pantalla para cliente del puesto seleccionado.':f.label+'. Guarda los cambios para aplicarlos al puesto seleccionado.');
const fieldHtml=(f,settings,editable,draft,categories)=>{
 f={...f,label:({'CFG-01-02':'Mostrar desglose del IVA','CFG-02-02':'Mostrar logo del establecimiento','CFG-02-40':'Código de barras en otros documentos'}[f.id]||f.label)};
 const binding=REFERENCE_PREFERENCE_FIELDS[f.id];
 if(binding){
  const value=Object.hasOwn(draft,f.id)?draft[f.id]:binding.group==='root'?settings[binding.key]:binding.member?settings[binding.group][binding.key].includes(binding.member):settings[binding.group][binding.key],disabled=editable?'':'disabled';
  const control=f.id==='UI-RECEIPT-FOOTER-ALIGN'?`<div class="tpv-reference-switch tpv-footer-align" role="group" aria-label="${esc(f.label)}">${binding.options.map(([key,label])=>`<label><input type="radio" name="${f.id}" value="${key}" ${key===value?'checked':''} ${disabled}><span>${label}</span></label>`).join('')}</div>`:binding.initialCategory?`<select name="${f.id}" id="reference-${f.id}" aria-label="${esc(f.label)}" ${disabled}>${[{id:0,label:'Todas las categorías'},...categories.filter(row=>!settings.catalogue.excludedCategories.includes(row.id))].map(row=>`<option value="${row.id}" ${String(row.id)===String(value)?'selected':''}>${esc(row.label||row.name)}</option>`).join('')}</select>`:binding.categories?`<div class="tpv-reference-category-choice"><select multiple name="${f.id}" aria-label="${esc(f.label)}" id="reference-${f.id}" ${disabled}>${categories.map(row=>`<option value="${row.id}" ${Array.isArray(value)&&value.map(String).includes(String(row.id))?'selected':''}>${esc(row.label||row.name)}</option>`).join('')}</select><button type="button" class="btn secondary" data-tpv-action="reference-clear-categories" ${disabled}>Mostrar todas las categorías</button></div>`:binding.options?`<select name="${f.id}" id="reference-${f.id}" aria-label="${esc(f.label)}" ${disabled}>${binding.options.map(([key,label])=>`<option value="${esc(key)}" ${String(key)===String(value)?'selected':''}>${esc(label)}</option>`).join('')}</select>`:binding.text?`<${(binding.text>80&&!binding.singleLine)?'textarea':'input'} name="${f.id}" id="reference-${f.id}" aria-label="${esc(f.label)}" maxlength="${binding.text}" ${['title','giftTitle','returnTitle'].includes(binding.key)?'placeholder="'+esc(binding.key==='title'?'Sin título':RECEIPT_DEFAULTS[binding.key])+'"':''} ${(binding.text>80&&!binding.singleLine)?'rows="3"':`value="${esc(value)}"`} ${disabled}>${(binding.text>80&&!binding.singleLine)?esc(value):''}${(binding.text>80&&!binding.singleLine)?'</textarea>':''}`:binding.color?`<input type="color" name="${f.id}" id="reference-${f.id}" value="${esc(value)}" ${disabled}>`:`<div class="tpv-reference-switch" role="group" aria-label="${esc(f.label)}">${[[true,'On'],[false,'Off']].map(([key,label])=>`<label><input type="radio" name="${f.id}" value="${key}" ${String(key)===String(value)?'checked':''} ${disabled}><span>${label}</span></label>`).join('')}</div>`;
  return `<div class="tpv-reference-option${f.id==='CFG-02-09'?' tpv-receipt-footer-editor':''}"><div class="tpv-setting-label"><label for="reference-${f.id}">${esc(f.label)}</label><details class="tpv-info-help" name="tpv-settings-help"><summary aria-label="Ayuda: ${esc(f.label)}">i</summary><div role="note">${esc(fieldHelp(f,binding))}</div></details></div>${control}</div>`;
 }

 return `<div class="tpv-reference-option tpv-option-unavailable"><span class="tpv-option-label">${esc(f.label)}</span><span class="tpv-option-status">No disponible aquí</span></div>`;
};
function preferenceGroupsHtml(section,fields,settings,editable,draft,categories){
 const sectionGroups={
  General:[['Venta y artículos',[1,2,3,4,5,6,7]],['Equipo y accesos',[8,9,10,11]]],
  Interfaz:[['Distribución del mostrador',[1,2,3,4,5,6]],['Selección de artículos',[7,8,9,10,11,12,'UI-VARIANT-GROUPING']],['Precios, existencias y almacenes',[13,14,15,16,17]]],
  Buscador:[['Disponibilidad y categorías',[1,2,3]],['Datos para buscar artículos',[4,5,6,7,8]]],
  'Funciones especiales':[['Pedidos y documentos',[1,2,3,4]],['Balanza y códigos',[5,6,7,9]],['Operativa del establecimiento',[8,10,11,12,13]]],
  'Estados y formas de pago':[['Formas de cobro',[1,2,3,4,5,6,7]],['Confirmación del pago',[8,9,10]],['Administración de cobros',[11,12,13,14,15,16]]]
 };
 const groups=section==='Ticket'?[
  ['Diseño y textos',[5,9,18,19,...RECEIPT_LAYOUT_FIELDS.map(field=>field.id).filter(id=>!id.startsWith('UI-RECEIPT-MERCHANT-')&&!['UI-RECEIPT-DATE','UI-RECEIPT-PHONE','UI-RECEIPT-HEADER-ALIGN','UI-RECEIPT-HEADER-SIZE','UI-RECEIPT-SHOW-REGISTRATION'].includes(id))]],
  ['Establecimiento e identificación',[2,4,23,34,35,37,40,'UI-RECEIPT-DATE','UI-RECEIPT-PHONE','UI-RECEIPT-HEADER-ALIGN','UI-RECEIPT-HEADER-SIZE','UI-RECEIPT-SHOW-REGISTRATION',...RECEIPT_LAYOUT_FIELDS.filter(field=>field.id.startsWith('UI-RECEIPT-MERCHANT-')).map(field=>field.id)]],
  ['Datos del cliente',[10,11,12,13,14,15,16,'UI-CUSTOMER-EXTRA-FIELD','UI-CUSTOMER-EXTRA-LABEL']],
  ['Artículos y columnas',[24,25,26,27,28,29,32,38,39]],
  ['Totales y descuentos',[17,30,31,33,36,41,42,43,44]],
  ['Impresión y documentos',[20,21,22]]
 ]:sectionGroups[section];
 if(!groups)return fields.map(f=>fieldHtml(f,settings,editable,draft,categories)).join('');
 const used=new Set();const blocks=groups.map(([title,ids],index)=>{const items=fields.filter(f=>ids.includes(f.id)||ids.includes(Number(f.id.split('-').at(-1))));const footer=items.findIndex(f=>f.id==='CFG-02-09'),alignment=items.findIndex(f=>f.id==='UI-RECEIPT-FOOTER-ALIGN');if(footer>=0&&alignment>footer)items.splice(footer+1,0,...items.splice(alignment,1));items.forEach(f=>used.add(f.id));return items.length?`<details class="tpv-settings-group" ${index===0?'open':''}><summary>${esc(title)}<span>${items.length} opciones</span></summary><div>${items.map(f=>fieldHtml(f,settings,editable,draft,categories)).join('')}</div></details>`:'';});
 const other=fields.filter(f=>!used.has(f.id));if(other.length)blocks.unshift(`<div class="tpv-settings-group-extra">${other.map(f=>fieldHtml(f,settings,editable,draft,categories)).join('')}</div>`);
 return blocks.join('');
}
export function receiptSetupFieldsHtml(receipt,{disabled=false,preview='',numbering=false,loyalty=false,promotion=false}={}){
 const settings=normalizeReferencePreferences({receipt}),original=REFERENCE_SETTINGS.find(g=>g.name==='Ticket');
 const fields=[...original.fields,...RECEIPT_LAYOUT_FIELDS,{id:'UI-CUSTOMER-EXTRA-FIELD',label:'Dato adicional que se imprime'},{id:'UI-CUSTOMER-EXTRA-LABEL',label:'Título del dato adicional'}].filter(f=>REFERENCE_PREFERENCE_FIELDS[f.id]?.group==='receipt');
 const draft=Object.fromEntries(fields.filter(f=>Object.hasOwn(receipt,REFERENCE_PREFERENCE_FIELDS[f.id].key)).map(f=>[f.id,receipt[REFERENCE_PREFERENCE_FIELDS[f.id].key]]));
 const pending=original.fields.filter(f=>(numbering?['CFG-02-17','CFG-02-36']:['CFG-02-03','CFG-02-06','CFG-02-07','CFG-02-08','CFG-02-17','CFG-02-36']).includes(f.id)&&!(loyalty&&f.id==='CFG-02-36')&&!(promotion&&f.id==='CFG-02-17'));
 return `<div class="tpv-receipt-setup-layout"><fieldset ${disabled?'disabled':''}>${preferenceGroupsHtml('Ticket',fields,settings,!disabled,draft,[])}${pending.length?`<details class="tpv-settings-group"><summary>Funciones aún pendientes de completar</summary><div>${pending.map(f=>`<div class="tpv-reference-option" data-setting-requirement="${f.id}"><span>${esc(f.label)}</span><span class="tpv-option-status">Pendiente</span></div>`).join('')}</div></details>`:''}</fieldset><aside class="tpv-settings-ticket-preview"><h5>Vista previa · ${settings.receipt.paperMm} mm</h5><div class="inline-actions"><button type="button" class="btn secondary" data-setup-ticket-print>Impresión de prueba</button></div><div data-receipt-setup-preview>${preview}</div></aside></div>`;
}
export function closeTicketSettingsHtml(closeOpts={},previewHtml=''){
 const o=closeOpts||{};
 const check=(key,label)=>`<label class="tpv-check"><input type="checkbox" data-tpv-close-ticket-field="${key}" ${o[key]!==false?'checked':''}> ${esc(label)}</label>`;
 const autoCheck=`<label class="tpv-check"><input type="checkbox" data-tpv-close-ticket-field="autoPrintOnClose" ${o.autoPrintOnClose===true?'checked':''}> Imprimir automáticamente al confirmar el cierre de caja</label>`;
 return `<section class="tpv-settings-card tpv-close-ticket-settings" aria-label="Configuración del ticket de cierre">
  <header><h5>Ticket de cierre de caja (Z)</h5><p class="small muted">Se guarda para tu usuario y hereda papel, logo, fuente y márgenes de la tienda.</p></header>
  <label>Título del ticket de cierre<input type="text" maxlength="80" data-tpv-close-ticket-field="title" value="${esc(o.title||'Cierre de caja (Z)')}"></label>
  <div class="tpv-settings-checks">
   ${check('showLogo','Logo del establecimiento')}
   ${check('showOperators','Operadores de apertura y cierre')}
   ${check('showSalesSummary','Resumen de ventas y devoluciones')}
   ${check('showPayments','Desglose por forma de pago')}
   ${check('showMovements','Entradas y salidas de efectivo')}
   ${check('showExpectedCounted','Arqueo completo (fondo, esperado, contado y diferencia)')}
   ${check('showMargin','Margen de ganancia del día (venta, coste, beneficio y %)')}
   ${check('showNote','Observaciones del arqueo')}
   ${autoCheck}
  </div>
  <label>Texto al pie del cierre (opcional)<textarea rows="2" maxlength="500" data-tpv-close-ticket-field="footer" placeholder="Ej. Firma del cajero / Revisado por">${esc(o.footer||'')}</textarea></label>
  ${previewHtml?`<details data-tpv-close-preview-shell open><summary>Vista previa del ticket de cierre</summary><div class="inline-actions" style="margin:6px 0"><button type="button" class="btn secondary" data-tpv-action="close-ticket-preview-print">Impresión de prueba cierre</button></div><div data-tpv-close-preview>${previewHtml}</div></details>`:''}
 </section>`;
}
export function referenceSettingsHtml(section='General',{values={},editable=false,draft={},practice=false,preview='',giftPreview='',returnPreview='',closePreview='',closeTicketHtml='',realPreview=false,realGiftPreview=false,realReturnPreview=false,canRealPreview=false,categories=[],connectedHtml='',coveredIds=[],scopeHtml='',brandingHtml='',soundHtml='',administrationHtml='',generalSetupHtml='',onlineOrdersHtml=''}={}){
 const settings=normalizeReferencePreferences(values);
 const original=REFERENCE_SETTINGS.find(g=>g.name===section)||REFERENCE_SETTINGS[0];
 const fields=(section==='Interfaz'?[{id:'UI-VIEW-MODE',label:'Vista del catálogo al iniciar'},{id:'UI-SHOW-PRODUCT-PRICES',label:'Mostrar precios en las tarjetas de artículos'},{id:'UI-VARIANT-GROUPING',label:'Mostrar variaciones en el catálogo'},{id:'UI-ALLOW-FULL-DISCOUNT',label:'Permitir descuentos del 100 % (pérdida / regalo)'},...original.fields]:section==='Ticket'?[...original.fields,...RECEIPT_LAYOUT_FIELDS,{id:'UI-CUSTOMER-EXTRA-FIELD',label:'Dato adicional que se imprime'},{id:'UI-CUSTOMER-EXTRA-LABEL',label:'Título del dato adicional'}]:original.fields).filter(f=>!coveredIds.includes(f.id)&&(!connectedHtml||!f.id.startsWith('CFG-13-')));
 const supported=fields.filter(f=>REFERENCE_PREFERENCE_FIELDS[f.id]),pending=fields.filter(f=>!REFERENCE_PREFERENCE_FIELDS[f.id]);
 return `<section class="tpv-reference-settings" aria-label="Configuración de TotusTPV">
 <header><div><small>TOTUSTPV · AJUSTES</small><h3>Configuración</h3></div><button type="button" class="btn secondary" data-tpv-action="sale">Volver al mostrador</button></header>${scopeHtml}
 <div class="tpv-reference-settings-layout"><nav aria-label="Apartados de configuración"><label class="tpv-settings-mobile-section">Apartado<select aria-label="Apartado de configuración" data-tpv-settings-section>${REFERENCE_SETTINGS.map(g=>`<option value="${esc(g.name)}" ${g===original?'selected':''}>${esc(g.name)}</option>`).join('')}</select></label><label class="tpv-settings-search">Buscar un ajuste<input type="search" data-tpv-settings-search placeholder="Logo, permisos, stock…" autocomplete="off"></label><p class="tpv-settings-search-status" data-tpv-settings-search-status role="status" hidden></p>${REFERENCE_SETTINGS.map(g=>`<button type="button" class="${g===original?'active':''}" data-tpv-reference-section="${esc(g.name)}" data-tpv-settings-keywords="${esc([g.name,...g.fields.map(f=>f.label)].join(' '))}" aria-current="${g===original?'page':'false'}">${esc(g.name)}</button>`).join('')}</nav>
 <article><header class="tpv-settings-section-head"><h4>${esc(original.name)}</h4><p class="tpv-reference-status">${generalSetupHtml?'Ajustes guardados en Central · no requieren una web.':practice?'Modo práctica · cambios guardados en este navegador.':'Ajustes del puesto seleccionado.'}</p></header>
 <div class="tpv-settings-editor"><div class="tpv-settings-fields">
 ${generalSetupHtml}${generalSetupHtml&&section==='General'?connectedHtml:''}${generalSetupHtml&&section==='Estados y formas de pago'?`<details class="tpv-settings-card tpv-settings-pending"><summary>Funciones pendientes de completar</summary><ul>${original.fields.filter(f=>!coveredIds.includes(f.id)&&!['CFG-04-06','CFG-04-07','CFG-04-08','CFG-04-09','CFG-04-11','CFG-04-12'].includes(f.id)).map(f=>`<li>${esc(f.label)}</li>`).join('')}</ul></details>`:''}${generalSetupHtml&&section==='Permisos'?`<details class="tpv-settings-card tpv-settings-pending"><summary>Confirmaciones y reglas de edición</summary><p>El cambio de operador, su identificación y la edición de artículos se configuran en General. Las confirmaciones sensibles se preparan en este apartado y se aplican al asignar el puesto. La autorización de totales negativos y la edición de pedidos ya confirmados siguen pendientes.</p></details>`:''}${generalSetupHtml&&section==='Devoluciones'?'<section class="tpv-settings-card"><h5>Importes y documentos</h5><p>Las devoluciones verificadas generan su abono y no pueden superar el importe pendiente de la venta original, incluidos sus descuentos.</p><button type="button" class="btn secondary" data-tpv-reference-section="Ticket">Configurar ajuste de puntos en Ticket</button><details class="tpv-settings-pending"><summary>Opciones pendientes de completar</summary><ul><li>Tratamiento del saldo sobrante y vales de devolución</li><li>Referencia segura del cobro original configurable</li><li>Consulta entre establecimientos autorizados</li></ul></details></section>':''}${generalSetupHtml&&section==='Funciones especiales'?`${onlineOrdersHtml}<section class="tpv-settings-card"><h5>Identificación de productos</h5><button type="button" class="btn secondary" data-tpv-reference-section="Códigos barras">Configurar generador de códigos de barras</button><details class="tpv-settings-pending"><summary>Opciones pendientes de completar</summary><ul>${original.fields.filter(f=>!coveredIds.includes(f.id)&&!['CFG-06-01','CFG-06-02','CFG-06-03','CFG-06-04','CFG-06-09','CFG-06-10','CFG-06-11'].includes(f.id)).map(f=>'<li>'+esc(f.label)+'</li>').join('')}</ul></details></section>`:''}${generalSetupHtml?'':` ${section==='Ticket'&&brandingHtml?`<div class="tpv-settings-card">${brandingHtml}</div>`:''}
 ${supported.length?`<form data-tpv-form="reference-preferences" class="tpv-settings-card"><header><h5>${section==='Ticket'?'Diseño del ticket':'Presentación y uso'}</h5></header>${preferenceGroupsHtml(section,supported,settings,editable,draft,categories)}${section==='General'?soundHtml:''}<footer><button type="submit" class="btn primary" ${!editable?'disabled':''}>Guardar cambios</button></footer></form>`:''}
 ${connectedHtml?`<div class="tpv-reference-connected">${connectedHtml}</div>`:''}
 ${practice&&pending.length?`<details class="tpv-settings-card tpv-settings-pending" ${!supported.length&&!connectedHtml?'open':''}><summary>Ajustes administrativos de la tienda <span>${pending.length}</span></summary><p>La práctica no configura los permisos ni las reglas de una tienda real. Selecciona un puesto conectado para administrar sus ajustes.</p>${administrationHtml}</details>`:''}
 `}
 ${section==='Ticket'?closeTicketHtml:''}
 </div>${section==='Ticket'&&!generalSetupHtml&&preview?`<aside class="tpv-settings-ticket-preview"><h5>Vista previa de impresión · ${settings.receipt.paperMm} mm</h5><p>${realPreview?'Documentos guardados de este puesto':'Diseño con un artículo de muestra'}</p><div class="tpv-preview-actions"><button type="button" class="btn primary" data-tpv-action="receipt-preview-open">Vista previa</button><button type="button" class="btn secondary" data-tpv-action="receipt-preview-print">Impresión de prueba</button>${canRealPreview?`<button type="button" class="btn secondary" data-tpv-action="${realPreview?'receipt-preview-example':'receipt-preview-real'}">${realPreview?'Ver diseño de muestra':'Cargar último ticket real'}</button>`:''}</div><div data-tpv-reference-preview>${preview}</div><details data-tpv-gift-preview-shell><summary>Ticket regalo${realPreview&&!realGiftPreview?' · muestra':''}</summary><p class="small muted">Hereda papel, márgenes, anchura, tipografía y cabecera del ticket principal.</p><div data-tpv-gift-preview>${giftPreview}</div></details><details data-tpv-return-preview-shell><summary>Ticket de devolución${realPreview&&!realReturnPreview?' · muestra':''}</summary><p class="small muted">Hereda papel, márgenes, anchura, tipografía y cabecera del ticket principal.</p><div data-tpv-return-preview>${returnPreview}</div></details>${closePreview?`<details data-tpv-close-preview-shell open><summary>Ticket de cierre de caja (Z)</summary><p class="small muted">Hereda papel, márgenes, anchura, tipografía y logo de la tienda.</p><div class="inline-actions" style="margin:6px 0"><button type="button" class="btn secondary" data-tpv-action="close-ticket-preview-print">Impresión de prueba cierre</button></div><div data-tpv-close-preview>${closePreview}</div></details>`:''}<p data-tpv-reference-preview-feedback role="status"></p></aside>`:''}</div></article></div></section>`;
}

export function referenceActionsHtml(live,available={},scope=null){
 const stores=Array.isArray(scope?.stores)?scope.stores:[],drawers=Array.isArray(scope?.drawers)?scope.drawers:[];
 const storeId=scope?.storeId&&stores.some(s=>s.id===scope.storeId)?scope.storeId:(stores[0]?.id||'');
 const storeDrawers=drawers.filter(d=>d.storeId===storeId);
 const drawerId=scope?.drawerId&&storeDrawers.some(d=>d.id===scope.drawerId)?scope.drawerId:(storeDrawers[0]?.id||'');
 const scopeEditable=scope?.editable!==false;
 const scopeHtml=stores.length?`<div class="tpv-daily-scope"><label><span>Tienda</span><select data-tpv-daily-store aria-label="Tienda en gestión diaria" ${scopeEditable?'':'disabled'}>${stores.map(s=>`<option value="${esc(s.id)}" ${s.id===storeId?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label><label><span>Caja</span><select data-tpv-daily-drawer aria-label="Caja en gestión diaria" ${scopeEditable&&storeDrawers.length?'':'disabled'}>${storeDrawers.map(d=>`<option value="${esc(d.id)}" ${d.id===drawerId?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label></div>`:'';
 const groups=[['Artículos, existencias y altas','Mercancía, inventario, códigos y altas sin salir del TPV',[
 ...(available.hideStock?[]:[['stock','Entrada de mercancía','Registra las unidades recibidas','store',live&&available.stock],
 ['inventory','Inventario','Cuenta, revisa diferencias y ajusta existencias','drawer',available.inventory]]),
 ...(available.productHistory||available.newProduct?[['product-history','Altas de productos','Da de alta artículos y sus variantes o retoma altas','store',Boolean(available.productHistory||available.newProduct)]]:[]),
 ...(available.barcodes?[['barcodes','Códigos de barras','Genera e imprime etiquetas de barras','store',true]]:[]),
 ['new-customer','Nuevo cliente','Crea su ficha y continúa con la venta','user',live&&available.newCustomer]]],
 ['Operaciones de venta y caja','Tickets guardados, documentos, arqueos e informes',[
 ...(available.credits?[['credits','Saldos pendientes','Consulta y cobra ventas a crédito','user',true]]:[]),
 ['drafts','Tickets aparcados','Continúa una venta guardada','cart',live||available.parking],
 ['budgets','Presupuestos','Prepara y convierte propuestas','drawer',live],
 ['history','Pedidos y devoluciones','Consulta ventas, documentos y reintegros','cart',true],
 ...(available.offlinePending?[['offline-pending','Ventas pendientes sin conexión','Revisa y sincroniza tickets guardados sin red','cart',true]]:[]),
 ['session','Caja y cierre','Movimientos, arqueo y cierre de jornada','drawer',true],
 ...(available.reports?[['reports','Informes de caja','Consulta y exporta cierres e historial','drawer',true]]:[])]]];
 return `<section class="tpv-reference-actions" aria-label="Gestión diaria"><header><div class="tpv-daily-heading"><small>TOTUSTPV · TU ESTABLECIMIENTO</small><h3>Gestión diaria</h3><p>Todo lo que acompaña a la venta, organizado en un solo lugar.</p></div>${scopeHtml}</header>${groups.map(([title,description,actions])=>`<section class="tpv-daily-group"><header><h4>${title}</h4><p>${description}</p></header><div class="tpv-action-card-grid">${actions.map(([action,label,description,image,enabled])=>`<button type="button" data-tpv-action="${action}" ${!enabled?'disabled title="Necesita una caja abierta y los permisos correspondientes"':''}><span class="tpv-action-symbol" aria-hidden="true">${workstationIcon(image)}</span><strong>${label}</strong><small>${description}</small></button>`).join('')}</div></section>`).join('')}</section>`;
}
