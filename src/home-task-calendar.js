import {esc} from './utils.js?v=918e3726d15955b56c7e8891627adbe7c130c81b';
import {modal} from './components.js?v=918e3726d15955b56c7e8891627adbe7c130c81b';
import {state} from './state.js?v=918e3726d15955b56c7e8891627adbe7c130c81b';
import {taskToday,taskDate,taskRange,fetchTasks,addTaskDays,TASK_STATES,GEMINI_TASK_ASSIGNEE} from './tasks-core.js?v=918e3726d15955b56c7e8891627adbe7c130c81b';
import {createDaySheetPanel} from './day-sheet-panel.js?v=918e3726d15955b56c7e8891627adbe7c130c81b';

const calArt=name=>new URL('../assets/mascots/davinia-inicio/'+name,import.meta.url).href;
// Fechas verificadas (BOE, IGN, calendarios oficiales de organizadores 2026-2027)
// Distingue claramente: festivo, tradicion, estacion (IGN), hora (BOE/UE) — sin deducir cierres de tienda
const SPECIAL_EVENTS={
 '2026-12-06':{kind:'festivo',badge:'Festivo · BOE',title:'Día de la Constitución',source:'BOE'},
 '2026-12-08':{kind:'festivo',badge:'Festivo · BOE',title:'Inmaculada Concepción',source:'BOE'},
 '2026-12-21':{kind:'estacion',badge:'Estación · IGN',title:'Solsticio de invierno (21:50)',source:'IGN',art:calArt('cal-winter.png')},
 '2026-12-24':{kind:'tradicion',badge:'Tradición',title:'Nochebuena',source:'Tradición',art:calArt('cal-navidad.png')},
 '2026-12-25':{kind:'festivo',badge:'Festivo · BOE',title:'Navidad (Natividad del Señor)',source:'BOE',art:calArt('cal-navidad.png')},
 '2026-12-31':{kind:'tradicion',badge:'Tradición',title:'Nochevieja · Campanadas',source:'Tradición',art:calArt('cal-newyear.png')},
 '2027-01-01':{kind:'festivo',badge:'Festivo · BOE',title:'Año Nuevo',source:'BOE',art:calArt('cal-newyear.png')},
 '2027-01-05':{kind:'tradicion',badge:'Tradición',title:'Cabalgata de Reyes',source:'Tradición',art:calArt('cal-reyes.png')},
 '2027-01-06':{kind:'festivo',badge:'Festivo · BOE',title:'Epifanía del Señor (Reyes)',source:'BOE',art:calArt('cal-reyes.png')},
 '2027-03-15':{kind:'tradicion',badge:'Tradición',title:'Fallas de Valencia (Plantà)',source:'JCF',art:calArt('cal-fallas.png')},
 '2027-03-16':{kind:'tradicion',badge:'Tradición',title:'Fallas de Valencia',source:'JCF',art:calArt('cal-fallas.png')},
 '2027-03-17':{kind:'tradicion',badge:'Tradición',title:'Fallas · Ofrenda',source:'JCF',art:calArt('cal-fallas.png')},
 '2027-03-18':{kind:'tradicion',badge:'Tradición',title:'Fallas · Nit del Foc',source:'JCF',art:calArt('cal-fallas.png')},
 '2027-03-19':{kind:'tradicion',badge:'Tradición / Local',title:'San José · Cremà de las Fallas',source:'JCF',art:calArt('cal-fallas.png')},
 '2027-03-20':{kind:'estacion',badge:'Estación · IGN',title:'Equinoccio de primavera',source:'IGN',art:calArt('cal-spring.png')},
 '2027-03-21':{kind:'tradicion',badge:'Tradición',title:'Domingo de Ramos (Semana Santa)',source:'Calendario litúrgico',art:calArt('cal-semana-santa.png')},
 '2027-03-25':{kind:'tradicion',badge:'Tradición / Autonómico',title:'Jueves Santo',source:'BOE',art:calArt('cal-semana-santa.png')},
 '2027-03-26':{kind:'festivo',badge:'Festivo · BOE',title:'Viernes Santo',source:'BOE',art:calArt('cal-semana-santa.png')},
 '2027-03-28':{kind:'hora',badge:'Cambio de hora · BOE',title:'Horario de verano (02:00 → 03:00) y Domingo de Resurrección',source:'BOE / UE',art:calArt('cal-dst.png')},
 '2027-06-21':{kind:'estacion',badge:'Estación · IGN',title:'Solsticio de verano',source:'IGN',art:calArt('cal-summer.png')},
 '2027-07-06':{kind:'tradicion',badge:'Tradición',title:'San Fermín · Chupinazo',source:'Ayto. Pamplona',art:calArt('cal-sanfermin.png')},
 '2027-07-07':{kind:'tradicion',badge:'Tradición',title:'San Fermín (Día grande)',source:'Ayto. Pamplona',art:calArt('cal-sanfermin.png')},
 '2027-07-14':{kind:'tradicion',badge:'Tradición',title:'San Fermín · Pobre de mí',source:'Ayto. Pamplona',art:calArt('cal-sanfermin.png')},
 '2027-09-23':{kind:'estacion',badge:'Estación · IGN',title:'Equinoccio de otoño',source:'IGN',art:calArt('cal-autumn.png')},
 '2027-10-25':{kind:'hora',badge:'Cambio de hora · BOE',title:'Horario de invierno (03:00 → 02:00)',source:'BOE / UE',art:calArt('cal-dst.png')},
 '2027-10-31':{kind:'tradicion',badge:'Tradición + Cambio de hora',title:'Halloween y cambio de hora (03:00 → 02:00)',source:'Tradición / BOE',art:calArt('cal-halloween.png')},
 '2027-12-22':{kind:'estacion',badge:'Estación · IGN',title:'Solsticio de invierno',source:'IGN',art:calArt('cal-winter.png')},
 '2027-12-24':{kind:'tradicion',badge:'Tradición',title:'Nochebuena',source:'Tradición',art:calArt('cal-navidad.png')},
 '2027-12-25':{kind:'festivo',badge:'Festivo · BOE',title:'Navidad (Natividad del Señor)',source:'BOE',art:calArt('cal-navidad.png')}
};

