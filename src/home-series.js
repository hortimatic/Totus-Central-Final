import {rescaleActivityChart} from './dashboard-activity.js?v=75471bd07262396b295c8a396c07370470b68351';

// Account preference only. Never serialize the dashboard or reference the style library.
export function createHomeSeries({rpc,live}){
 let chart,notice,revision=null,hidden={},phase='idle',queued=false;
 const pending=new Map();
 const selected=key=>!(pending.get(key)??hidden[key]??false);
 function paint(){
  if(!chart||!live())return;
  for(const cb of chart.querySelectorAll('[data-series-key]')){
   cb.checked=selected(cb.dataset.seriesKey);
   const selector='[data-activity-series="'+CSS.escape(cb.dataset.activityToggle)+'"]';
   for(const line of chart.querySelectorAll(selector))line.style.display=cb.checked?'':'none';
  }
  rescaleActivityChart(chart);
  notice.replaceChildren();
  notice.hidden=!['error','conflict','loading','saving'].includes(phase);
  if(notice.hidden)return;
  function action(label,callback){
   const button=document.createElement('button');
   button.type='button';button.className='btn secondary';button.textContent=label;
   button.onclick=()=>{if(live())callback()};
   notice.append(' ',button);
  }
  if(phase==='saving')notice.textContent='Guardando series…';
  if(phase==='loading')notice.textContent='Cargando selección de series…';
  if(phase==='error'){
   notice.textContent=pending.size?'Series sin confirmar. Tus cambios siguen pendientes.':'No se pudo cargar la selección de series.';
   action('Volver a leer',()=>request(false));
  }
  if(phase==='conflict'){
   notice.textContent='La cuenta tiene otra selección. Cambios pendientes: '+pending.size+'.';
   action('Usar selección de la cuenta',()=>{pending.clear();phase='ready';paint()});
   action('Aplicar mis cambios',()=>{phase='ready';void request(true)});
  }
 }
 function schedule(){
  if(queued||phase!=='ready'||!pending.size)return;
  queued=true;
  queueMicrotask(()=>{
   queued=false;
   if(phase==='ready'&&pending.size)void request(true);
  });
 }
 async function request(write){
  if(!live()||phase==='saving'||phase==='loading')return;
  const sent=new Map(pending),expected=revision;
  phase=write?'saving':'loading';paint();
  try{
   const result=await rpc('totus_home_series',{
    p_changes:write?Object.fromEntries(sent):null,p_expected_revision:write?expected:null
   });
   if(!live())return;
   if(!Number.isSafeInteger(result?.revision)||result.revision<0||
      !result.hidden||typeof result.hidden!=='object'||Array.isArray(result.hidden)||
      typeof result.conflict!=='boolean'||(write&&!result.conflict&&result.revision!==expected+1))
    throw Error('Respuesta de series no válida');
   revision=result.revision;hidden=result.hidden;
   // A click while saving must survive the response to the earlier click.
   for(const [key,value] of pending)if(value===!!hidden[key])pending.delete(key);
   const changedElsewhere=result.conflict||(!write&&expected!==null&&revision!==expected);
   phase=changedElsewhere&&pending.size?'conflict':'ready';
   paint();schedule();
  }catch{
   if(live()){phase='error';paint()}
  }
 }
 function bind(body,storeIds){
  chart=body.querySelector('.activity-interactive');
  if(!chart)return;
  notice=document.createElement('div');
  notice.setAttribute('role','status');notice.dataset.seriesNotice='';
  chart.before(notice);
  for(const cb of chart.querySelectorAll('[data-activity-toggle]')){
   const key=cb.dataset.activityToggle,match=/^store-(\d+)-(sales|margin)$/.exec(key);
   if(match&&!storeIds[Number(match[1])])continue;
   cb.dataset.seriesKey=match?'store:'+storeIds[Number(match[1])]+':'+match[2]:key;
   cb.addEventListener('change',()=>{
    if(!live()||!chart?.contains(cb))return;
    pending.set(cb.dataset.seriesKey,!cb.checked);
    paint();schedule();
   });
  }
  if(phase==='idle')void request(false);
  else paint();
 }
 return {bind,dispose(){chart=null;notice=null}};
}
