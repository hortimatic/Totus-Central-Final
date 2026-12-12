/** Texto claro del descuento general del ticket en el resumen de Venta actual.
 * Devuelve '' si no hay descuento general configurado. */
export function ticketDiscountHint({discountKind,discountValue,beforeCents,afterCents,money}){
 if(!discountKind)return '';
 const raw=String(discountValue??'').trim();
 if(!raw)return '';
 if(!Number.isSafeInteger(beforeCents)||!Number.isSafeInteger(afterCents)||beforeCents<=afterCents){
  return 'Dto. ticket activo';
 }
 const saved=beforeCents-afterCents;
 if(discountKind==='percent'){
  const pct=Number(raw.replace(',','.'));
  const pctText=Number.isFinite(pct)&&pct>0?` (-${String(pct).replace('.',',')} %)`:'';
  return `Subtotal: ${money(beforeCents)} \u00b7 Dto. ticket${pctText}: \u2212${money(saved)}`;
 }
 return `Subtotal: ${money(beforeCents)} \u00b7 Dto. ticket: \u2212${money(saved)}`;
}