function skySeasonInfo(dateStr){
 const month=Number(String(dateStr||taskToday()).slice(5,7))||12;
 if(month===12||month<=2)return {season:'winter',label:'Invierno',condition:'Nubes y claros (ejemplo)',temp:'11 °C'};
 if(month>=3&&month<=5)return {season:'spring',label:'Primavera',condition:'Sol y brisa suave (ejemplo)',temp:'19 °C'};
 if(month>=6&&month<=8)return {season:'summer',label:'Verano',condition:'Despejado y cálido (ejemplo)',temp:'29 °C'};
 return {season:'autumn',label:'Otoño',condition:'Intervalos nubosos (ejemplo)',temp:'16 °C'};
}
function skyLocality(){
 const stores=(state?.data?.stores||[]).filter(s=>s.active!==false);
 const first=stores.find(s=>s.city||s.locality||s.town);
 return first?.city||first?.locality||first?.town||'Madrid (tienda)';
}
function skyStripHtml(anchor){
 const info=skySeasonInfo(anchor),city=skyLocality();
 return `<button type="button" class="home-sky-strip" data-ht-action="sky" data-season="${info.season}" aria-label="El cielo de hoy en ${esc(city)} (datos de ejemplo, fuente no disponible). Pulsar para ver detalle">
  <span class="home-sky-visual" aria-hidden="true">
   <svg viewBox="0 0 44 24" class="home-sky-svg">
    <circle cx="13" cy="10" r="5" class="sky-sun"/>
    <path d="M16 17h14a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 19.7 7.8 4.2 4.2 0 0 0 16 17Z" class="sky-cloud"/>
   </svg>
  </span>
  <span class="home-sky-text"><strong>El cielo de hoy · ${esc(city)}</strong><small>${esc(info.label)} · ${esc(info.temp)} · ${esc(info.condition)}</small></span>
  <span class="badge warn home-sky-status">Ejemplo · No disponible</span>
 </button>`;
}

