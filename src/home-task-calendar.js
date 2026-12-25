import {esc} from './utils.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
import {modal} from './components.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
import {state} from './state.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
import {taskToday,taskDate,taskRange,fetchTasks,addTaskDays,TASK_STATES,GEMINI_TASK_ASSIGNEE} from './tasks-core.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';
import {createDaySheetPanel} from './day-sheet-panel.js?v=c8c5146465c40b3909d610486ded98fe81fc4012';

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

const WORLD_DAYS={
 '01-27':{kind:'conmemoracion',badge:'Día internacional',title:'Día Internacional en Memoria de las Víctimas del Holocausto',source:'ONU'},
 '02-04':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial contra el Cáncer',source:'OMS / UICC'},
 '02-14':{kind:'tradicion',badge:'Tradición',title:'San Valentín',source:'Tradición'},
 '03-08':{kind:'conmemoracion',badge:'Día internacional',title:'Día Internacional de la Mujer',source:'ONU'},
 '03-21':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial del Síndrome de Down y de la Poesía',source:'ONU / UNESCO'},
 '04-07':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial de la Salud',source:'OMS'},
 '04-22':{kind:'conmemoracion',badge:'Día internacional',title:'Día Internacional de la Madre Tierra',source:'ONU'},
 '04-23':{kind:'conmemoracion',badge:'Día mundial',title:'Día Internacional del Libro (Sant Jordi)',source:'UNESCO'},
 '05-01':{kind:'festivo',badge:'Festivo · BOE',title:'Día Internacional de los Trabajadores',source:'BOE'},
 '05-15':{kind:'tradicion',badge:'Local · Madrid',title:'San Isidro Labrador',source:'Ayto. Madrid'},
 '05-17':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial de las Telecomunicaciones y de Internet',source:'UIT'},
 '05-31':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial sin Tabaco',source:'OMS'},
 '06-05':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial del Medio Ambiente',source:'ONU'},
 '06-21':{kind:'conmemoracion',badge:'Día europeo',title:'Día de la Música',source:'Cultura'},
 '09-08':{kind:'conmemoracion',badge:'Día internacional',title:'Día Internacional de la Alfabetización',source:'UNESCO'},
 '09-27':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial del Turismo',source:'OMT'},
 '10-12':{kind:'festivo',badge:'Festivo · BOE',title:'Fiesta Nacional de España',source:'BOE'},
 '10-16':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial de la Alimentación',source:'FAO'},
 '10-19':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial contra el Cáncer de Mama',source:'OMS'},
 '11-01':{kind:'festivo',badge:'Festivo · BOE',title:'Todos los Santos',source:'BOE'},
 '11-14':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial de la Diabetes',source:'OMS / FID'},
 '11-25':{kind:'conmemoracion',badge:'Día internacional',title:'Día Internacional contra la Violencia de Género',source:'ONU'},
 '12-01':{kind:'conmemoracion',badge:'Día mundial',title:'Día Mundial del Sida',source:'OMS'},
 '12-10':{kind:'conmemoracion',badge:'Día internacional',title:'Día de los Derechos Humanos',source:'ONU'}
};

function daySpecialEvents(date){
 const list=[];
 if(SPECIAL_EVENTS[date])list.push(SPECIAL_EVENTS[date]);
 const w=WORLD_DAYS[String(date||'').slice(5)];
 if(w&&!list.some(x=>x.title.toLowerCase()===w.title.toLowerCase()))list.push(w);
 return list;
}

