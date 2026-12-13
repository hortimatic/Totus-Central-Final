import {esc} from './utils.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';

/** Aviso de colas atascadas. Lee public.totus_sync_health (solo lectura):
 * lista lo que lleva demasiado tiempo sin confirmarse entre Central y las webs
 * (alta de producto sin confirmar, conflictos, cambios parados en cola). */
const KIND={product_sync:'Producto hacia la web',directory_sync:'Directorio hacia la web',catalogue_notice:'Cambio llegado de la web'};
const STATUS={uncertain:'Sin confirmar',conflict:'Conflicto: revisa el producto',pending:'Parado en cola',running:'Turno caducado',needs_configuration:'Falta configurar la conexión'};

export function syncHealthView(result,now=Date.now()){
 const items=Array.isArray(result?.items)?result.items:[];
 const total=Number.isFinite(Number(result?.total))?Math.max(0,Number(result.total)):items.length;
 const age=since=>{const ms=now-Date.parse(since);if(!Number.isFinite(ms)||ms<0)return '';const m=Math.floor(ms/60000);return m<60?m+' min':m<2880?Math.floor(m/60)+' h':Math.floor(m/1440)+' días';};
 const rows=items.map(row=>({
  title:String(row.product||'Sin nombre'),kind:KIND[row.kind]||'Sincronización',status:STATUS[row.status]||String(row.status||''),
  age:age(row.since),notice:String(row.notice||'')
 }));
 const label=total===0?'Sincronización al día':total+(total===1?' elemento atascado':' elementos atascados')+' entre Central y las webs';
 const html=total===0?'':'<header><strong>Sincronización con las webs</strong><button type="button" data-sync-health="close" aria-label="Cerrar">×</button></header>'
  +'<p class="small muted">Estos elementos llevan demasiado tiempo sin confirmarse. No se pierden datos: avisa a un responsable antes de repetirlos.</p><ul>'
  +rows.map(r=>'<li><strong>'+esc(r.title)+'</strong> · '+esc(r.kind)+'<br><span>'+esc(r.status)+(r.age?' · hace '+esc(r.age):'')+'</span>'+(r.notice?'<br><small>'+esc(r.notice)+'</small>':'')+'</li>').join('')
  +'</ul>'+(total>rows.length?'<small>Y '+esc(total-rows.length)+' más.</small>':'');
 return {total,label,html};
}

export function createSyncHealth({rpc,actor,can=()=>true,every=60000,doc=globalThis.document}){
 let host=null,button=null,panel=null,owner='',epoch=0,timer=null,busy=false;
 const valid=(who,n)=>Boolean(host)&&actor()===who&&owner===who&&epoch===n;
 function paint(view){
  if(!button)return;
  button.hidden=view.total===0;
  button.title=view.label;button.setAttribute('aria-label',view.label);
  button.querySelector('[data-sync-health-count]').textContent=view.total>99?'99+':String(view.total);
  panel.innerHTML=view.html;
  if(view.total===0)panel.hidden=true;
 }
 async function refresh(){
  if(busy||!host||!can('productos')||doc.visibilityState==='hidden')return;
  const who=owner,n=epoch;busy=true;
  try{const result=await rpc('totus_sync_health');if(valid(who,n))paint(syncHealthView(result));}
  catch{/* un fallo al comprobar no debe molestar al cajero; se reintenta en el siguiente turno */}
  finally{if(valid(who,n))busy=false;}
 }
 function click(event){
  const target=event.target.closest?.('[data-header="sync-health"],[data-sync-health="close"]');if(!target)return;
  if(target.dataset.syncHealth==='close'){panel.hidden=true;return;}
  panel.hidden=!panel.hidden;
 }
 return {
  start(parent){
   const who=actor();if(!who||!parent)return;
   if(owner===who&&timer)return;
   this.stop();owner=who;epoch++;host=parent;
   button=doc.createElement('button');button.type='button';button.dataset.header='sync-health';button.hidden=true;
   button.innerHTML='<span aria-hidden="true">⚠</span><span data-sync-health-count class="header-count has-alert">0</span>';
   panel=doc.createElement('div');panel.className='header-calendar';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Sincronización con las webs');panel.hidden=true;
   host.append(button,panel);host.addEventListener('click',click);
   void refresh();timer=setInterval(()=>{void refresh();},every);
  },
  stop(){
   epoch++;clearInterval(timer);timer=null;busy=false;
   host?.removeEventListener?.('click',click);button?.remove();panel?.remove();
   host=button=panel=null;owner='';
  },
  refresh
 };
}