const personEmailOf=row=>String(row?.assigned_email||row?.created_email||'').trim().toLowerCase();
function personObj(people,email){
 if(!email)return {email:'',name:'Sin asignar'};
 if(email===GEMINI_TASK_ASSIGNEE)return {email,name:'Gemini IA'};
 const found=(people||[]).find(p=>String(p.email||'').trim().toLowerCase()===email);
 return {email,name:found?.name||email.split('@')[0]||email};
}
function initialsOf(name,email){
 if(email===GEMINI_TASK_ASSIGNEE)return 'IA';
 const parts=String(name||'').trim().split(/\s+/).filter(Boolean);
 return parts.length?parts.slice(0,2).map(p=>p[0]).join('').toLocaleUpperCase('es'):'?';
}
function toneOf(email){
 if(!email)return 1;
 if(email===GEMINI_TASK_ASSIGNEE)return 5;
 let h=0;for(let i=0;i<email.length;i++)h=(h*31+email.charCodeAt(i))>>>0;
 return (h%5)+1;
}

export function calendarRange(anchor,view){
 if(view==='day')return {from:taskDate(anchor),to:anchor};
 if(view==='list')return taskRange(anchor,'week');
 return taskRange(anchor,view);
}
export function calendarShift(anchor,view,step){
 if(view!=='month')return addTaskDays(anchor,step*(view==='week'||view==='list'?7:1));
 const d=new Date(anchor.slice(0,7)+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+step);
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
 return d.toISOString().slice(0,7)+'-'+String(Math.min(last,Number(anchor.slice(-2)))).padStart(2,'0');
}

function formatPeriodLabel(anchor,view,range){
 const fmt=d=>d.split('-').reverse().join('/');
 if(view==='day')return fmt(anchor);
 if(view==='week'||view==='list')return fmt(range.from)+' — '+fmt(range.to);
 const d=new Date(anchor.slice(0,7)+'-01T12:00:00Z');
 const label=d.toLocaleDateString('es-ES',{month:'long',year:'numeric',timeZone:'UTC'});
 return label.charAt(0).toUpperCase()+label.slice(1);
}

