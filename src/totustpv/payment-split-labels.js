/** Rotulos del cobro mixto: siguen a los medios elegidos para que cada importe diga de que pago habla.
 * Funcion pura (sin DOM): recibe lo escrito en el formulario y devuelve los textos y el segundo importe. */
export function splitLabels({mixed,first,second,firstAmountText,totalCents,name,parseCents,money}){
 let firstAmount=null;
 try{
  const typed=String(firstAmountText??'').trim();
  if(mixed&&typed){const cents=parseCents(typed);if(Number.isSafeInteger(cents)&&cents>0&&cents<totalCents)firstAmount=cents;}
 }catch{firstAmount=null;}
 const secondAmount=firstAmount===null?null:totalCents-firstAmount;
 const cashCents=!mixed||firstAmount===null?null:first==='cash'?firstAmount:second==='cash'?secondAmount:null;
 return {
  first:mixed&&first?'Importe del primer pago ('+name(first)+') \u00b7 \u20ac':'Importe del primer pago \u00b7 \u20ac',
  second:mixed&&second?'Importe del segundo pago ('+name(second)+') \u00b7 \u20ac':'Importe del segundo pago \u00b7 \u20ac',
  secondValue:mixed&&secondAmount!==null?(secondAmount/100).toFixed(2).replace('.',','):'',
  received:cashCents===null?'Efectivo recibido \u00b7 \u20ac':'Efectivo recibido \u00b7 parte en efectivo '+money(cashCents)+' \u00b7 \u20ac'
 };
}
