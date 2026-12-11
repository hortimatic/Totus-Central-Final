export function bubbleReadIntent(prompt){
 const message=prompt.trim().replace(/^¿/,'').replace(/[?!.]+$/,'');
 const sales=/^(?:dime |consulta |cu[aá]les son )?(?:las )?ventas de hoy(?: (?:de|en) ([^\r\n.!?,;]{1,80}))?(?:[.!?]\s+(?:dame|indica) el n[uú]mero y el importe bruto)?$/i.exec(message);
 if(sales)return {tool:'consultar_ventas_tickets',args:{tienda:sales[1]?.trim()}};
 const stock=/^(?:dime |consulta )?(?:el )?stock de ([^\r\n.!?,;]{1,200}?)(?: en ([^\r\n.!?,;]{1,80}))?(?:[.!?]\s+(?:dame|indica) la cantidad de unidades)?$/i.exec(message);
 if(stock&&!/\s+y\s+(?:crea|borra|edita|ajusta|modifica|actualiza|consulta|dime)\b/i.test(stock[1]))
  return {tool:'buscar_productos',args:{consulta:stock[1].trim(),tienda:stock[2]?.trim(),limite:6,incluir_stock:true}};
 return null;
}

export function taskReadIntent({description,title}){
 const instruction=String(description||'').trim();
 if(instruction)return bubbleReadIntent(instruction);
 const caption=String(title||'').trim();
 return bubbleReadIntent(caption)||bubbleReadIntent(caption.replace(/^[^:\r\n]+:\s*/,''));
}