export function createHomeTaskCalendar({rpc,actor,can,onOpen=()=>{},onCreate=null,canCreate=()=>false,personalEmail=null}){
 let host=null,owner=null,generation=0,view='month',anchor=taskToday(),data=null,key='',error='',busy=false,selectedUser='',stateFilter='all',followToday=true;
 const current=(el,n,who)=>host===el&&el.isConnected&&generation===n&&actor()===who;
 const storesList=()=>state?.data?.stores||[];
 const sheet=createDaySheetPanel({
  getStore:id=>storesList().find(s=>s.id===id)||{id:'general',name:'General'},
  onToggleDone:()=>{onOpen(anchor);},
  onMoveTask:()=>{onOpen(anchor);}
 });

 function visibleRows(){
  return (data?.rows||[]).filter(row=>{
   if(selectedUser&&personEmailOf(row)!==selectedUser)return false;
   if(stateFilter==='pending'&&row.state==='done')return false;
   if(stateFilter==='done'&&row.state!=='done')return false;
   return true;
  });
 }

 function enhanceSheet(date,dayTasks){
  const win=document.querySelector('.ds-sheet-window');
  if(!win)return;
  const body=win.querySelector('.ds-sheet-body'),ev=SPECIAL_EVENTS[date];
  if(body&&ev&&!body.querySelector('.icp-sheet-event-banner')){
   const banner=document.createElement('div');
   banner.className='icp-sheet-event-banner kind-'+ev.kind;
   const visual=ev.art?`<img class="icp-sheet-event-art" src="${esc(ev.art)}" alt="">`:'';
   banner.innerHTML=`${visual}<span><strong>${esc(ev.title)}</strong> <small class="muted">(${esc(ev.source)})</small></span><span class="icp-sheet-event-tag">${esc(ev.badge)}</span>`;
   body.prepend(banner);
  }
  const people=data?.people||[];
  win.querySelectorAll('.ds-task-row[data-task-id]').forEach(rowEl=>{
   const tid=rowEl.dataset.taskId,task=(dayTasks||[]).find(t=>String(t.task_id)===String(tid));
   if(!task)return;
   const resp=personObj(people,personEmailOf(task));
   const meta=document.createElement('div');
   meta.className='icp-task-meta';
   meta.innerHTML=`<span class="icp-avatar tone-${toneOf(resp.email)}">${esc(initialsOf(resp.name,resp.email))}</span><span><strong>${esc(resp.name)}</strong> · ${esc(TASK_STATES[task.state]||'Sin estado')}</span>`;
   const actions=rowEl.querySelector('.ds-task-actions');
   if(actions){
    actions.innerHTML=`<button type="button" class="ds-move-btn" data-icp-sheet-open>Abrir en Tareas</button>`;
    rowEl.insertBefore(meta,actions);
   }
   const cb=rowEl.querySelector('[data-ds-toggle]');
   if(cb)cb.disabled=true;
  });
  win.querySelector('[data-icp-sheet-open]')?.addEventListener('click',()=>onOpen(date));
  if(body&&canCreate()&&onCreate&&!body.querySelector('[data-icp-sheet-create]')){
   const foot=document.createElement('div');foot.className='home-widget-actions';
   foot.innerHTML='<button type="button" class="btn primary" data-icp-sheet-create>Crear tarea en este día</button><button type="button" class="btn secondary" data-icp-sheet-open-all>Abrir Tareas</button>';
   foot.querySelector('[data-icp-sheet-create]')?.addEventListener('click',()=>{sheet.close();onCreate(date);});
   foot.querySelector('[data-icp-sheet-open-all]')?.addEventListener('click',()=>{sheet.close();onOpen(date);});
   body.append(foot);
  }
 }

 function showTip(target){
  if(!host?.isConnected)return;
  const cal=host.querySelector('.home-task-calendar'),tipBox=host.querySelector('[data-icp-tooltip]');
  const el=target?.closest?.('[data-icp-tip]');
  if(!cal||!tipBox||!el||!cal.contains(el)){if(tipBox)tipBox.hidden=true;return;}
  tipBox.textContent=el.dataset.icpTip||'';tipBox.hidden=false;
  const cRect=cal.getBoundingClientRect(),eRect=el.getBoundingClientRect(),tRect=tipBox.getBoundingClientRect();
  const left=Math.max(4,Math.min(eRect.left-cRect.left,cRect.width-tRect.width-4));
  const topAbove=eRect.top-cRect.top-tRect.height-6,topBelow=eRect.bottom-cRect.top+6;
  const top=topAbove>=4?topAbove:Math.min(topBelow,Math.max(4,cRect.height-tRect.height-4));
  tipBox.style.left=Math.round(left)+'px';tipBox.style.top=Math.round(top)+'px';
 }

 function render(){
  if(!host?.isConnected)return;
  if(!can()){host.innerHTML='<p id="tasksHomeSummary">Tu cuenta no tiene acceso al calendario de tareas.</p>';return;}
  const range=calendarRange(anchor,view),rows=visibleRows(),count=Math.round((Date.parse(range.to)-Date.parse(range.from))/86400000)+1;
  const people=data?.people||[],items=rows.filter(r=>r.scheduled_on===anchor),finished=items.filter(r=>r.state==='done').length,today=taskToday();
  const cellsHtml=Array.from({length:count},(_,i)=>{
   const date=addTaskDays(range.from,i),dayTasks=rows.filter(r=>r.scheduled_on===date&&r.state!=='cancelled'),n=dayTasks.length,done=dayTasks.filter(r=>r.state==='done').length,ev=SPECIAL_EVENTS[date];
   const byPerson=new Map();for(const t of dayTasks){const em=personEmailOf(t)||'_';if(!byPerson.has(em))byPerson.set(em,[]);byPerson.get(em).push(t);}
   const avatars=[...byPerson.entries()].slice(0,3).map(([em,list])=>{
    const p=personObj(people,em==='_'?'':em),tip=p.name+' · '+list.length+' '+(list.length===1?'tarea':'tareas')+'\n'+list.slice(0,3).map(t=>'• '+(t.starts_time?t.starts_time+' · ':'')+t.title+' ('+(TASK_STATES[t.state]||'Pendiente')+')').join('\n');
    return '<span class="icp-avatar tone-'+toneOf(p.email)+'" tabindex="0" data-icp-tip="'+esc(tip)+'" aria-label="'+esc(p.name)+'">'+esc(initialsOf(p.name,p.email))+'</span>';
   }).join('')+(byPerson.size>3?'<span class="icp-avatar-more">+'+(byPerson.size-3)+'</span>':'');
   const maxTitles=view==='month'?2:4;
   const daySummary=[date.split('-').reverse().join('/'),ev?ev.badge+': '+ev.title:'',n?n+' '+(n===1?'tarea':'tareas')+' ('+done+' completadas)':'Sin tareas programadas'].filter(Boolean).join(' · ');
   return '<button type="button" class="icp-day-cell '+(n?'has-tasks':'is-empty')+(ev?.kind==='festivo'?' is-holiday':'')+'" data-ht-action="date" data-date="'+date+'" data-icp-tip="'+esc(daySummary)+'" aria-pressed="'+(date===anchor)+'" '+(date===today?'aria-current="date"':'')+' aria-label="'+date+' · '+n+' tareas"><span class="icp-cell-head"><span class="icp-cell-num">'+Number(date.slice(-2))+'</span><span class="icp-cell-badges">'+(ev?'<span class="icp-event-icon kind-'+ev.kind+(ev.art?' has-art':'')+'" data-icp-tip="'+esc(ev.badge+': '+ev.title+' ('+ev.source+')')+'">'+(ev.art?'<img class="icp-event-art" src="'+esc(ev.art)+'" alt="">':'')+'</span>':'')+(n?'<span class="icp-cell-count'+(done===n?' all-done':'')+'">'+done+'/'+n+'</span>':'')+'</span></span>'+(ev?'<span class="icp-event-label kind-'+ev.kind+'">'+esc(ev.title)+'</span>':'')+(n?'<span class="icp-avatars-row">'+avatars+'</span><span class="icp-cell-titles home-task-cell-titles">'+dayTasks.slice(0,maxTitles).map(t=>'<span class="icp-task-chip is-'+esc(t.state||'pending')+'"><i></i><span>'+esc((t.starts_time?t.starts_time+' ':'')+t.title)+'</span></span>').join('')+(n>maxTitles?'<span class="icp-more-chip">+'+(n-maxTitles)+' más</span>':'')+'</span>':'<span class="icp-empty-label">Libre</span>')+'</button>';
  }).join('');

  const listHtml=Array.from({length:count},(_,i)=>{
   const date=addTaskDays(range.from,i),dayTasks=rows.filter(r=>r.scheduled_on===date&&r.state!=='cancelled'),ev=SPECIAL_EVENTS[date];
   if(!dayTasks.length&&!ev)return '';
   const done=dayTasks.filter(r=>r.state==='done').length;
   return '<button type="button" class="icp-list-day" data-ht-action="date" data-date="'+date+'" aria-pressed="'+(date===anchor)+'"><span class="icp-list-day-main"><span class="icp-list-day-head"><span>'+esc(date.split('-').reverse().join('/'))+'</span>'+(ev?'<span class="icp-event-label kind-'+ev.kind+'">'+esc(ev.title)+'</span>':'')+'</span>'+dayTasks.map(t=>'<span class="icp-task-chip is-'+esc(t.state||'pending')+'"><i></i><span>'+esc((t.starts_time?t.starts_time+' · ':'')+t.title)+'</span></span>').join('')+'</span>'+(dayTasks.length?'<span class="icp-cell-count'+(done===dayTasks.length?' all-done':'')+'">'+done+'/'+dayTasks.length+'</span>':'')+'</button>';
  }).filter(Boolean).join('')||'<p class="small muted">Sin tareas ni fechas señaladas en esta semana.</p>';

  host.innerHTML='<section class="icp-calendar home-task-calendar" aria-label="Calendario de tareas">'+skyStripHtml(anchor)+'<div class="home-task-controls">'+(data?.can_select_users?'<label class="home-task-user">Usuario<select data-ht-user data-draft-ignore><option value="">Todo el equipo</option>'+people.map(p=>'<option value="'+esc(p.email)+'" '+(selectedUser===p.email?'selected':'')+'>'+esc(p.name||p.email)+'</option>').join('')+'</select></label>':'')+'<div class="icp-period-pill" role="group" aria-label="Navegación del calendario"><button type="button" data-ht-action="previous" aria-label="Periodo anterior">‹</button><span class="icp-period-date-btn" title="Cambiar fecha">'+esc(formatPeriodLabel(anchor,view,range))+'<input class="icp-period-date-input" type="date" data-ht-date value="'+anchor+'" aria-label="Fecha" data-draft-ignore></span><button type="button" data-ht-action="next" aria-label="Periodo siguiente">›</button></div><button type="button" data-ht-action="today">Hoy</button><label class="home-task-select">Vista<select data-ht-view aria-label="Vista del calendario" data-draft-ignore>'+[['day','Día'],['week','Semana'],['month','Mes'],['list','Lista']].map(([v,label])=>'<option value="'+v+'" '+(view===v?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="home-task-select">Estado<select data-ht-state-filter aria-label="Filtro de estado" data-draft-ignore>'+[['all','Todas'],['pending','Pendientes'],['done','Hechas']].map(([s,label])=>'<option value="'+s+'" '+(stateFilter===s?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div><p class="small muted" role="status" '+(!busy&&!error?'hidden':'')+'>'+esc(busy?'Consultando calendario…':error)+'</p>'+(view==='list'?'<div class="icp-list-wrap">'+listHtml+'</div>':'<div class="home-task-days '+(view==='day'?'is-day':'')+'">'+(view!=='day'?['L','M','X','J','V','S','D'].map(s=>'<small aria-hidden="true">'+s+'</small>').join(''):'')+cellsHtml+'</div>')+'<div class="home-task-agenda"><strong>'+anchor+' · '+finished+'/'+items.length+' completadas</strong>'+(items.length?'<ul>'+items.map(r=>'<li><span>'+esc((r.starts_time?r.starts_time+' · ':'')+r.title)+'</span><small>'+esc(TASK_STATES[r.state]||'Sin estado')+'</small></li>').join('')+'</ul>':'<p class="small muted">'+(data?'No hay tareas para este día.':'Pendiente de consulta.')+'</p>')+'</div><div class="home-task-toolbar">'+(onCreate&&canCreate()?'<button type="button" class="btn primary" data-ht-action="create">Crear tarea</button>':'')+'<button type="button" data-ht-action="refresh" '+(busy?'disabled':'')+'>Actualizar</button><button type="button" data-ht-action="open">Abrir Tareas</button></div><div class="icp-tooltip" role="tooltip" data-icp-tooltip hidden></div></section>';
 }

 async function refresh(force=false){
  if(!host?.isConnected||!can())return;
  const range=calendarRange(anchor,view),nextKey=owner+'|'+range.from+'|'+range.to;
  if(!force&&data&&key===nextKey){render();return;}
  const el=host,n=++generation,who=owner;key=nextKey;data=null;busy=true;error='';render();
  try{
   const assignedEmail=personalEmail?.();
   if(personalEmail&&!assignedEmail)throw Error('No se pudo identificar tu usuario para cargar el calendario.');
   const result=await fetchTasks(rpc,{...range,home:true,assignedEmail});
   if(!current(el,n,who))return;
   const seen=new Set();for(const row of result.rows){const id=String(row.task_id||'')+'|'+row.scheduled_on;if(!row.task_id||row.scheduled_on<range.from||row.scheduled_on>range.to||seen.has(id))throw Error('Respuesta de tareas ajena o duplicada.');taskDate(row.scheduled_on);seen.add(id);}
   data={rows:result.rows,people:result.people||[],can_select_users:!personalEmail&&result.can_select_users===true,checked:new Date().toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'})};
  }catch(e){if(current(el,n,who))error=e.message||'No se pudo consultar el calendario.';}
  finally{if(current(el,n,who)){busy=false;render();}}
 }

 const visible=()=>{if(document.visibilityState==='visible'&&host&&followToday&&anchor!==taskToday()){anchor=taskToday();void refresh(true);}};
 function mount(el){
  dispose();host=el;if(owner!==actor()){owner=actor();anchor=taskToday();view='month';data=null;key='';selectedUser='';followToday=true;}
  if(followToday)anchor=taskToday();document.addEventListener('visibilitychange',visible);
  host.onclick=e=>{
   const b=e.target.closest('[data-ht-action]');if(!b||b.disabled||!can())return;e.stopPropagation();
   const action=b.dataset.htAction;
   if(action==='sky'){const info=skySeasonInfo(anchor),city=skyLocality();modal('El cielo de hoy · '+city,`<div class="home-sky-modal" data-season="${info.season}"><p><strong>Localidad configurada:</strong> ${esc(city)} (sin GPS).</p><p><strong>Estación:</strong> ${esc(info.label)} · <strong>Previsión de ejemplo:</strong> ${esc(info.condition)} (${esc(info.temp)}).</p><p class="note warn">Estado de la fuente meteorológica: <strong>No disponible</strong>. Se muestran datos de ejemplo hasta conectar una fuente oficial sin coste ni credenciales pendientes.</p></div>`,{small:true});return;}
   if(action==='create'){if(onCreate&&canCreate())onCreate(anchor,()=>refresh(true));return;}
   if(action==='open'){onOpen(anchor);return;}
   if(action==='refresh'){void refresh(true);return;}
   if(action==='view'){if(!['day','week','month','list'].includes(b.dataset.view))return;view=b.dataset.view;void refresh();return;}
   if(action==='state-filter'){if(!['all','pending','done'].includes(b.dataset.state))return;stateFilter=b.dataset.state;render();return;}
   if(action==='today'){followToday=true;anchor=taskToday();void refresh();return;}
   if(action==='previous'||action==='next'){followToday=false;anchor=calendarShift(anchor,view,action==='previous'?-1:1);void refresh();return;}
   if(action==='date'){
    followToday=false;anchor=taskDate(b.dataset.date);
    void refresh().then(()=>{
     if(!host?.isConnected)return;
     const dayTasks=visibleRows().filter(r=>r.scheduled_on===anchor&&r.state!=='cancelled');
     sheet.open(anchor,dayTasks);enhanceSheet(anchor,dayTasks);
    });
   }
  };
  host.onmouseover=e=>showTip(e.target);
  host.onfocusin=e=>showTip(e.target);
  host.onmouseleave=()=>{const box=host?.querySelector('[data-icp-tooltip]');if(box)box.hidden=true;};
  host.onfocusout=e=>{if(!host?.contains(e.relatedTarget)){const box=host?.querySelector('[data-icp-tooltip]');if(box)box.hidden=true;}};
  host.onchange=e=>{if(e.target.matches('[data-ht-user]')&&data?.can_select_users){selectedUser=e.target.value;render();return;}if(e.target.matches('[data-ht-view]')){if(['day','week','month','list'].includes(e.target.value)){view=e.target.value;void refresh();}return;}if(e.target.matches('[data-ht-state-filter]')){if(['all','pending','done'].includes(e.target.value)){stateFilter=e.target.value;render();}return;}if(e.target.matches('[data-ht-date]')){try{followToday=false;anchor=taskDate(e.target.value);void refresh();}catch{error='Fecha no válida.';render();}}};
  render();void refresh();
 }
 function dispose(){document.removeEventListener('visibilitychange',visible);generation++;sheet.close();if(host){host.onclick=null;host.onchange=null;host.onmouseover=null;host.onfocusin=null;host.onmouseleave=null;host.onfocusout=null;}host=null;busy=false;}
 return {mount,dispose,reset(){dispose();data=null;key='';owner=null;}};
}
