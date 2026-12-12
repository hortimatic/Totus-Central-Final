/** Cierre al pulsar fuera: el panel de opciones del catálogo (vista, orden y
 * filtros) y el diálogo de variantes. Una sola función, sin estado, que usa el
 * workspace con la misma señal de aborto que el resto de sus escuchas. */
export function outsideClose(event,root,{busy=()=>false}={}){
 const target=event?.target,closed=[];
 if(!target||!root?.querySelectorAll)return closed;
 for(const panel of root.querySelectorAll('details.tpv-catalogue-options[open]')){
  if(!panel.contains(target)){panel.open=false;closed.push('options');}
 }
 const dialog=root.querySelector('.tpv-variant-dialog[open]');
 if(dialog&&target===dialog&&!busy()){
  // El fondo oscuro de un <dialog> modal llega como el propio diálogo: solo cuenta si el clic cae fuera de su caja.
  const box=dialog.getBoundingClientRect(),x=event.clientX,y=event.clientY;
  if(Number.isFinite(x)&&Number.isFinite(y)&&(x<box.left||x>box.right||y<box.top||y>box.bottom)){
   const back=dialog.querySelector('[data-tpv-action="back-products"]');
   if(back){back.click();closed.push('variant');}
  }
 }
 return closed;
}
