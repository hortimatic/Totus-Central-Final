export function lineOptions(value){
 if(value===undefined)return {allowPriceChanges:false,requireSaleNote:false,allowNameChanges:false};
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>!['allowPriceChanges','requireSaleNote','allowNameChanges'].includes(key))||
  Object.values(value).some(item=>typeof item!=='boolean'))throw Error('Revisa las opciones del ticket.');
 return {allowPriceChanges:value.allowPriceChanges===true,requireSaleNote:value.requireSaleNote===true,allowNameChanges:value.allowNameChanges===true};
}
export const lineOptionsFromForm=fields=>({allowPriceChanges:fields.get('allowPriceChanges')==='on',requireSaleNote:fields.get('requireSaleNote')==='on',allowNameChanges:fields.get('allowNameChanges')==='on'});
export function lineOptionsHtml(value,canEdit,{showPrice=true,showName=true,showNote=true}={}){
 const options=lineOptions(value),hidden=key=>`<input type="hidden" name="${key}" value="${options[key]?'on':'off'}">`;
 const row=(key,label,help)=>`<div class="tpv-setting-row"><div class="tpv-setting-label"><label class="tpv-check"><input type="checkbox" name="${key}" ${options[key]?'checked':''} ${canEdit?'':'disabled'}> ${label}</label><details class="tpv-info-help" name="tpv-settings-help"><summary aria-label="Ayuda: ${label}">i</summary><div role="note">${help}</div></details></div></div>`;
 return `<fieldset class="tpv-line-options"><legend>Opciones del ticket</legend>
 ${showPrice?row('allowPriceChanges','Permitir fijar el precio de un artículo en este ticket','Requiere permiso para editar ventas. El precio del catálogo se conserva.'):hidden('allowPriceChanges')}
 ${showName?row('allowNameChanges','Permitir cambiar el nombre de un artículo en esta venta','El nombre del catálogo se conserva.'):hidden('allowNameChanges')}
 ${showNote?row('requireSaleNote','Pedir una nota interna antes de cobrar','La nota se guarda en el pedido y solo es visible para el equipo.'):hidden('requireSaleNote')}
 </fieldset>`;
}
export function lineAdjustment(value){
 if(value===undefined)return undefined;
 const valid=value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===2&&Object.keys(value).every(key=>['kind','value'].includes(key))&&
  ['percent','amount','price'].includes(value.kind)&&Number.isSafeInteger(value.value)&&(value.kind==='price'?value.value>=0:value.value>0)&&value.value<=100000000000&&
  (value.kind!=='percent'||value.value<=10000)&&(value.kind!=='price'||value.value<=999999999);
 if(!valid)throw Error('TPV_LINE_ADJUSTMENT_INVALID');return {kind:value.kind,value:value.value};
}