export const SKY_PRESETS=[
 {name:'Madrid',ine:'28079',latitude:40.4168,longitude:-3.7038},
 {name:'Alcalá de Henares',ine:'28005',latitude:40.4820,longitude:-3.3600},
 {name:'Azuqueca de Henares',ine:'19046',latitude:40.5647,longitude:-3.2661},
 {name:'Guadalajara',ine:'19130',latitude:40.6332,longitude:-3.1669},
 {name:'Barcelona',ine:'08019',latitude:41.3874,longitude:2.1686},
 {name:'Valencia',ine:'46250',latitude:39.4699,longitude:-0.3763},
 {name:'Sevilla',ine:'41091',latitude:37.3891,longitude:-5.9845}
];
function finiteNumber(v){
 if(v===null||v===undefined||v===''||typeof v==='boolean')return null;
 const n=Number(v);
 return Number.isFinite(n)?n:null;
}
function normalizeSkyLocation(loc){
 const name=String(loc?.name||'Madrid').trim()||'Madrid';
 const lat=finiteNumber(loc?.latitude),lon=finiteNumber(loc?.longitude);
 return {
  name,
  ine:loc?.ine?String(loc.ine):'',
  latitude:lat,
  longitude:lon
 };
}
export function createAemetSkyProvider({invoke}={}){
 if(typeof invoke!=='function')return null;
 return {
  async searchPlaces(query,signal){
   const response=await invoke({query:query.trim()},{signal});
   if(!Array.isArray(response?.places))throw Error('Directorio municipal no disponible.');
   return response.places;
  },
  async fetchWeather(loc,signal){
   const ine=String(loc?.ine||'').trim();
   if(!/^\d{5}$/.test(ine))throw Error('Municipio sin código INE para consultar AEMET.');
   return invoke({ine,kind:'prediction'},{signal});
  }
 };
}
function aemetWeatherIcon(condition,code=''){
 const text=String(condition||'').toLowerCase(),c=String(code||'').replace(/n$/i,'');
 if(text.includes('tormenta')||/^(?:5|6)/.test(c))return '⛈️';
 if(text.includes('nieve')||/^(?:3|7)/.test(c))return '❄️';
 if(text.includes('lluv')||text.includes('lloviz')||text.includes('chubasc')||/^(?:2|4)/.test(c))return '🌧️';
 if(text.includes('niebla')||text.includes('bruma')||text.includes('calima')||/^8/.test(c))return '🌫️';
 if(text.includes('cubierto')||text.includes('muy nuboso')||c==='15'||c==='16')return '☁️';
 if(text.includes('nuboso')||text.includes('nubes')||text.includes('intervalo')||/^(?:12|13|14|17)/.test(c))return '⛅';
 if(text.includes('despejado')||c==='11')return '☀️';
 return '🌤️';
}
export function parseSkyReading(raw){
 const temp=finiteNumber(raw?.tempC??raw?.temperature_2m);
 if(temp===null)throw Error('Sin datos meteorológicos');
 const wind=finiteNumber(raw?.windKmh??raw?.wind_speed_10m);
 const code=finiteNumber(raw?.weatherCode??raw?.weather_code);
 const condition=String(raw?.condition||'').trim()||(code!==null?skyWmoLabel(code):'');
 const kind=raw?.kind==='observation'?'observation':'prediction';
 const kindLabel=kind==='observation'?'Observación':'Predicción';
 const validAt=String(raw?.validAt||raw?.time||'').trim();
 const updatedAt=String(raw?.updatedAt||'').trim();
 const timeMatch=String(validAt||updatedAt).match(/(\d{2}:\d{2})/);
 const updatedMatch=updatedAt.match(/(\d{2}:\d{2})/);
 const daysByDate=new Map();
 if(Array.isArray(raw?.days)){
  for(const d of raw.days){
   if(!d?.date)continue;
   const max=finiteNumber(d.tempMax),min=finiteNumber(d.tempMin),cond=String(d.condition||'').trim();
   daysByDate.set(d.date,{date:d.date,tempMax:max,tempMin:min,condition:cond,icon:aemetWeatherIcon(cond,d.code)});
  }
 }
 return {
  temp:temp.toLocaleString('es-ES',{maximumFractionDigits:1})+' °C',
  condition,
  wind:wind!==null?Math.round(wind)+' km/h':'—',
  time:timeMatch?timeMatch[1]:'',
  validAt,
  updatedAt,
  updatedTime:updatedMatch?updatedMatch[1]:'',
  kind,
  kindLabel,
  source:String(raw?.source||'AEMET').trim()||'AEMET',
  attribution:String(raw?.attribution||'Datos obtenidos de la Agencia Estatal de Meteorología (AEMET)').trim(),
  daysByDate
 };
}
function skyWmoLabel(code){
 const c=finiteNumber(code);
 if(c===null)return 'Variable';
 if(c===0)return 'Despejado';
 if(c===1)return 'Mayormente despejado';
 if(c===2)return 'Nubes y claros';
 if(c===3)return 'Nublado';
 if(c===45||c===48)return 'Niebla';
 if(c>=51&&c<=57)return 'Llovizna';
 if((c>=61&&c<=67)||(c>=80&&c<=82))return 'Lluvia';
 if((c>=71&&c<=77)||c===85||c===86)return 'Nieve';
 if(c>=95)return 'Tormenta';
 return 'Variable';
}
function skySeasonInfo(dateStr){
 const month=Number(String(dateStr||taskToday()).slice(5,7))||12;
 if(month===12||month<=2)return {season:'winter',label:'Invierno'};
 if(month>=3&&month<=5)return {season:'spring',label:'Primavera'};
 if(month>=6&&month<=8)return {season:'summer',label:'Verano'};
 return {season:'autumn',label:'Otoño'};
}
export function createSkyController({provider=null,getOwner=()=>null,onUpdate=()=>{}}={}){
 const stateSky={loc:SKY_PRESETS[0],locKey:'',fetchedAt:0,lastAttemptAt:0,loading:false,error:'',data:null,seq:0,owner:null};
 const keyOf=loc=>loc.ine||[loc.latitude,loc.longitude,loc.name].join('|');
 const storageKey=who=>'totus-home-sky-v1:'+(who||'anon');
 function hydrate(who){
  if(typeof localStorage==='undefined')return;
  try{
   const saved=JSON.parse(localStorage.getItem(storageKey(who))||'null');
   if(saved?.loc)stateSky.loc=normalizeSkyLocation(saved.loc);
   if(Array.isArray(saved?.raw?.days)&&typeof saved.fetchedAt==='number'&&(Date.now()-saved.fetchedAt)<7200000){
    stateSky.data=parseSkyReading(saved.raw);
    stateSky.fetchedAt=saved.fetchedAt;
    stateSky.locKey=keyOf(stateSky.loc);
   }
  }catch{}
 }
 function persist(who,raw){
  if(typeof localStorage==='undefined')return;
  try{
   localStorage.setItem(storageKey(who),JSON.stringify({loc:stateSky.loc,raw:raw||null,fetchedAt:stateSky.fetchedAt||0}));
  }catch{}
 }
 function reset(nextOwner=null){
  stateSky.seq++;stateSky.loc=SKY_PRESETS[0];stateSky.locKey='';stateSky.fetchedAt=0;stateSky.lastAttemptAt=0;
  stateSky.loading=false;stateSky.error='';stateSky.data=null;stateSky.owner=nextOwner;
  hydrate(nextOwner);
 }
 function setLocation(loc){
  const clean=normalizeSkyLocation(loc);
  stateSky.seq++;stateSky.loc=clean;stateSky.locKey='';stateSky.fetchedAt=0;stateSky.lastAttemptAt=0;
  stateSky.loading=false;stateSky.data=null;stateSky.error='';
  persist(getOwner(),null);
  return clean;
 }
 async function ensure(force=false){
  const loc=stateSky.loc,key=keyOf(loc),who=getOwner();
  if(!provider?.fetchWeather){
   stateSky.locKey=key;stateSky.loading=false;stateSky.data=null;
   stateSky.error='Fuente meteorológica AEMET no disponible en esta vista';
   onUpdate();
   return null;
  }
  if(!force&&stateSky.locKey===key&&stateSky.owner===who&&stateSky.data&&(Date.now()-stateSky.fetchedAt)<1200000)return stateSky.data;
  if(!force&&stateSky.locKey===key&&stateSky.owner===who&&!stateSky.data&&(Date.now()-stateSky.lastAttemptAt)<30000)return null;
  if(stateSky.loading&&stateSky.locKey===key&&stateSky.owner===who)return stateSky.data;
  const seq=++stateSky.seq;
  stateSky.locKey=key;stateSky.owner=who;stateSky.loading=true;stateSky.lastAttemptAt=Date.now();stateSky.error='';
  onUpdate();
  try{
   const raw=await provider.fetchWeather(loc,AbortSignal.timeout(14000));
   if(seq!==stateSky.seq||stateSky.locKey!==key||getOwner()!==who)return null;
   stateSky.data=parseSkyReading(raw);
   stateSky.fetchedAt=Date.now();stateSky.error='';
   persist(who,raw);
  }catch(e){
   if(seq!==stateSky.seq||stateSky.locKey!==key||getOwner()!==who)return null;
   if(!stateSky.data||(Date.now()-stateSky.fetchedAt)>=7200000)stateSky.data=null;
   stateSky.error=e?.message||'Sin conexión meteorológica';
  }finally{
   if(seq===stateSky.seq&&stateSky.locKey===key&&getOwner()===who){
    stateSky.loading=false;
    onUpdate();
   }
  }
  return stateSky.data;
 }
 return {state:stateSky,keyOf,setLocation,ensure,reset};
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

export function createHomeTaskCalendar({rpc,actor,can,onOpen=()=>{},onCreate=null,canCreate=()=>false,personalEmail=null,skyProvider=null}){
 let host=null,owner=null,generation=0,view='month',anchor=taskToday(),data=null,key='',error='',busy=false,selectedUser='',stateFilter='all',followToday=true,skySearchSeq=0,skyTimer=null;
 const sky=createSkyController({provider:skyProvider,getOwner:()=>owner,onUpdate:()=>{if(host?.isConnected)render();}});
 function skyStripHtml(currentAnchor){
  const info=skySeasonInfo(currentAnchor),loc=sky.state.loc,locKey=sky.keyOf(loc);
  const staleData=!!sky.state.data&&Date.now()-sky.state.fetchedAt>=1200000;
  const shouldRetry=!sky.state.data&&Date.now()-sky.state.lastAttemptAt>=30000;
  if(skyProvider?.fetchWeather&&(sky.state.locKey!==locKey||staleData||shouldRetry)&&!sky.state.loading)setTimeout(()=>void sky.ensure(false),0);
  const w=sky.state.locKey===locKey?sky.state.data:null;
  const summary=w?[info.label,w.temp,w.condition,`${w.kindLabel}${w.time?' ('+w.time+')':''}`,w.source].filter(Boolean).join(' · '):sky.state.loading?`${info.label} · Consultando el tiempo en ${loc.name}…`:`${info.label} · No disponible`;
  const badgeCls=w?'ok':'warn',badgeTxt=w?`${w.kindLabel} · Cambiar lugar`:sky.state.loading?'Actualizando…':'No disponible';
  return `<button type="button" class="home-sky-strip" data-ht-action="sky" data-season="${info.season}" aria-label="El cielo de hoy en ${esc(loc.name)}. Pulsar para ver el tiempo o cambiar de lugar">
   <span class="home-sky-visual" aria-hidden="true">
    <svg viewBox="0 0 44 24" class="home-sky-svg">
     <circle cx="13" cy="10" r="5" class="sky-sun"/>
     <path d="M16 17h14a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 19.7 7.8 4.2 4.2 0 0 0 16 17Z" class="sky-cloud"/>
    </svg>
   </span>
   <span class="home-sky-text"><strong>El cielo de hoy · ${esc(loc.name)}</strong><small>${esc(summary)}</small></span>
   <span class="badge ${badgeCls} home-sky-status">${esc(badgeTxt)}</span>
  </button>`;
 }
 const current=(el,n,who)=>host===el&&el.isConnected&&generation===n&&actor()===who;
 const storesList=()=>state?.data?.stores||[];
 const sheet=createDaySheetPanel({
  getStore:id=>storesList().find(s=>s.id===id)||{id:'general',name:'General'},
  onToggleDone:()=>{onOpen(anchor);},
  onMoveTask:()=>{onOpen(anchor);},
  onNavigateDay:dir=>{
   const base=sheet.getCurrentDate()||anchor;
   const next=dir==='today'?taskToday():addTaskDays(base,Number(dir)||0);
   followToday=next===taskToday();
   anchor=taskDate(next);
   void refresh().then(()=>{
    if(!host?.isConnected)return;
    const dayTasks=visibleRows().filter(r=>r.scheduled_on===anchor&&r.state!=='cancelled');
    sheet.update(anchor,dayTasks);enhanceSheet(anchor,dayTasks);
   });
  }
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
  const body=win.querySelector('.ds-sheet-body');
  if(body&&!body.querySelector('.icp-day-info-grid')){
   const season=skySeasonInfo(date),loc=sky.state.loc,w=sky.state.locKey===sky.keyOf(loc)?sky.state.data:null;
   const dw=w?.daysByDate?.get(date)||null;
   const activeTasks=(dayTasks||[]).filter(t=>t.state!=='cancelled');
   const doneN=activeTasks.filter(t=>t.state==='done').length;
   const workingN=activeTasks.filter(t=>t.state==='working').length;
   const pendingN=Math.max(0,activeTasks.length-doneN-workingN);
   const weatherBody=dw
    ?`<div class="icp-day-info-main"><strong>${esc(dw.icon||'🌤️')} ${esc(dw.condition||'Previsión disponible')}</strong><small>${esc(loc.name)} · Mín ${dw.tmin??'—'}° / Máx ${dw.tmax??'—'}°${dw.rain!=null?` · Lluvia ${dw.rain}%`:''} · ${esc(season.label)}</small></div>`
    :`<div class="icp-day-info-main"><strong>${esc(season.label)} · ${esc(loc.name)}</strong><small>Previsión AEMET disponible para los próximos 7 días</small></div>`;
   const infoGrid=document.createElement('section');
   infoGrid.className='icp-day-info-grid';
   infoGrid.innerHTML=`
    <div class="icp-day-info-card">
     <span class="icp-day-info-label">Tiempo y estación</span>
     ${weatherBody}
    </div>
    <div class="icp-day-info-card">
     <span class="icp-day-info-label">Resumen de tareas</span>
     <div class="icp-day-summary-pills">
      <span class="icp-sum-pill"><b>${activeTasks.length}</b> Total</span>
      <span class="icp-sum-pill is-pending"><b>${pendingN}</b> Pendientes</span>
      <span class="icp-sum-pill is-working"><b>${workingN}</b> En curso</span>
      <span class="icp-sum-pill is-done"><b>${doneN}</b> Hechas</span>
     </div>
    </div>`;
   body.prepend(infoGrid);
   const events=daySpecialEvents(date);
   if(events.length){
    const evWrap=document.createElement('div');
    evWrap.className='icp-sheet-events-list';
    evWrap.innerHTML=events.map(ev=>{
     const visual=ev.art?`<img class="icp-sheet-event-art" src="${esc(ev.art)}" alt="">`:'';
     return `<div class="icp-sheet-event-banner kind-${esc(ev.kind||'conmemoracion')}">${visual}<span><strong>${esc(ev.title)}</strong> <small class="muted">(${esc(ev.source)})</small></span><span class="icp-sheet-event-tag">${esc(ev.badge)}</span></div>`;
    }).join('');
    infoGrid.after(evWrap);
   }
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
  const loc=sky.state.loc,locKey=sky.keyOf(loc),activeWeather=sky.state.locKey===locKey?sky.state.data:null;
  const cellsHtml=Array.from({length:count},(_,i)=>{
   const date=addTaskDays(range.from,i),dayTasks=rows.filter(r=>r.scheduled_on===date&&r.state!=='cancelled'),n=dayTasks.length,done=dayTasks.filter(r=>r.state==='done').length,ev=SPECIAL_EVENTS[date];
   const dw=activeWeather?.daysByDate?.get(date);
   const weatherBadge=dw?`<span class="icp-day-weather" data-icp-tip="${esc([loc.name,dw.condition,dw.tempMin!==null||dw.tempMax!==null?`${dw.tempMin??'—'}° / ${dw.tempMax??'—'}°`:''].filter(Boolean).join(' · '))}">${dw.icon}${dw.tempMax!==null?' '+Math.round(dw.tempMax)+'°':''}</span>`:'';
   const byPerson=new Map();for(const t of dayTasks){const em=personEmailOf(t)||'_';if(!byPerson.has(em))byPerson.set(em,[]);byPerson.get(em).push(t);}
   const avatars=[...byPerson.entries()].slice(0,3).map(([em,list])=>{
    const p=personObj(people,em==='_'?'':em),tip=p.name+' · '+list.length+' '+(list.length===1?'tarea':'tareas')+'\n'+list.slice(0,3).map(t=>'• '+(t.starts_time?t.starts_time+' · ':'')+t.title+' ('+(TASK_STATES[t.state]||'Pendiente')+')').join('\n');
    return '<span class="icp-avatar tone-'+toneOf(p.email)+'" tabindex="0" data-icp-tip="'+esc(tip)+'" aria-label="'+esc(p.name)+'">'+esc(initialsOf(p.name,p.email))+'</span>';
   }).join('')+(byPerson.size>3?'<span class="icp-avatar-more">+'+(byPerson.size-3)+'</span>':'');
   const maxTitles=view==='month'?2:4;
   const daySummary=[date.split('-').reverse().join('/'),dw?[dw.icon,dw.condition,dw.tempMax!==null?dw.tempMax+'°':''].filter(Boolean).join(' '):'',ev?ev.badge+': '+ev.title:'',n?n+' '+(n===1?'tarea':'tareas')+' ('+done+' completadas)':'Sin tareas programadas'].filter(Boolean).join(' · ');
   return '<button type="button" class="icp-day-cell '+(n?'has-tasks':'is-empty')+(ev?.kind==='festivo'?' is-holiday':'')+'" data-ht-action="date" data-date="'+date+'" data-icp-tip="'+esc(daySummary)+'" aria-pressed="'+(date===anchor)+'" '+(date===today?'aria-current="date"':'')+' aria-label="'+date+' · '+n+' tareas"><span class="icp-cell-head"><span class="icp-cell-num">'+Number(date.slice(-2))+'</span><span class="icp-cell-badges">'+weatherBadge+(ev?'<span class="icp-event-icon kind-'+ev.kind+(ev.art?' has-art':'')+'" data-icp-tip="'+esc(ev.badge+': '+ev.title+' ('+ev.source+')')+'">'+(ev.art?'<img class="icp-event-art" src="'+esc(ev.art)+'" alt="">':'')+'</span>':'')+(n?'<span class="icp-cell-count'+(done===n?' all-done':'')+'">'+done+'/'+n+'</span>':'')+'</span></span>'+(ev?'<span class="icp-event-label kind-'+ev.kind+'">'+esc(ev.title)+'</span>':'')+(n?'<span class="icp-avatars-row">'+avatars+'</span><span class="icp-cell-titles home-task-cell-titles">'+dayTasks.slice(0,maxTitles).map(t=>'<span class="icp-task-chip is-'+esc(t.state||'pending')+'"><i></i><span>'+esc((t.starts_time?t.starts_time+' ':'')+t.title)+'</span></span>').join('')+(n>maxTitles?'<span class="icp-more-chip">+'+(n-maxTitles)+' más</span>':'')+'</span>':'<span class="icp-empty-label">Libre</span>')+'</button>';
  }).join('');

  const listHtml=Array.from({length:count},(_,i)=>{
   const date=addTaskDays(range.from,i),dayTasks=rows.filter(r=>r.scheduled_on===date&&r.state!=='cancelled'),ev=SPECIAL_EVENTS[date];
   if(!dayTasks.length&&!ev)return '';
   const done=dayTasks.filter(r=>r.state==='done').length;
   return '<button type="button" class="icp-list-day" data-ht-action="date" data-date="'+date+'" aria-pressed="'+(date===anchor)+'"><span class="icp-list-day-main"><span class="icp-list-day-head"><span>'+esc(date.split('-').reverse().join('/'))+'</span>'+(ev?'<span class="icp-event-label kind-'+ev.kind+'">'+esc(ev.title)+'</span>':'')+'</span>'+dayTasks.map(t=>'<span class="icp-task-chip is-'+esc(t.state||'pending')+'"><i></i><span>'+esc((t.starts_time?t.starts_time+' · ':'')+t.title)+'</span></span>').join('')+'</span>'+(dayTasks.length?'<span class="icp-cell-count'+(done===dayTasks.length?' all-done':'')+'">'+done+'/'+dayTasks.length+'</span>':'')+'</button>';
  }).filter(Boolean).join('')||'<p class="small muted">Sin tareas ni fechas señaladas en esta semana.</p>';

  host.innerHTML='<section class="icp-calendar home-task-calendar" aria-label="Calendario de tareas">'+skyStripHtml(anchor)+'<div class="home-task-controls">'+(data?.can_select_users?'<label class="home-task-user">Usuario<select data-ht-user data-draft-ignore><option value="">Todo el equipo</option>'+people.map(p=>'<option value="'+esc(p.email)+'" '+(selectedUser===p.email?'selected':'')+'>'+esc(p.name||p.email)+'</option>').join('')+'</select></label>':'')+'<div class="icp-period-pill" role="group" aria-label="Navegación del calendario"><button type="button" data-ht-action="previous" aria-label="Periodo anterior">‹</button><span class="icp-period-date-btn" title="Cambiar fecha">'+esc(formatPeriodLabel(anchor,view,range))+'<input class="icp-period-date-input" type="date" data-ht-date value="'+anchor+'" aria-label="Fecha" data-draft-ignore></span><button type="button" data-ht-action="next" aria-label="Periodo siguiente">›</button></div><button type="button" data-ht-action="today">Hoy</button><label class="home-task-select" aria-label="Vista del calendario"><select data-ht-view aria-label="Vista del calendario" data-draft-ignore>'+[['day','Día'],['week','Semana'],['month','Mes'],['list','Lista']].map(([v,label])=>'<option value="'+v+'" '+(view===v?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="home-task-select" aria-label="Filtro de estado"><select data-ht-state-filter aria-label="Filtro de estado" data-draft-ignore>'+[['all','Todas'],['pending','Pendientes'],['done','Hechas']].map(([s,label])=>'<option value="'+s+'" '+(stateFilter===s?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div><p class="small muted" role="status" '+(!busy&&!error?'hidden':'')+'>'+esc(busy?'Consultando calendario…':error)+'</p>'+(view==='list'?'<div class="icp-list-wrap">'+listHtml+'</div>':'<div class="home-task-days '+(view==='day'?'is-day':'')+'">'+(view!=='day'?['L','M','X','J','V','S','D'].map(s=>'<small aria-hidden="true">'+s+'</small>').join(''):'')+cellsHtml+'</div>')+'<div class="home-task-agenda"><strong>'+anchor+' · '+finished+'/'+items.length+' completadas</strong>'+(items.length?'<ul>'+items.map(r=>'<li><span>'+esc((r.starts_time?r.starts_time+' · ':'')+r.title)+'</span><small>'+esc(TASK_STATES[r.state]||'Sin estado')+'</small></li>').join('')+'</ul>':'<p class="small muted">'+(data?'No hay tareas para este día.':'Pendiente de consulta.')+'</p>')+'</div><div class="home-task-toolbar">'+(onCreate&&canCreate()?'<button type="button" class="btn primary" data-ht-action="create">Crear tarea</button>':'')+'<button type="button" data-ht-action="refresh" '+(busy?'disabled':'')+'>Actualizar</button><button type="button" data-ht-action="open">Abrir Tareas</button></div><div class="icp-tooltip" role="tooltip" data-icp-tooltip hidden></div></section>';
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

 const visible=()=>{if(document.visibilityState==='visible'&&host&&skyProvider)void sky.ensure(false);if(document.visibilityState==='visible'&&host&&followToday&&anchor!==taskToday()){anchor=taskToday();void refresh(true);}};
 function mount(el){
  dispose();host=el;if(owner!==actor()){owner=actor();sky.reset(owner);anchor=taskToday();view='month';data=null;key='';selectedUser='';followToday=true;}
  if(followToday)anchor=taskToday();document.addEventListener('visibilitychange',visible);
  if(skyProvider?.fetchWeather)skyTimer=setInterval(()=>{if(document.visibilityState==='visible'&&host?.isConnected)void sky.ensure(false);},1200000);
  host.onclick=e=>{
   const b=e.target.closest('[data-ht-action]');if(!b||b.disabled||!can())return;e.stopPropagation();
   const action=b.dataset.htAction;
if(action==='sky'){
    const openSkyModal=()=>{
     const info=skySeasonInfo(anchor),loc=sky.state.loc,w=sky.state.data;
     const body=`<div class="home-sky-modal" data-season="${info.season}">
      <p><strong>Lugar en esta vista:</strong> ${esc(loc.name)} <span class="small muted">(INE ${esc(loc.ine)})</span></p>
      <p>${w?`<strong>${esc(w.kindLabel)} (${esc(w.source)}):</strong> ${[esc(w.temp),w.condition?esc(w.condition):'','Viento '+esc(w.wind),w.time?'Validez '+esc(w.time):'',w.updatedTime?'Emitido '+esc(w.updatedTime):''].filter(Boolean).join(' · ')}`:sky.state.loading?'Consultando fuente meteorológica…':'No disponible ('+esc(sky.state.error||'sin conexión')+').'}</p>
      <p class="small muted">${esc(w?w.attribution:'Fuente prevista: Agencia Estatal de Meteorología (AEMET)')}</p>
      <div class="home-sky-presets">${SKY_PRESETS.map((p,i)=>`<button type="button" class="btn secondary" data-sky-preset="${i}">${esc(p.name)}</button>`).join('')}</div>
      <form class="home-sky-search" data-sky-form><input type="search" data-sky-query aria-label="Buscar municipio de España" placeholder="Municipio o código INE" required minlength="2" maxlength="80"><button type="submit" class="btn primary">Buscar</button></form>
      <div class="home-sky-results" role="status" data-sky-results></div>
     </div>`;
     const box=modal('El cielo de hoy · '+loc.name,body,{small:true});
     const modalEl=box||document.querySelector('#modalHost .modal');
     if(!modalEl)return;
     modalEl.querySelectorAll('[data-sky-preset]').forEach(btn=>{
      btn.onclick=async()=>{const p=SKY_PRESETS[Number(btn.dataset.skyPreset)];if(!p)return;sky.setLocation(p);await sky.ensure(true);if(modalEl.isConnected)openSkyModal();render();};
     });
     const form=modalEl.querySelector('[data-sky-form]');
     if(form){
      form.oninput=()=>{skySearchSeq++;modalEl.querySelector('[data-sky-results]').replaceChildren();};
      form.onsubmit=async ev=>{
       ev.preventDefault();
       const q=form.querySelector('[data-sky-query]')?.value?.trim();
       const out=modalEl.querySelector('[data-sky-results]');
       if(!q||!out)return;
       if(!skyProvider?.searchPlaces){out.innerHTML='<p class="small muted">No disponible: falta conector autorizado de municipios en servidor.</p>';return;}
       const sSeq=++skySearchSeq;
       out.innerHTML='<p class="small muted">Buscando «'+esc(q)+'»…</p>';
       try{
        const places=await skyProvider.searchPlaces(q,AbortSignal.timeout(14000));
        if(sSeq!==skySearchSeq||!modalEl.isConnected||!host?.isConnected)return;
        if(!Array.isArray(places)||!places.length){out.innerHTML='<p class="small muted">No se encontraron lugares con ese nombre.</p>';return;}
        out.innerHTML=places.map((pl,idx)=>`<button type="button" class="btn secondary" data-sky-pick="${idx}">${esc(pl.name)}${pl.admin1?' · '+esc(pl.admin1):''}</button>`).join('');
        out.querySelectorAll('[data-sky-pick]').forEach(pb=>{
         pb.onclick=async()=>{const pl=places[Number(pb.dataset.skyPick)];if(!pl||sSeq!==skySearchSeq)return;skySearchSeq++;sky.setLocation(pl);await sky.ensure(true);if(modalEl.isConnected)openSkyModal();render();};
        });
       }catch{if(sSeq===skySearchSeq&&modalEl.isConnected)out.innerHTML='<p class="small muted">No se pudo consultar el directorio de AEMET. Vuelve a intentarlo.</p>';}
      };
     }
    };
    void sky.ensure(false);
    openSkyModal();
    return;
   }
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
 function dispose(){clearInterval(skyTimer);skyTimer=null;skySearchSeq++;sky.state.seq++;sky.state.loading=false;document.removeEventListener('visibilitychange',visible);generation++;sheet.close();if(host){host.onclick=null;host.onchange=null;host.onmouseover=null;host.onfocusin=null;host.onmouseleave=null;host.onfocusout=null;}host=null;busy=false;}
 return {mount,dispose,reset(){dispose();skySearchSeq++;sky.reset(null);data=null;key='';owner=null;}};
}
