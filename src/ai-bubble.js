import {esc} from './utils.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';
import {normalizeAiZoneConfig} from './ai-zone-config.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';
import {extractMascotSettings,formatFailureReport,improvementPrefix,normalizeMovementSchedules,renderAiNotebookPanel,renderMascotSchedulesMarkup,renderMascotSettingsPanel} from './ai-notebook-ui.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';
import {PIPER_VOICES, speakPiper, playPiperAudio} from './piper-tts.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';
import {formatProductImportPrice} from './product-url-import.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';

const POS_KEY='totus-ai-bubble-pos';
const SIZE_KEY='totus-ai-bubble-size';
const BASE_TABS=[['chat','Chat'],['tasks','Tareas'],['calendar','Calendario'],['notebook','Cuaderno'],['actions','Acciones']];
const PHOTO_MASCOTS=new Set(['cat_real','colega_barba','chica_rock','chico_gafas','cat','rottweiler','ferret','turtle']);
const POSE_MASCOTS=new Set(['cat_real','colega_barba','chica_rock','chico_gafas']);
const SEATED_MASCOTS=new Set();
const DAVINIA_POSES=['idle','laptop','laptop1','laptop2','smoke','bocata','bocata1','bocata2','kitty','kitty1','kitty2','sleep','think','think_mid','idea','walk','walk1','walk2','walk3','walk4','dance','dance1','dance2','dance3','dance4','dance5','dance6','dance7','dance8'];
const KITTY_POSES=['idle','laptop','laptop1','laptop2','sleep','boss','boss1','boss2','boss3','boss4','curl1','curl2','curl3','curl4','groom1','groom2','groom3','groom4','groom5','groom6','dance','dance1','dance2','dance3','dance4','dance5','dance6','dance7','walk','walk1','walk2','walk3'];
const DIEGITO_POSES=['idle','laptop','laptop1','laptop2','smoke','peta','peta1','peta2','peta3','beer','beer1','beer2','bocata','bocata1','bocata2','bocata3','bocata4','kitty','kitty1','kitty2','sleep','think','think_mid','idea','walk','walk1','walk2','walk3','walk4','dance','dance1','dance2','dance3','dance4','dance5','dance6','dance7','dance8','dance9','dance10','dance11','dance12'];
const PET_ANTICS=[
 {id:'think',emote:'Pensando...',pose:'think',fallbackPose:'laptop',ms:4600},
 {id:'laptop',emote:'Trabajando...',pose:'laptop',fallbackPose:'laptop',ms:4600},
 {id:'idea',emote:'¡Yeah, lo tengo!',pose:'idea',fallbackPose:'break',ms:3000},
 {id:'stretch',emote:'¡Estiramiento felino!',pose:'stretch',fallbackPose:'stretch',ms:4200},
 {id:'snack',emote:'Merienda felina',pose:'break',fallbackPose:'break',ms:4800},
 {id:'smoke',emote:'Liando un pitillo...',pose:'smoke',fallbackPose:'break',ms:5200},
 {id:'peta',emote:'De relax...',pose:'peta1',fallbackPose:'break',ms:9600},
 {id:'beer',emote:'¡Salud! 🍺',pose:'beer1',fallbackPose:'break',ms:5200},
 {id:'bocata',emote:'Almuerzo rápido',pose:'bocata1',fallbackPose:'break',ms:6800},
 {id:'kitty',emote:'Acariciando a Kitty ♥',pose:'kitty1',fallbackPose:'break',ms:5400},
 {id:'sleep',emote:'Descansando...',pose:'sleep',fallbackPose:'sleep',ms:6000},
 {id:'dance',emote:'¡Bailoteo hardcore!',pose:'dance',fallbackPose:'walk',ms:7600}
];
const WORK_MODES=[
 {id:'general',label:'✨ Secretaria'},
 {id:'products',label:'📦 Productos'},
 {id:'invoices',label:'🧾 Facturas'},
 {id:'receipts',label:'📋 Cotejos'},
 {id:'cash_queues',label:'💰 Cajas y colas'}
];

const NAVIDAD_DIEGITO_POSES=new Set(['idle','think','think_mid','idea','laptop','laptop1','laptop2','sleep','kitty','kitty1','kitty2','bocata','bocata1','bocata2','bocata3','bocata4','break','walk','walk1','walk2','walk3','walk4','dance','dance1','dance2','dance3','dance4','dance5','dance6','dance7','dance8','dance9','dance10','dance11','dance12','smoke','peta','peta1','peta2','peta3','beer','beer1','beer2']);
function resolveMascotOutfit(pref='auto'){
 if(pref&&pref!=='auto')return pref;
 const d=new Date(),m=d.getMonth()+1,day=d.getDate();
 if(m===12||(m===1&&day<=6))return 'navidad';
 return 'normal';
}

function mascotPoseUrl(style,pose='idle',outfit='normal'){
 if(style==='chica_rock'||style==='chico_gafas'){
  const map={idle:'',laptop:'_laptop1',laptop1:'_laptop1',laptop2:'_laptop2',smoke:'_smoke',peta:'_peta1',peta1:'_peta1',peta2:'_peta2',peta3:'_peta3',beer:'_beer1',beer1:'_beer1',beer2:'_beer2',bocata:'_bocata1',bocata1:'_bocata1',bocata2:'_bocata2',bocata3:'_bocata3',bocata4:'_bocata4',kitty:'_kitty1',kitty1:'_kitty1',kitty2:'_kitty2',sleep:'_sleep',think:'_think',think_mid:'_think_mid',idea:'_idea',walk:'_walk1',walk1:'_walk1',walk2:'_walk2',walk3:'_walk3',walk4:'_walk4',dance:'_dance',dance1:'_dance1',dance2:'_dance2',dance3:'_dance3',dance4:'_dance4',dance5:'_dance5',dance6:'_dance6',dance7:'_dance7',dance8:'_dance8',dance9:'_dance9',dance10:'_dance10',dance11:'_dance11',dance12:'_dance12',break:'_bocata1'};
  const suffix=map[pose]??'';
  if(outfit==='navidad'&&style==='chico_gafas'&&NAVIDAD_DIEGITO_POSES.has(pose)){
   return new URL(`../assets/mascots/navidad/${style}${suffix}.png`,import.meta.url).href;
  }
  return new URL(`../assets/mascots/${style}${suffix}.png`,import.meta.url).href;
 }
 if(style==='cat_real'){
  const map={idle:'',laptop:'_laptop1',laptop1:'_laptop1',laptop2:'_laptop2',sleep:'_sleep',break:'_groom1',boss:'_boss1',boss1:'_boss1',boss2:'_boss2',boss3:'_boss3',boss4:'_boss4',curl1:'_curl1',curl2:'_curl2',curl3:'_curl3',curl4:'_curl4',bocata:'_groom1',smoke:'_boss1',think:'_boss1',idea:'_boss4',play:'_boss4',stretch:'_boss1',dance:'_dance1',dance1:'_dance1',dance2:'_dance2',dance3:'_dance3',dance4:'_dance4',dance5:'_dance5',dance6:'_dance6',dance7:'_dance7',groom1:'_groom1',groom2:'_groom2',groom3:'_groom3',groom4:'_groom4',groom5:'_groom5',groom6:'_groom6',walk:'_walk1',walk1:'_walk1',walk2:'_walk2',walk3:'_walk3',walk4:'_walk2'};
  return new URL(`../assets/mascots/cat_real${map[pose]??''}.png`,import.meta.url).href;
 }
 const suffix=pose==='idle'?'':'_'+pose;
 return new URL(`../assets/mascots/${style}${suffix}.png`,import.meta.url).href;
}

function preloadMascotPoses(style){
 if(!POSE_MASCOTS.has(style))return;
 const list=style==='chico_gafas'?DIEGITO_POSES:style==='chica_rock'?DAVINIA_POSES:style==='cat_real'?KITTY_POSES:['idle','walk','laptop','break'];
 for(const p of list){const i=new Image();i.src=mascotPoseUrl(style,p);}
}

function mascotMarkup(style='cat_real',pose='idle',articulated=true,outfit='normal'){
 if(PHOTO_MASCOTS.has(style)){
  const src=POSE_MASCOTS.has(style)?mascotPoseUrl(style,pose,outfit):new URL(`../assets/mascots/${style}.png`,import.meta.url).href;
  if(!articulated)return `<img src="${esc(src)}" alt="" draggable="false">`;
  if(style==='chico_gafas'||style==='chica_rock'||style==='cat_real'){
   return `<div class="totus-ai-mascot-layer full"><img class="cur" src="${esc(src)}" alt="" draggable="false"><img class="blend" src="${esc(src)}" alt="" draggable="false"></div>`;
  }
  return `<div class="totus-ai-mascot-layer lower"><img class="cur" src="${esc(src)}" alt="" draggable="false"><img class="blend" src="${esc(src)}" alt="" draggable="false"></div><div class="totus-ai-mascot-layer upper"><img class="cur" src="${esc(src)}" alt="" draggable="false"><img class="blend" src="${esc(src)}" alt="" draggable="false"></div>`;
 }
 if(style==='orb'){
  return `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
   <defs><radialGradient id="orbGrad" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#93c5fd"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs>
   <circle cx="40" cy="40" r="25" fill="url(#orbGrad)" stroke="#fff" stroke-width="2.2"/>
   <ellipse cx="40" cy="40" rx="33" ry="12" transform="rotate(-24 40 40)" stroke="rgba(255,255,255,.75)" stroke-width="2"/>
   <circle cx="31.5" cy="38" r="3.4" fill="#fff"/><circle cx="48.5" cy="38" r="3.4" fill="#fff"/>
   <path d="M34 48 Q40 52.5 46 48" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>
  </svg>`;
 }
 if(style==='owl'){
  return `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
   <defs><radialGradient id="owlGrad" cx="40%" cy="30%" r="68%"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="65%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#4c1d95"/></radialGradient></defs>
   <path d="M18 22 L27 28 L53 28 L62 22 L64 46 C64 60 53 68 40 68 C27 68 16 60 16 46 Z" fill="url(#owlGrad)" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>
   <ellipse cx="40" cy="54" rx="12" ry="10" fill="#ede9fe"/>
   <circle cx="30" cy="41" r="6" fill="#fff"/><circle cx="30.5" cy="41.2" r="3.2" fill="#0f172a"/>
   <circle cx="50" cy="41" r="6" fill="#fff"/><circle cx="50.5" cy="41.2" r="3.2" fill="#0f172a"/>
   <path d="M36.5 47.5 L40 53 L43.5 47.5 Z" fill="#fbbf24"/>
  </svg>`;
 }
 return `<svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
  <defs><linearGradient id="botGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs>
  <line x1="40" y1="7" x2="40" y2="16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <circle cx="40" cy="6" r="4" fill="#fde047" stroke="#fff" stroke-width="1.5"/>
  <rect x="13" y="16" width="54" height="46" rx="18" fill="url(#botGrad)" stroke="#fff" stroke-width="2.2"/>
  <rect x="20" y="26" width="40" height="20" rx="10" fill="#0f172a"/>
  <circle cx="31" cy="36" r="4" fill="#38bdf8"/><circle cx="49" cy="36" r="4" fill="#38bdf8"/>
  <rect x="31" y="51.5" width="18" height="4.5" rx="2.2" fill="#fff"/>
 </svg>`;
}

export function cleanSpeechText(text){
 return String(text||'')
  .replace(/https?:\/\/\S+/gi,'enlace')
  .replace(/[\p{Extended_Pictographic}\uFE0F]/gu,' ')
  .replace(/[*_`#]+/g,' ')
  .replace(/[•·]/g,', ')
  .replace(/\s*→\s*/g,' a ')
  .replace(/€/g,' euros')
  .replace(/%/g,' por ciento')
  .replace(/\n+/g,'. ')
  .replace(/\s+/g,' ')
  .replace(/\s+([,.;:!?])/g,'$1')
  .trim()
  .slice(0,2400);
}

export function splitSpeechChunks(text,maxLen=210){
 const clean=cleanSpeechText(text);
 if(!clean)return [];
 const parts=clean.split(/(?<=[.!?])\s+/).filter(Boolean);
 const chunks=[];
 for(const part of parts){
  if(part.length<=maxLen){chunks.push(part);continue;}
  let rest=part;
  while(rest.length>maxLen){
   let cut=rest.lastIndexOf(' ',maxLen);
   if(cut<40)cut=maxLen;
   chunks.push(rest.slice(0,cut).trim());
   rest=rest.slice(cut).trim();
  }
  if(rest)chunks.push(rest);
 }
 return chunks;
}

export function pickSpanishVoice(voices,preferredName=''){
 if(!Array.isArray(voices)||!voices.length)return null;
 if(preferredName){
  const exact=voices.find(v=>v.name===preferredName);
  if(exact)return exact;
 }
 const es=voices.filter(v=>/^es\b/i.test(v.lang));
 const esEs=es.filter(v=>/^es-ES/i.test(v.lang));
 const pool=esEs.length?esEs:es;
 return pool.find(v=>/natural|neural|online/i.test(v.name))
  ||pool.find(v=>/google/i.test(v.name))
  ||pool.find(v=>/elvira|alvaro|ximena|dalia|jorge/i.test(v.name))
  ||pool[0]||null;
}

async function removeUniformBgCanvas(dataUrl){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{
   const c=document.createElement('canvas');
   c.width=img.naturalWidth||img.width;c.height=img.naturalHeight||img.height;
   const ctx=c.getContext('2d');
   ctx.drawImage(img,0,0);
   const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
   const bg=[d[0],d[1],d[2]];
   for(let i=0;i<d.length;i+=4){
    if(Math.abs(d[i]-bg[0])<=28&&Math.abs(d[i+1]-bg[1])<=28&&Math.abs(d[i+2]-bg[2])<=28)d[i+3]=0;
   }
   ctx.putImageData(im,0,0);
   resolve(c.toDataURL('image/png'));
  };
  img.onerror=()=>reject(Error('No se pudo procesar la imagen.'));
  img.src=dataUrl;
 });
}

export function createAiBubble({ask,onNavigate=()=>{},canConfigure=()=>true,loadThread=null,saveThread=null,refreshConfig=null,canUse=()=>true,memoryAction=null,loadTasks=null,openTask=null,taskCalendar=null,onImport=null,mascotStore=null,voiceEngine={speakPiper,playPiperAudio}}){
 let root=null,fab=null,panel=null,config=normalizeAiZoneConfig(null);
 let open=false,resizing=false,busy=false,listening=false,recognition=null,speechToken=0,idleTimer=null,anticTimer=null,anticClearTimer=null,activeAudio=null,activeMode='general';
 const THREAD_KEY='totus_ai_bubble_thread_v3:';
 let threadOwner=null,threadRevision=0,threadLoadedRemote=false,serverRevision=null,privateChat=false;
 let messages=[],alerts=[],pendingFiles=[];
 let zoneConfig=config,baseTab='chat',noteSection='notas',operationsStamp=0,operationBusy=false;
 let mascotPreferences={config:{},revision:0},mascotLoading=null;
 function setThreadOwner(owner){
  if(threadOwner===owner)return;
  destroy();
  threadOwner=owner;
  if(!owner)return;
  try{const saved=JSON.parse(localStorage.getItem(THREAD_KEY+owner)||'null');if(Array.isArray(saved))messages=saved.slice(-40);}catch{}
  if(mascotStore){
   const stamp=threadRevision;
   mascotLoading=loadPersonalMascot(owner,stamp).catch(()=>{});
  }
 }
 function persistThread(){
  const owner=threadOwner;
  if(!owner)return;
  const packFiles=fs=>Array.isArray(fs)?fs.filter(f=>f&&f.base64&&String(f.base64).length<=220000).slice(0,4).map(f=>({name:f.name,mime:f.mime,size:f.size,base64:f.base64})):undefined;
  const full=messages.filter(m=>m&&(m.role==='user'||m.role==='assistant')&&typeof m.text==='string').slice(-40).map(m=>{const files=packFiles(m.files);const cn=typeof m.context_note==='string'&&m.context_note.trim()?m.context_note.trim().slice(0,1500):'';return {role:m.role,text:m.text,...(cn?{context_note:cn}:{}),...(files?.length?{files}:{})};});
  try{localStorage.setItem(THREAD_KEY+owner,JSON.stringify(full));}catch{
   const slim=full.map(m=>({role:m.role,text:m.text,...(m.context_note?{context_note:m.context_note}:{})}));
   try{localStorage.setItem(THREAD_KEY+owner,JSON.stringify(slim));}catch{}
  }

 }

 function useServerThread(data){
  if(!Array.isArray(data?.messages)||!Number.isSafeInteger(data.revision))return;
  if(serverRevision!==null&&data.revision<serverRevision)return;
  const previous=messages.slice();
  messages=data.messages.slice(-40).map(m=>{
   const index=previous.findIndex(p=>p.role===m.role&&p.text===m.text);
   return index<0?m:{...previous.splice(index,1)[0],...m};
  });
  serverRevision=data.revision;
  persistThread();
  renderMessages();
 }
 async function refreshThread(){
  if(!loadThread||!threadOwner||busy)return;
  const owner=threadOwner,revision=threadRevision;
  try{
   const data=await loadThread(owner);
   if(revision===threadRevision&&!busy)useServerThread(data);
  }catch{}
 }
 async function editThread(index){
  if(!saveThread||!threadOwner||busy||serverRevision===null)return;
  const owner=threadOwner,revision=threadRevision;
  const next=(index===null?[]:messages.filter((_,i)=>i!==index))
   .filter(m=>['user','assistant'].includes(m.role)).map(({role,text,context_note})=>({role,text,context_note}));
  try{
   const data=await saveThread(next,owner,serverRevision);
   if(revision===threadRevision)useServerThread(data);
  }catch(error){
   if(revision!==threadRevision)return;
   if(error?.thread)useServerThread(error.thread);
   messages.push({role:'error',text:error?.thread?'La conversación cambió. Comprueba los mensajes y vuelve a intentarlo.':String(error?.message||error)});
   renderMessages();
  }
 }
 function openPrivateChat(){
  if(!threadOwner)return;
  ensureMounted();root.hidden=false;fab.hidden=!config.bubble.enabled;open=true;panel.hidden=false;privateChat=true;
  void selectBaseTab('chat');positionElements();void refreshThread();
 }


 const SEATED_POSES=new Set(['bocata','bocata1','bocata2','bocata3','bocata4','kitty','kitty1','kitty2','sleep','laptop','laptop1','laptop2','break']);
 const DIEGITO_POSE_SCALE={
  bocata:1.12,bocata1:1.12,bocata2:1.12,bocata3:1.12,bocata4:1.12,kitty:1.12,kitty1:1.12,kitty2:1.12,
  sleep:1.12,laptop:1.12,laptop1:1.12,laptop2:1.12,break:1.12,
  idle:1.48,think:1.48,think_mid:1.52,idea:1.42,smoke:1.48,peta:1.48,peta1:1.48,peta2:1.48,peta3:1.48,beer:1.48,beer1:1.48,beer2:1.48,
  walk:1.48,walk1:1.48,walk2:1.48,walk3:1.48,walk4:1.48,
  dance:1.34,dance1:1.34,dance2:1.34,dance3:1.34,dance4:1.34,dance5:1.34,dance6:1.34,
  dance7:1.34,dance8:1.34,dance9:1.34,dance10:1.34,dance11:1.34,dance12:1.34
 };
 const DAVINIA_POSE_SCALE={
  bocata:1.0,bocata1:1.0,bocata2:1.0,kitty:1.0,kitty1:1.0,kitty2:1.0,sleep:1.0,laptop:1.0,laptop1:1.0,laptop2:1.0,break:1.0,
  idle:1.48,think:1.48,think_mid:1.48,idea:1.52,smoke:1.48,
  walk:1.46,walk1:1.46,walk2:1.46,walk3:1.46,walk4:1.46,
  dance:1.48,dance1:1.48,dance2:1.48,dance3:1.48,dance4:1.48,dance5:1.48,dance6:1.48,dance7:1.48,dance8:1.48
 };
 const KITTY_POSE_SCALE={
  idle:1.08,boss:1.08,boss1:1.08,boss2:1.08,boss3:1.08,boss4:1.08,
  groom1:1.00,groom2:1.00,groom3:1.00,groom4:1.00,groom5:1.00,groom6:1.00,
  laptop:1.08,laptop1:1.08,laptop2:1.08,
  curl1:1.12,curl2:1.10,curl3:1.10,curl4:1.12,sleep:1.12,
  dance:0.95,dance1:0.95,dance2:0.95,dance3:0.95,dance4:0.95,dance5:0.95,dance6:0.95,dance7:0.95,
  walk:1.18,walk1:1.18,walk2:1.18,walk3:1.18
 };
 let curPose='idle',poseFadeUntil=0,poseScale=1.0,targetPoseScale=1.0,anticCycleIdx=0,walkDemoTimer=null,anticStartAt=0;
 const TESTER_ORDER=['think_to_idea','idea','laptop','walk','smoke','peta','beer','bocata','kitty','sleep','dance'];

 function getPoseScale(style,pose){
  if(style==='chico_gafas')return DIEGITO_POSE_SCALE[pose]??(SEATED_POSES.has(pose)?1.0:1.45);
  if(style==='chica_rock')return DAVINIA_POSE_SCALE[pose]??(SEATED_POSES.has(pose)?1.0:1.48);
  if(style==='cat_real')return KITTY_POSE_SCALE[pose]??1.00;
  return 1.0;
 }

 function setBlendedPose(poseA,poseB,blendAlpha){
  const style=config.bubble.mascot_style||'cat_real';
  if(!POSE_MASCOTS.has(style))return;
  curPose=poseA;
  targetPoseScale=getPoseScale(style,poseA);
  const outfit=resolveMascotOutfit(config.bubble.mascot_outfit||'auto');
  const srcA=mascotPoseUrl(style,poseA,outfit);
  const srcB=poseB?mascotPoseUrl(style,poseB,outfit):srcA;
  const layers=fab?.querySelectorAll('.totus-ai-mascot-layer')||[];
  layers.forEach(layer=>{
   const curImg=layer.querySelector('img.cur');
   const blendImg=layer.querySelector('img.blend');
   if(curImg&&curImg.src!==srcA)curImg.src=srcA;
   if(blendImg){
    if(blendImg.src!==srcB)blendImg.src=srcB;
    blendImg.style.opacity=poseB&&srcB!==srcA?String(Math.max(0,Math.min(1,blendAlpha)).toFixed(3)):'0';
   }
  });
 }

 function setMascotPose(pose='idle'){
  const style=config.bubble.mascot_style||'cat_real';
  if(!POSE_MASCOTS.has(style))return;
  const outfit=resolveMascotOutfit(config.bubble.mascot_outfit||'auto');
  const nextSrc=mascotPoseUrl(style,pose,outfit);
  const prevPose=curPose;
  curPose=pose;
  targetPoseScale=getPoseScale(style,pose);
  const layers=fab?.querySelectorAll('.totus-ai-mascot-layer')||[];
  let changed=false;
  layers.forEach(layer=>{
   const curImg=layer.querySelector('img.cur')||layer.querySelector('img');
   const blendImg=layer.querySelector('img.blend');
   if(curImg&&curImg.src!==nextSrc){
    if(blendImg){
     blendImg.src=curImg.src;
     blendImg.style.opacity='1';
     poseFadeUntil=performance.now()+180;
    }
    curImg.src=nextSrc;
    changed=true;
   }
  });
  if(changed){
   const stChg=config.bubble.mascot_style||'cat_real';
   if(stChg!=='cat_real'&&!SEATED_POSES.has(pose)){
    if(prevPose==='think'&&pose==='idea')fab?._triggerSquash?.(-0.12);
    else fab?._triggerSquash?.(0.06);
   }
  }
 }

 function clearPetAntic(){
  clearTimeout(anticClearTimer);
  clearTimeout(walkDemoTimer);
  if(!fab)return;
  for(const a of PET_ANTICS)fab.classList.remove('pet-'+a.id);
  fab.classList.remove('pet-walk','is-exhaling');
  const emote=fab.querySelector('[data-pet-emote]');
  if(emote)emote.hidden=true;
  fab._stopWalk?.();
  const st=config.bubble.mascot_style||'cat_real';
  if(!busy)setMascotPose((st==='chico_gafas'||st==='chica_rock')?'think':'idle');
 }

 function triggerPetAntic(id=null){
  if(!fab||root?.hidden||busy)return;
  clearPetAntic();
  anticStartAt=performance.now();
  fab.classList.remove('is-idle');
  const style=config.bubble.mascot_style||'cat_real';
  const list=style==='chico_gafas'?TESTER_ORDER:style==='cat_real'?['snack','walk','dance','sleep','laptop']:['think_to_idea','idea','laptop','walk','smoke','bocata','kitty','sleep','dance'];
  const nextId=id||list[(anticCycleIdx++)%list.length];
  if(nextId==='think_to_idea'){
   fab.classList.add('pet-think');
   const isRich=style==='chico_gafas'||style==='chica_rock';
   setMascotPose(isRich||style==='cat_real'?'think':'laptop');
   const emote=fab.querySelector('[data-pet-emote]');
   if(emote){emote.textContent=style==='cat_real'?'Curioseando...':'Pensando...';emote.hidden=false;}
   anticClearTimer=setTimeout(()=>{
    if(!fab||busy)return;
    if(isRich){
     setMascotPose('think_mid');
     if(emote){emote.textContent='¡Aha!...';emote.hidden=false;}
     anticClearTimer=setTimeout(()=>{
      if(!fab||busy)return;
      fab.classList.remove('pet-think');
      fab.classList.add('pet-idea');
      setMascotPose('idea');
      if(emote){emote.textContent='¡Yeah, lo tengo!';emote.hidden=false;}
      anticClearTimer=setTimeout(clearPetAntic,2600);
     },280);
     }else{
      fab.classList.remove('pet-think');
      fab.classList.add('pet-idea');
      setMascotPose(style==='cat_real'?'idle':'break');
      if(emote){emote.textContent=style==='cat_real'?'¡Miau, listo!':'¡Yeah, lo tengo!';emote.hidden=false;}
      anticClearTimer=setTimeout(clearPetAntic,2600);
     }
   },850);
   return;
  }
  if(nextId==='walk'){
   fab.classList.add('pet-walk');
   const emote=fab.querySelector('[data-pet-emote]');
   if(emote){emote.textContent='Caminando...';emote.hidden=false;}
   fab._triggerWalkDemo?.();
   anticClearTimer=setTimeout(clearPetAntic,3200);
   return;
  }
  const chosen=PET_ANTICS.find(a=>a.id===nextId)||PET_ANTICS[0];
  fab.classList.add('pet-'+chosen.id);
  if(chosen.id==='sleep'&&style==='cat_real')fab.classList.add('is-idle');
  setMascotPose((style==='chica_rock'||style==='chico_gafas'||style==='cat_real')?chosen.pose:chosen.fallbackPose);
  const emote=fab.querySelector('[data-pet-emote]');
  if(emote){
   emote.textContent=(style==='cat_real'&&chosen.id==='sleep')?'Acomodándose...':(style==='cat_real'&&chosen.id==='snack')?'Lavándose...':(style==='cat_real'&&chosen.id==='idea')?'¡Miau, listo!':chosen.emote;
   emote.hidden=false;
  }
  const dur=(style==='cat_real'&&chosen.id==='sleep')?9200:chosen.ms;
  anticClearTimer=setTimeout(clearPetAntic,dur);
 }

 function toMins(hhmm,fallback){
  const m=String(hhmm||'').match(/^(\d{1,2}):(\d{2})$/);
  if(!m)return fallback;
  return Math.max(0,Math.min(1439,Number(m[1])*60+Number(m[2])));
 }
 function inRange(mins,start,end){
  return start<=end?(mins>=start&&mins<end):(mins>=start||mins<end);
 }
 function schedulePoolForHour(stAuto){
  const now=new Date(),mins=now.getHours()*60+now.getMinutes();
  const list=normalizeMovementSchedules(config.bubble?.mascot_schedules,stAuto);
  const catMap={laptop:'laptop',walk:'walk',bocata:'snack',sleep:'sleep',dance:'dance'};
  const scheduled=[],idlePool=[];
  for(const item of list){
   if(!item.enabled)continue;
   const id=stAuto==='cat_real'?catMap[item.id]:(item.id==='think'?'think_to_idea':item.id);
   if(!id)continue;
   if(Array.isArray(item.ranges)&&item.ranges.length){
    if(item.ranges.some(r=>inRange(mins,toMins(r.start,0),toMins(r.end,1439))))scheduled.push(id);
   }else if(item.group==='idle'&&item.id!=='bocata'){
    idlePool.push(id);
   }
  }
  if(scheduled.length)return scheduled;
  if(idlePool.length)return idlePool;
  return stAuto==='cat_real'?['sleep','dance','walk']:['sleep','dance','smoke','kitty','walk'];
 }

 let autoTurnIdx=0;
 function scheduleNextAntic(){
  clearTimeout(anticTimer);
  const delay=14000+Math.floor(Math.random()*12000);
  anticTimer=setTimeout(()=>{
   if(!open&&!busy&&fab&&!root?.hidden){
    const stAuto=config.bubble.mascot_style||'cat_real';
    const pool=schedulePoolForHour(stAuto);
    triggerPetAntic(pool[(autoTurnIdx++)%pool.length]);
   }
   scheduleNextAntic();
  },delay);
 }

 function resetIdleTimer(){
  fab?.classList.remove('is-idle');
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{
   if(!open&&!busy&&fab&&!root?.hidden){
    fab.classList.add('is-idle');
    triggerPetAntic('sleep');
   }
  },20000);
 }

 function loadPos(){
  try{
   const raw=JSON.parse(localStorage.getItem(POS_KEY+':'+threadOwner)||'null');
   if(raw&&Number.isFinite(raw.x)&&Number.isFinite(raw.y))return raw;
  }catch{}
  return null;
 }
 function savePos(pos){try{localStorage.setItem(POS_KEY+':'+threadOwner,JSON.stringify(pos));}catch{}}
 function loadPanelSize(){
  try{
   const raw=JSON.parse(localStorage.getItem(SIZE_KEY+':'+threadOwner)||'null');
   if(raw&&Number.isFinite(raw.w)&&Number.isFinite(raw.h))return {w:Math.max(300,Math.min(960,raw.w)),h:Math.max(280,Math.min(1000,raw.h))};
  }catch{}
  return null;
 }
 function savePanelSize(sz){try{localStorage.setItem(SIZE_KEY+':'+threadOwner,JSON.stringify(sz));}catch{}}
 function resetPosition(){try{localStorage.removeItem(POS_KEY+':'+threadOwner);}catch{}positionElements();}

 const compactLauncher=()=>window.innerWidth<=640;
 const dockedLauncher=()=>root?.classList.contains('totus-ai-bubble-docked');
 function clampPos(x,y){
  const sz=config.bubble.mascot_size||128;
  const w=fab?.offsetWidth||sz,h=fab?.offsetHeight||sz;
  const rail=window.innerWidth>800?document.querySelector('.app:not(.hidden) .sidebar')?.getBoundingClientRect():null;
  const left=Math.max(12,(rail?.right||0)+12);
  return {
   x:Math.min(window.innerWidth-w-12,Math.max(left,x)),
   y:Math.max(12,Math.min(window.innerHeight-h-12,y))
  };
 }

 function avoidPageControls(pos,w,h){
  const controls=[...document.querySelectorAll('.topbar, #content .module-actions, #content .section-head > .inline-actions, #content .form-actions, [data-ai-zone] .section-head > .inline-actions, [data-aiz-form] button[type="submit"]')]
   .map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight);
  const pad=12;
  const fits=p=>controls.every(r=>p.x>=r.right+pad||p.x+w<=r.left-pad||p.y>=r.bottom+pad||p.y+h<=r.top-pad);
  if(fits(pos))return pos;
  const xs=[pos.x,...controls.flatMap(r=>[r.left-w-pad,r.right+pad])];
  const ys=[pos.y,...controls.flatMap(r=>[r.top-h-pad,r.bottom+pad])];
  const distance=p=>Math.hypot(p.x-pos.x,p.y-pos.y);
  return xs.flatMap(x=>ys.map(y=>clampPos(x,y))).filter(fits).sort((a,b)=>distance(a)-distance(b))[0]||pos;
 }

 function setPanelPosition(x,y){
  // El desenfoque de la cabecera crea un bloque de referencia para position:fixed.
  const parent=panel.offsetParent,rect=parent?.getBoundingClientRect();
  panel.style.left=(x-(rect?rect.left+parent.clientLeft-parent.scrollLeft:0))+'px';
  panel.style.top=(y-(rect?rect.top+parent.clientTop-parent.scrollTop:0))+'px';
 }
 function positionElements(overridePos=null){
  if(!fab)return;
  const compact=compactLauncher();
  const saved=compact?null:overridePos||loadPos();
  const sz=config.bubble.mascot_size||128;
  const w=fab.offsetWidth||sz,h=fab.offsetHeight||sz;
  const defX=!compact&&config.bubble.position==='bottom-left'?18:Math.max(12,window.innerWidth-w-12);
  const defY=Math.max(12,window.innerHeight-h-12);
  let pos;
  if(dockedLauncher()){
   root.classList.toggle('totus-ai-bubble-docked-end',config.bubble.position!=='bottom-left');
   const anchor=fab.getBoundingClientRect();
   pos={x:anchor.left,y:anchor.top};
  }else{
   pos=saved?clampPos(saved.x,saved.y):avoidPageControls(clampPos(defX,defY),w,h);
   fab.style.left=pos.x+'px';
   fab.style.top=pos.y+'px';
  }
  if(panel&&!panel.hidden&&!resizing){
   const viewport=window.visualViewport;
   const visible={left:viewport?.offsetLeft||0,top:viewport?.offsetTop||0,
    width:viewport?.width||window.innerWidth,height:viewport?.height||window.innerHeight};
   panel.style.setProperty('--ai-visible-width',visible.width+'px');
   panel.style.setProperty('--ai-visible-height',visible.height+'px');
   const savedSize=loadPanelSize();
   const prefW=savedSize?savedSize.w:480;
   const prefH=savedSize?savedSize.h:640;
   const margin=12,gap=14;
   const poseScale=Math.max(1,parseFloat(fab.style.getPropertyValue('--ai-pose-scale'))||1);
   const extraTop=Math.round(h*(poseScale-1));
   const extraSide=Math.round(w*(poseScale-1)/2);
   const mTop=pos.y-extraTop,mLeft=pos.x-extraSide,mRight=pos.x+w+extraSide;
   const right=visible.left+visible.width-margin,bottom=visible.top+visible.height-margin;
   const left=visible.left+margin,top=visible.top+margin;
   const spaceAbove=Math.max(0,mTop-gap-top);
   const spaceBelow=Math.max(0,bottom-(pos.y+h+gap));
   const spaceLeft=Math.max(0,mLeft-gap-left);
   const spaceRight=Math.max(0,right-(mRight+gap));
   const fullH=Math.min(prefH,bottom-top);
   const minVComfort=Math.min(380,fullH);
   const bestV=Math.max(spaceAbove,spaceBelow);
   const bestH=Math.max(spaceLeft,spaceRight);
   let x,y;
   if(compact){
    panel.style.width=Math.min(prefW,right-left)+'px';
    panel.style.maxWidth='';
    panel.style.height=savedSize?fullH+'px':'';
    panel.style.maxHeight=fullH+'px';
    x=right-panel.offsetWidth;
    y=bottom-panel.offsetHeight;
   }else if(bestV>=minVComfort||(bestH<prefW&&(bestV>=300||(bestV>=240&&bestH<280)))){
    const placeAbove=spaceAbove>=300||spaceAbove>=spaceBelow;
    const maxH=Math.min(prefH,placeAbove?spaceAbove:spaceBelow);
    panel.style.width=savedSize?Math.min(prefW,right-left)+'px':'';
    panel.style.height=savedSize?maxH+'px':'';
    panel.style.maxWidth='';
    panel.style.maxHeight=maxH+'px';
    const pw=panel.offsetWidth,ph=panel.offsetHeight;
    const prefX=pos.x+w/2>visible.left+visible.width/2?pos.x+w-pw:pos.x;
    x=Math.max(left,Math.min(right-pw,prefX));
    y=placeAbove?mTop-gap-ph:pos.y+h+gap;
   }else if(bestH>=280){
    const placeLeft=spaceLeft>=spaceRight;
    const maxW=Math.min(prefW,placeLeft?spaceLeft:spaceRight);
    const maxH=Math.min(prefH,bottom-top);
    panel.style.width=savedSize?maxW+'px':'';
    panel.style.height=savedSize?maxH+'px':'';
    panel.style.maxWidth=maxW+'px';
    panel.style.maxHeight=maxH+'px';
    const pw=panel.offsetWidth,ph=panel.offsetHeight;
    x=placeLeft?mLeft-gap-pw:mRight+gap;
    y=Math.max(top,Math.min(bottom-ph,pos.y+h-ph));
   }else{
    const maxH=Math.min(prefH,bottom-top);
    panel.style.width=savedSize?Math.min(prefW,right-left)+'px':'';
    panel.style.height=savedSize?maxH+'px':'';
    panel.style.maxWidth='';
    panel.style.maxHeight=maxH+'px';
    const pw=panel.offsetWidth,ph=panel.offsetHeight;
    const prefX=pos.x+w/2>visible.left+visible.width/2?pos.x+w-pw:pos.x;
    x=Math.max(left,Math.min(right-pw,prefX));
    y=Math.max(top,Math.min(bottom-ph,bottom-ph));
   }
   setPanelPosition(Math.max(left,x),Math.max(top,y));
  }
 }

 function showVoiceNotice(msg){
  const voiceBtn=panel?.querySelector('[data-bubble-voice]');
  if(voiceBtn){
   const vOn=config.bubble.voice_enabled===true;
   voiceBtn.setAttribute('aria-pressed',String(vOn));
   voiceBtn.textContent=vOn?'🔊 Voz':'🔇 Voz';
   voiceBtn.title=vOn?'Voz activa (pulsa para silenciar audio en curso)':'Activa la voz en Ajustes de la mascota';
  }
  const subEl=panel?.querySelector('[data-bubble-subtitle]');
  if(!subEl)return;
  subEl.dataset.voiceNotice='1';
  subEl.textContent=msg;
  setTimeout(()=>{
   if(subEl.isConnected&&subEl.textContent===msg){
    delete subEl.dataset.voiceNotice;
    if(!busy)subEl.textContent='Secretaria IA · En línea';
   }
  },4500);
 }

 async function speak(text){
  if(!config.bubble.voice_enabled||!open)return;
  const owner=threadOwner;
  const startedAt=speechToken;
  if(refreshConfig&&!await refreshConfig(owner))return;
  if(owner!==threadOwner||startedAt!==speechToken||!config.bubble.voice_enabled||!open)return;
  const chunks=splitSpeechChunks(text,260).filter(c=>/[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ]/.test(c)).slice(0,6);
  if(!chunks.length)return;
  stopVoice();
  const token=speechToken;
  const chosenVoice=PIPER_VOICES.some(v=>v.id===config.bubble.voice_name)?config.bubble.voice_name:'piper:female';
  try{
   fab?.classList.add('is-speaking');
   for(const chunk of chunks){
    if(token!==speechToken||!config.bubble.voice_enabled)break;
    const res=await voiceEngine.speakPiper(chunk,chosenVoice);
    if(token!==speechToken||!config.bubble.voice_enabled)break;
    await new Promise((resolve,reject)=>{
     activeAudio=voiceEngine.playPiperAudio(
      res,
      config.bubble.voice_rate||1.0,
      ()=>{if(token===speechToken)activeAudio=null;resolve();},
      ()=>{if(token===speechToken)activeAudio=null;resolve();}
     );
     Promise.resolve(activeAudio.play()).then(()=>{if(activeAudio&&!activeAudio.onended)resolve();},reject);
    });
   }
   if(token===speechToken){fab?.classList.remove('is-speaking');activeAudio=null;}
   return;
  }catch(err){
   if(token===speechToken)fab?.classList.remove('is-speaking');
   activeAudio=null;
   console.warn('totus_ai_voice_error',err);
   showVoiceNotice(err?.name==='NotAllowedError'?'Pulsa 🔊 Escuchar para oír la respuesta':'Voz Piper no disponible ahora');
  }
 }

 function stopVoice(){
  speechToken++;
  if(activeAudio){const a=activeAudio;activeAudio=null;try{a.pause();a.currentTime=0;a.onended?.();}catch{}}
  fab?.classList.remove('is-speaking');
 }

 function formatBubbleText(text){
  return esc(text||'')
   .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
   .replace(/`([^`]+)`/g,'<code>$1</code>');
 }
 function renderMessages(){
  const box=panel?.querySelector('[data-bubble-messages]');if(!box)return;
  if(!messages.length){
   box.innerHTML='<div class="totus-ai-bubble-msg assistant">Hola, soy <strong>'+esc(config.identity_name)+'</strong>, tu asistente en Totus Central. Pulsa <strong>🎙</strong> para hablarme directamente, activa <strong>🔊 Voz</strong> para que te responda hablando, o adjunta una factura/albarán (📎).</div>';
   return;
  }
  const b64ToBlobUrl=(b64,mime)=>{
   const bin=atob(b64||'');const bytes=new Uint8Array(bin.length);
   for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
   return URL.createObjectURL(new Blob([bytes],{type:mime||'application/octet-stream'}));
  };
  const openFilePreview=file=>{
   const d=document.createElement('dialog');d.className='totus-ai-preview-dialog';
   const url=file.blobUrl||b64ToBlobUrl(file.base64,file.mime);file.blobUrl=url;
   const isImg=/^image\//i.test(file.mime||'');
   d.innerHTML=`<div class="totus-ai-preview-head"><strong>${esc(file.name||'Vista previa')}</strong><div class="inline-actions"><a class="btn secondary" download="${esc(file.name||'documento')}" href="${esc(url)}">⬇ Descargar</a>${/html|pdf/i.test(file.mime||'')?'<button type="button" class="btn secondary" data-pv-print>🖨 Imprimir</button>':''}<button type="button" class="btn primary" data-pv-close>Cerrar</button></div></div><div class="totus-ai-preview-body">${isImg?`<img src="${esc(url)}" alt="${esc(file.name)}">`:`<iframe src="${esc(url)}" title="${esc(file.name)}"></iframe>`}</div>`;
   document.body.append(d);d.showModal();
   const close=()=>{d.close();d.remove();};
   d.querySelector('[data-pv-close]').onclick=close;
   d.querySelector('[data-pv-print]')?.addEventListener('click',()=>{d.querySelector('iframe')?.contentWindow?.print();});
   d.addEventListener('cancel',e=>{e.preventDefault();close();});
  };
  box.innerHTML=messages.map((m,idx)=>{
   const imgHtml=m.imageUrl?'<div class="totus-ai-bubble-img-card"><img src="'+esc(m.imageUrl)+'" alt="Imagen procesada"><a class="btn secondary" download="'+esc(m.imageName||'sin-fondo.png')+'" href="'+esc(m.imageUrl)+'">Descargar PNG sin fondo</a></div>':'';
   const filesHtml=Array.isArray(m.files)&&m.files.length?m.files.map((f,fIdx)=>{
    if(!f.blobUrl&&f.base64)f.blobUrl=b64ToBlobUrl(f.base64,f.mime);
    const canPreview=/^(image\/|application\/pdf|text\/html|text\/plain|text\/csv)/i.test(f.mime||'');
    const icon=/pdf/i.test(f.mime)?'📄':/html/i.test(f.mime)?'🧾':/image/i.test(f.mime)?'🖼':'📊';
    return '<div class="totus-ai-bubble-file-card"><div><strong>'+icon+' '+esc(f.name||'documento')+'</strong><small>'+(f.size?Math.max(1,Math.round(f.size/1024))+' KB':'Listo para descargar')+'</small></div><div class="inline-actions">'+(canPreview?'<button type="button" class="btn secondary" data-file-preview="'+idx+':'+fIdx+'">👁 Vista previa</button>':'')+(f.blobUrl?'<a class="btn primary" download="'+esc(f.name||'documento')+'" href="'+esc(f.blobUrl)+'">⬇ Descargar</a>':'')+'</div></div>';
   }).join(''):'';
   const delBtn='<button type="button" class="totus-ai-bubble-msg-del" data-msg-del="'+idx+'" title="Quitar este mensaje">🗑 Quitar</button>';
   const speakBtn=config.bubble.voice_enabled&&m.role==='assistant'&&m.text?'<button type="button" class="totus-ai-bubble-msg-speak" data-msg-speak="'+idx+'" title="Escuchar respuesta">🔊 Escuchar</button>':'';
   const retry=m.recovery?.retryPrompt?'<button type="button" class="btn secondary" data-msg-retry="'+idx+'">Reintentar</button>':'';
   const routes={zona_ia:'Abrir Zona IA',apis:'Abrir Sistema > APIs',productos:'Abrir Productos'};
   const route=Object.hasOwn(routes,m.recovery?.route||'')?'<button type="button" class="btn secondary" data-msg-recovery-route="'+idx+'">'+routes[m.recovery.route]+'</button>':'';
   const footHtml='<div class="totus-ai-bubble-msg-foot">'+retry+route+speakBtn+delBtn+'</div>';
   return '<div class="totus-ai-bubble-msg '+esc(m.role)+'">'+formatBubbleText(m.text)+imgHtml+filesHtml+footHtml+'</div>';
  }).join('');
  box.querySelectorAll('[data-file-preview]').forEach(btn=>{
   btn.onclick=()=>{const [mi,fi]=btn.dataset.filePreview.split(':').map(Number);const file=messages[mi]?.files?.[fi];if(file)openFilePreview(file);};
  });
  box.scrollTop=box.scrollHeight;
 }

 function renderAttachments(){
  const bar=panel?.querySelector('[data-bubble-att-bar]');if(!bar)return;
  bar.hidden=pendingFiles.length===0;
  bar.innerHTML=pendingFiles.map((f,i)=>'<span class="totus-ai-bubble-att-chip">'+(f.mime.startsWith('image/')?'🖼':'📄')+' '+esc(f.name)+'<button type="button" data-att-rm="'+i+'" title="Quitar">×</button></span>').join('')
   +(config.capabilities.products!==false&&pendingFiles.some(f=>f.mime.startsWith('image/'))?'<button type="button" class="totus-ai-bubble-chip" data-att-nobg>✨ Quitar fondo ahora</button>':'');
 }

 function renderAlerts(){
  const badge=fab?.querySelector('[data-bubble-badge]');
  const activeAlerts=config.bubble.proactive_alerts?alerts:[];
  if(badge){
   badge.textContent=activeAlerts.length>9?'9+':String(activeAlerts.length);
   badge.hidden=activeAlerts.length===0;
  }
  const strip=panel?.querySelector('[data-bubble-alerts]');
  if(strip){
   strip.hidden=activeAlerts.length===0;
   strip.innerHTML=activeAlerts.map(a=>'<div>• '+esc(a.text)+'</div>').join('');
  }
 }

 function renderModes(){
  const bar=panel?.querySelector('[data-bubble-modes]');if(!bar)return;
  bar.innerHTML=WORK_MODES.map(m=>`<button type="button" class="totus-ai-bubble-mode ${activeMode===m.id?'active':''}" data-bubble-mode="${m.id}">${esc(m.label)}</button>`).join('');
 }


 function personalMascot(){return mascotPreferences.config;}
 async function loadPersonalMascot(owner,stamp){
  const active=()=>owner===threadOwner&&stamp===threadRevision;
  const legacyKey='totus_ai_user_mascot_v1:'+owner;
  let saved=await mascotStore(owner);
  if(!active())return;
  if(!Number.isSafeInteger(saved?.revision)||!saved.config)throw Error('No se pudieron leer los ajustes personales.');
  if(saved.revision===0){
   let previous={};
   try{previous=JSON.parse(localStorage.getItem(legacyKey)||'{}')||{};}catch{}
   const keys=['mascot_style','mascot_size','label','mascot_role','mascot_outfit','proactive_alerts','voice_enabled','voice_name','voice_rate','mascot_schedules'];
   const values=Object.fromEntries(keys.filter(key=>Object.hasOwn(previous,key)).map(key=>[key,previous[key]]));
   if(Object.keys(values).length){
    try{saved=await mascotStore(owner,values,0);}catch{saved=await mascotStore(owner);}
   }
  }
  if(!active())return;
  if(!Number.isSafeInteger(saved?.revision)||!saved.config)throw Error('No se pudieron leer los ajustes personales.');
  mascotPreferences=saved;
  if(saved.revision>0)try{localStorage.removeItem(legacyKey);}catch{}
  updateConfig(zoneConfig);
 }
 async function selectBaseTab(tab){
  if(!panel)return;
  taskCalendar?.dispose();
  if(baseTab==='mascot'&&tab!=='mascot'){
   const restored=normalizeAiZoneConfig({...zoneConfig,bubble:{...zoneConfig.bubble,...personalMascot()}});
   if(config.bubble.mascot_size!==restored.bubble.mascot_size){
    config.bubble.mascot_size=restored.bubble.mascot_size;
    root?.style.setProperty('--ai-mascot-size',config.bubble.mascot_size+'px');
   }
  }
  baseTab=tab;
  const stamp=++operationsStamp,owner=threadOwner,ops=panel.querySelector('[data-bubble-ops]');
  const chat=tab==='chat';
  panel.querySelectorAll('[data-bubble-base]').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.bubbleBase===tab)));
  for(const name of ['modes','chips','messages','form'])panel.querySelector('[data-bubble-'+name+']').hidden=!chat;
  ops.hidden=chat;
  positionElements();
  if(chat){ops.replaceChildren();renderMessages();return;}
  ops.innerHTML='<p role="status">Cargando…</p>';
  try{
   let markup='';
   if(tab==='mascot')markup=renderMascotSettingsPanel(config);
   if(tab==='actions'){
    markup='<div class="totus-ai-ops-actions">'+
     (onImport&&canUse('productos','create')&&config.capabilities.products?'<button class="btn primary" data-ops-action="import">Importar URL</button>':'')+
     (canUse('productos','edit')?'<button class="btn secondary" data-ops-action="products">Editar ficha en Productos</button>':'')+
     (canConfigure()?'<button class="btn secondary" data-ops-action="zone">Abrir Zona IA</button>':'')+
     '<button class="btn secondary" data-ops-action="mascot">Configurar mascota</button></div>';
   }
   if(tab==='tasks'){
    const rows=loadTasks?await loadTasks(owner):[];
    markup='<h3>Tareas de la IA</h3>'+(openTask&&canUse('tareas','create')?'<button class="btn primary" data-ops-action="task">Nueva tarea para la IA</button>':'')+
     (rows.length?'<ul class="totus-ai-nb-list">'+rows.map(row=>'<li><span><b>'+esc(row.title)+'</b> · '+esc(row.scheduled_on)+(row.starts_time?' · '+esc(row.starts_time):'')+(row.state==='done'&&row.result?' · '+esc(row.result):'')+'</span>'+
      (row.executable&&memoryAction?'<button class="btn secondary" data-run-task="'+esc(row.task_id)+'" data-run-date="'+esc(row.scheduled_on)+'">Ejecutar</button>':'')+'</li>').join('')+'</ul>':'<p>No hay tareas de la IA visibles en el periodo.</p>');
   }
   if(tab==='calendar'){
    markup=taskCalendar&&canUse('tareas','view')?'<div data-bubble-task-calendar></div>':'<p>Tu cuenta no tiene acceso al calendario.</p>';
   }
   if(tab==='notebook'){
    const result=noteSection==='avisos'?null:await memoryAction?.(owner,{action:'memory_list'});
    if(noteSection!=='avisos'&&!memoryAction)throw Error('El cuaderno no está disponible.');
    const rows=Array.isArray(result?.memories)?result.memories.filter(row=>row.scope==='user'):[];
    const notes=rows.filter(row=>['nota','regla','proveedor','hecho','preferencia'].includes(row.category));
    markup=renderAiNotebookPanel({section:noteSection,notes:notes.filter(row=>String(row.content||'').startsWith(improvementPrefix)===(noteSection==='mejoras')),reports:rows.filter(row=>row.category==='incidencia'),alerts});
   }
   if(stamp!==operationsStamp||owner!==threadOwner)return;
   ops.innerHTML=markup;
   if(tab==='calendar'&&taskCalendar&&canUse('tareas','view'))taskCalendar.mount(ops.querySelector('[data-bubble-task-calendar]'));
   positionElements();
  }catch(error){if(stamp===operationsStamp&&owner===threadOwner)ops.innerHTML='<p role="alert">'+esc(error?.message||'No se pudo completar la consulta.')+'</p>';}
 }
 async function handleBaseAction(target){
  const pane=target.closest('[data-bubble-base]');
  if(pane){await selectBaseTab(pane.dataset.bubbleBase);return true;}
  if(target.closest('[data-bubble-zone],[data-ops-action="mascot"]')){await selectBaseTab('mascot');return true;}
  if(target.closest('[data-mascot-close]')){await selectBaseTab('chat');return true;}
  const playBtn=target.closest('[data-ms-sched-play]');
  if(playBtn){
   const rawId=playBtn.dataset.msSchedPlay;
   const st=config.bubble?.mascot_style||'cat_real';
   const mapped=rawId==='think'?'think_to_idea':(rawId==='bocata'&&st==='cat_real')?'snack':rawId;
   triggerPetAntic(mapped);
   return true;
  }
  if(target.closest('[data-ms-sched-toggle]')){
   const item=target.closest('[data-ms-sched]');
   const slots=item?.querySelector('[data-ms-sched-slots]');
   if(slots)slots.hidden=!slots.hidden;
   return true;
  }
  if(target.closest('[data-ms-sched-add]')){
   const item=target.closest('[data-ms-sched]');
   const slots=item?.querySelector('[data-ms-sched-slots]');
   if(slots){
    slots.hidden=false;
    const div=document.createElement('div');
    div.className='totus-ai-schedule-slot';
    div.setAttribute('data-ms-sched-slot','');
    div.innerHTML='<input type="time" data-ms-sched-start value="09:00"><span>–</span><input type="time" data-ms-sched-end value="14:00"><button type="button" class="totus-ai-sched-del" data-ms-sched-del title="Quitar franja">×</button>';
    slots.append(div);
    if(!item.querySelector('[data-ms-sched-toggle]')){
     const tog=document.createElement('button');
     tog.type='button';tog.className='totus-ai-sched-toggle';tog.setAttribute('data-ms-sched-toggle','');tog.title='Mostrar/ocultar franjas';tog.textContent='▾';
     item.querySelector('[data-ms-sched-add]')?.before(tog);
    }
    const mode=item.querySelector('[data-ms-sched-mode]');
    if(mode)mode.textContent=[...slots.querySelectorAll('[data-ms-sched-slot]')].map(sl=>(sl.querySelector('[data-ms-sched-start]')?.value||'')+'–'+(sl.querySelector('[data-ms-sched-end]')?.value||'')).join(', ');
   }
   return true;
  }
  if(target.closest('[data-ms-sched-del]')){
   const slot=target.closest('[data-ms-sched-slot]');
   const item=slot?.closest('[data-ms-sched]');
   const slots=slot?.parentElement;
   if(slot&&slots){
    slot.remove();
    const rest=[...slots.querySelectorAll('[data-ms-sched-slot]')];
    const mode=item?.querySelector('[data-ms-sched-mode]');
    if(!rest.length){
     slots.hidden=true;
     item?.querySelector('[data-ms-sched-toggle]')?.remove();
     if(mode)mode.textContent='Según actividad';
    }else if(mode){
     mode.textContent=rest.map(sl=>(sl.querySelector('[data-ms-sched-start]')?.value||'')+'–'+(sl.querySelector('[data-ms-sched-end]')?.value||'')).join(', ');
    }
   }
   return true;
  }
  if(target.closest('[data-mascot-quick-toggle]')){
   const owner=threadOwner,stamp=threadRevision,hidden=!isMascotHidden();
   setMascotHiddenLocal(owner,hidden);
   if(config.bubble)config.bubble.mascot_enabled=!hidden;
   applyMascotVisibility();
   if(mascotStore&&owner){
    const merged={...extractMascotSettings(config),mascot_enabled:!hidden};
    void mascotLoading.then(()=>mascotStore(owner,merged,mascotPreferences.revision)).then(saved=>{
     if(owner===threadOwner&&stamp===threadRevision){mascotPreferences=saved;updateConfig(zoneConfig);}
    }).catch(()=>{});
   }
   return true;
  }
  if(target.closest('[data-mascot-save]')){
   const owner=threadOwner,stamp=threadRevision;
   const button=target.closest('[data-mascot-save]');
   if(button.disabled)return true;
   button.disabled=true;
   const settings=panel.querySelector('[data-mascot-settings]');
   const values=Object.fromEntries([...settings.querySelectorAll('[data-ms-field]')].map(field=>[field.dataset.msField,field.type==='checkbox'?field.checked:(field.dataset.msField==='mascot_size'||field.dataset.msField==='voice_rate')?Number(field.value):field.value]));
   const schedules={...(config.bubble?.mascot_schedules&&typeof config.bubble.mascot_schedules==='object'?config.bubble.mascot_schedules:{})};
   settings.querySelectorAll('[data-ms-sched]').forEach(row=>{
    const ranges=[...row.querySelectorAll('[data-ms-sched-slot]')].map(sl=>({
     start:sl.querySelector('[data-ms-sched-start]')?.value||'09:00',
     end:sl.querySelector('[data-ms-sched-end]')?.value||'20:00'
    }));
    schedules[row.dataset.msSched]={
     enabled:row.querySelector('[data-ms-sched-on]')?.checked!==false,
     ranges
    };
   });
   values.mascot_schedules=schedules;
   try{
    if(!mascotStore)throw Error('El guardado de mascota personal no está disponible.');
    await mascotLoading;
    if(owner!==threadOwner||stamp!==threadRevision)return true;
    const saved=await mascotStore(owner,values,mascotPreferences.revision);
    if(owner!==threadOwner||stamp!==threadRevision)return true;
    mascotPreferences=saved;
    setMascotHiddenLocal(owner,values.mascot_enabled===false);
    updateConfig(zoneConfig);
    applyMascotVisibility();
    await selectBaseTab('chat');
   }catch(error){
    if(owner===threadOwner&&stamp===threadRevision){
     const note=document.createElement('p');note.setAttribute('role','alert');note.textContent=error?.message||'No se pudieron guardar los ajustes personales.';settings.append(note);
    }
   }finally{button.disabled=false;}
   return true;
  }
  const runTask=target.closest('[data-run-task]');
  if(runTask){
   if(runTask.disabled)return true;
   const owner=threadOwner;
   const row=runTask.closest('li');
   row.querySelector('[role="alert"]')?.remove();
   runTask.disabled=true;
   try{
    await memoryAction(owner,{action:'task_execute',task_id:runTask.dataset.runTask,fecha:runTask.dataset.runDate});
    if(owner===threadOwner&&runTask.isConnected)await selectBaseTab('tasks');
   }catch(error){
    if(owner===threadOwner&&runTask.isConnected){
     const note=document.createElement('span');
     note.setAttribute('role','alert');
     note.textContent=error?.message||'No se pudo ejecutar esta tarea.';
     row.append(note);
    }
   }finally{runTask.disabled=false;}
   return true;
  }
  const action=target.closest('[data-ops-action]')?.dataset.opsAction;
  if(action){
   open=false;panel.hidden=true;stopVoice();
   if(action==='import')await onImport?.();
   if(action==='products')onNavigate('productos');
   if(action==='zone'&&canConfigure())onNavigate('zona_ia');
   if(action==='task')await openTask?.();
   return true;
  }
  const section=target.closest('[data-nb-tab]')?.dataset.nbTab;
  if(section){noteSection=section;await selectBaseTab('notebook');return true;}
  if(target.closest('[data-nb-check-maintenance]')){
   await selectBaseTab('chat');
   if(!busy)void sendPrompt('Comprueba las colas de sincronización y los conectores con las herramientas de Totus. Solo consulta su estado.');
   return true;
  }
  const mutation=target.closest('[data-nb-add-note],[data-nb-add-report],[data-nb-del-note]');
  if(!mutation)return false;
  if(!memoryAction||operationBusy)return true;
  const owner=threadOwner;
  const ops=panel.querySelector('[data-bubble-ops]');
  const value=selector=>ops.querySelector(selector)?.value.trim()||'';
  const id=mutation.dataset.nbDelNote;
  let input;
  if(id){
   if(!window.confirm('¿Eliminar esta nota personal del cuaderno?'))return true;
   input={action:'memory_delete',id};
  }else if(mutation.hasAttribute('data-nb-add-report')){
   const title=value('[data-nb-rep-title]'),symptom=value('[data-nb-rep-symptom]');
   if(!title||!symptom){ops.querySelector(title?'[data-nb-rep-symptom]':'[data-nb-rep-title]').focus();return true;}
   input={action:'memory_save',scope:'user',category:'incidencia',content:formatFailureReport({title,moduleName:value('[data-nb-rep-mod]'),symptom})};
  }else{
   const content=value('[data-nb-note-input]');
   if(!content){ops.querySelector('[data-nb-note-input]').focus();return true;}
   input={action:'memory_save',scope:'user',category:'nota',content:noteSection==='mejoras'?improvementPrefix+content:content};
  }
  operationBusy=true;mutation.disabled=true;
  try{
   await memoryAction(owner,input);
   if(owner===threadOwner&&baseTab==='notebook')await selectBaseTab('notebook');
  }catch(error){
   if(owner===threadOwner&&baseTab==='notebook'){
    const note=document.createElement('p');
    note.setAttribute('role','alert');note.textContent=String(error?.message||'No se pudo guardar.');
    ops.append(note);
   }
  }finally{if(owner===threadOwner)operationBusy=false;mutation.disabled=false;}
  return true;
 }

 function mascotHiddenKey(owner=threadOwner){return owner?'totus.ai.mascot-hidden.v1:'+owner:null;}
 function setMascotHiddenLocal(owner,hidden){const k=mascotHiddenKey(owner);if(!k)return;try{if(hidden)localStorage.setItem(k,'1');else localStorage.removeItem(k);}catch{}}
 function isMascotHidden(){const k=mascotHiddenKey();if(k){try{const v=localStorage.getItem(k);if(v==='1')return true;}catch{}}return config?.bubble?.mascot_enabled===false;}
 function applyMascotVisibility(){
  if(!root)return;
  const hidden=isMascotHidden();
  if(fab)fab.hidden=hidden;
  const restore=root.querySelector('[data-bubble-restore]');
  if(restore)restore.hidden=!hidden;
  if(hidden&&panel&&!panel.hidden){panel.hidden=true;fab?.setAttribute('aria-expanded','false');}
 }
 function renderPanelContent(){
  if(!root)return;
  applyMascotVisibility();
  root.style.setProperty('--ai-bubble-accent',config.bubble.accent||'#2563eb');
  root.style.setProperty('--ai-mascot-size',(config.bubble.mascot_size||128)+'px');
  const style=config.bubble.mascot_style||'cat_real';
  preloadMascotPoses(style);
  const initPose=(style==='chico_gafas'||style==='chica_rock')?'think':'idle';
  curPose=initPose;
  poseScale=targetPoseScale=getPoseScale(style,initPose);
  fab?.style.setProperty('--ai-pose-scale',poseScale.toFixed(3));
  const outfit=resolveMascotOutfit(config.bubble.mascot_outfit||'auto');
  const fabMascot=fab?.querySelector('[data-bubble-mascot]');
  if(fabMascot)fabMascot.innerHTML=mascotMarkup(style,initPose,true,outfit);
  const headMascot=panel?.querySelector('[data-bubble-mascot]');
  if(headMascot)headMascot.innerHTML=mascotMarkup(style,'idle',false,outfit);
  const labelEl=fab?.querySelector('[data-bubble-label]');
  if(labelEl)labelEl.textContent=[config.bubble.label||config.identity_name||'Totus IA',config.bubble.mascot_role].filter(Boolean).join(' · ');
  const titleEl=panel?.querySelector('[data-bubble-title]');
  if(titleEl)titleEl.textContent=config.bubble.label||config.identity_name||'Totus IA';
  const voiceBtn=panel?.querySelector('[data-bubble-voice]');
  if(voiceBtn){
   const vOn=config.bubble.voice_enabled===true;
   voiceBtn.setAttribute('aria-pressed',String(vOn));
   voiceBtn.textContent=vOn?'🔊 Voz':'🔇 Voz';
   voiceBtn.title=vOn?'Voz activa (pulsa para silenciar audio en curso)':'Activa la voz en Ajustes de la mascota';
  }
  const subEl=panel?.querySelector('[data-bubble-subtitle]');
  if(subEl)subEl.textContent=busy?'Trabajando en tu petición…':(config.bubble.mascot_role||'Secretaria IA')+' · En línea';
  const chips=panel?.querySelector('[data-bubble-chips]');
  if(chips){
   chips.innerHTML=(config.bubble.quick_actions||[]).map((q,i)=>'<button type="button" class="totus-ai-bubble-chip" data-bubble-chip="'+i+'">'+esc(q.label)+'</button>').join('');
  }
  renderModes();
  renderAlerts();
  renderAttachments();
  renderMessages();
  positionElements();
 }

 async function addFiles(fileList){
  const revision=threadRevision;
  if(!threadOwner)return;
  for(const file of [...(fileList||[])]){
   if(pendingFiles.length>=4)break;
   if(file.size>6*1024*1024){messages.push({role:'error',text:`"${file.name}" supera 6 MB.`});renderMessages();continue;}
   const dataUrl=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});
   if(revision!==threadRevision)return;
   const base64=String(dataUrl).split(',')[1]||'';
   pendingFiles.push({name:file.name,mime:file.type||'application/octet-stream',base64,dataUrl:String(dataUrl)});
  }
  renderAttachments();
 }

 async function sendPrompt(text){
  const prompt=String(text||'').trim();
  const owner=threadOwner,revision=threadRevision;
  if(!owner||(!prompt&&!pendingFiles.length)||busy)return;
  const sendText=prompt||(pendingFiles.length?'Revisa los archivos adjuntos e indícame qué hacemos con ellos.':'');
  const attachments=pendingFiles.map(({name,mime,base64})=>({name,mime,base64}));
  pendingFiles=[];renderAttachments();
  busy=true;
  clearPetAntic();
  resetIdleTimer();
  fab?.classList.add('is-working');
  const stWait=config.bubble.mascot_style||'cat_real';
  setMascotPose((stWait==='chico_gafas'||stWait==='chica_rock')?'think':'laptop');
  const wp=fab?.querySelector('[data-bubble-working]');if(wp)wp.hidden=false;
  const voiceBtn=panel?.querySelector('[data-bubble-voice]');
  if(voiceBtn){
   const vOn=config.bubble.voice_enabled===true;
   voiceBtn.setAttribute('aria-pressed',String(vOn));
   voiceBtn.textContent=vOn?'🔊 Voz':'🔇 Voz';
   voiceBtn.title=vOn?'Voz activa (pulsa para silenciar audio en curso)':'Activa la voz en Ajustes de la mascota';
  }
  const subEl=panel?.querySelector('[data-bubble-subtitle]');if(subEl)subEl.textContent='Trabajando en tu petición…';
  messages.push({role:'user',text:sendText+(attachments.length?'\n[Adjuntos: '+attachments.map(a=>a.name).join(', ')+']':'')});
  persistThread();
  renderMessages();
  const input=panel?.querySelector('[data-bubble-input]');
  const sendBtn=panel?.querySelector('[data-bubble-send]');
  if(input)input.value='';
  if(sendBtn)sendBtn.disabled=true;
  try{
   const history=messages.slice(-40,-1).map(m=>({role:m.role==='user'?'user':'assistant',text:m.role==='assistant'&&m.context_note?`${m.text}\n[Contexto: ${m.context_note}]`:m.text}));
   const id=crypto.randomUUID();
   let res,lastNetErr=null;
   const askWithTimeout=()=>Promise.race([ask(sendText,history,attachments,activeMode,owner,id,privateChat),new Promise((_,rej)=>setTimeout(()=>rej(Error('Tiempo de espera agotado (timed out)')),150000))]);
   for(let attempt=0;attempt<2;attempt++){
    try{
     if(revision!==threadRevision)return;
     res=await askWithTimeout();
     if(revision!==threadRevision)return;
     lastNetErr=null;break;
    }catch(err){
     if(revision!==threadRevision)return;
     lastNetErr=err;
     const msg=String(err?.message||err||'');
     const isTimeout=/timed out|timeout|tiempo de espera agotado/i.test(msg);
     if(err?.code||attempt===1||isTimeout||!/\b(502|503|504)\b/.test(msg))throw err;
     if(subEl)subEl.textContent='Cambiando a servidor de respaldo…';
     await new Promise(r=>setTimeout(r,700));
    }
   }
   if(lastNetErr)throw lastNetErr;
   const reply=String(res?.reply||'').trim()||'Totus IA no devolvió una respuesta. Comprueba la conexión en Zona IA y vuelve a pedirme la consulta.';
   const contextNote=String(res?.context_note||'').trim().slice(0,1500);
   const filesOut=Array.isArray(res?.files)?res.files:[];
   messages.push({role:'assistant',text:reply,recovery:res?.recovery||null,...(contextNote?{context_note:contextNote}:{}),imageUrl:res?.imageUrl||null,imageName:res?.imageName||null,files:filesOut});
   if(res?.thread)useServerThread(res.thread);
   else persistThread();
   renderMessages();
   if(res?.budget_warning===true){
    messages.push({role:'notice',text:'El uso de IA se acerca al límite configurado.'});
    renderMessages();
   }
   void speak(reply);
   if(res?.navigate&&typeof onNavigate==='function')setTimeout(()=>{if(revision===threadRevision)onNavigate(res.navigate);},220);
   if(config.capabilities.products!==false&&res?.ui_action?.type==='product_create'){
    setTimeout(async()=>{
     for(let i=0;i<24&&typeof window.totusOpenProductCreateModal!=='function';i++)await new Promise(r=>setTimeout(r,150));
     if(revision===threadRevision&&typeof window.totusOpenProductCreateModal==='function'){
      const url=res.ui_action.url||'';
      await window.totusOpenProductCreateModal({startImport:Boolean(url),initialImportUrl:url,initialDraft:res.ui_action.draft||null,onImportReview:data=>{
       const summary=formatProductImportPrice(data);
       if(!summary||revision!==threadRevision)return;
       messages.push({role:'notice',text:summary});
       renderMessages();
      }});
      if(url&&revision===threadRevision)document.querySelector('#totusOdooProductModal [data-odoo-action="import-url"]')?.click();
     }
    },380);
   }
   busy=false;
   fab?.classList.remove('is-working');
   const stDone=config.bubble.mascot_style||'cat_real';
   if(stDone==='chico_gafas'||stDone==='chica_rock'){
    triggerPetAntic('idea');
   }else if(stDone==='cat_real'){
    triggerPetAntic('snack');
   }else{
    setMascotPose('idle');
   }
  }catch(e){
   if(revision===threadRevision){
    const err=e?.message||String(e);
    messages.push({role:'error',text:e?.recovery?err:'No pude completar la consulta: '+err,recovery:e?.recovery||null});
    renderMessages();
   }
  }finally{
   if(revision===threadRevision){
    busy=false;
    fab?.classList.remove('is-working');
    const stFin=config.bubble.mascot_style||'cat_real';
    if(!fab?.classList.contains('pet-idea')&&!fab?.classList.contains('pet-snack'))setMascotPose((stFin==='chico_gafas'||stFin==='chica_rock')?'think':'idle');
    if(wp)wp.hidden=true;
    if(subEl&&!subEl.dataset.voiceNotice)subEl.textContent='Secretaria IA · En línea';
    if(sendBtn)sendBtn.disabled=false;
    resetIdleTimer();
    input?.focus();
   }
  }
 }

 function toggleVoiceInput(){
  const revision=threadRevision;
  if(!threadOwner)return;
  const SpeechRec=window.SpeechRecognition||window.webkitSpeechRecognition;
  const mic=panel?.querySelector('[data-bubble-mic]');
  const voiceBar=panel?.querySelector('[data-bubble-voice-bar]');
  if(!SpeechRec){
   messages.push({role:'error',text:'Tu navegador no soporta dictado por voz. Usa Chrome o Edge en escritorio/Android.'});
   renderMessages();return;
  }
  if(listening&&recognition){recognition.stop();return;}
  stopVoice();
  const input=panel?.querySelector('[data-bubble-input]');
  const prefix=input?.value?input.value.trim()+' ':'';
  let finalText='';
  recognition=new SpeechRec();
  recognition.lang='es-ES';
  recognition.interimResults=true;
  recognition.maxAlternatives=1;
  listening=true;
  mic?.classList.add('listening');
  if(voiceBar)voiceBar.hidden=false;
  recognition.onresult=e=>{
   if(revision!==threadRevision)return;
   let interim='';
   for(let i=e.resultIndex;i<e.results.length;i++){
    const chunk=e.results[i]?.[0]?.transcript||'';
    if(e.results[i].isFinal)finalText+=(finalText?' ':'')+chunk.trim();
    else interim+=chunk;
   }
   if(input)input.value=(prefix+finalText+(interim?' '+interim:'')).trim();
  };
  recognition.onend=()=>{
   if(revision!==threadRevision)return;
   listening=false;mic?.classList.remove('listening');
   if(voiceBar)voiceBar.hidden=true;
   const textToSend=(input?.value||'').trim();
   if(finalText.trim()&&textToSend&&!busy){
    void sendPrompt(textToSend);
   }
  };
  recognition.onerror=err=>{
   if(revision!==threadRevision)return;
   listening=false;mic?.classList.remove('listening');
   if(voiceBar)voiceBar.hidden=true;
   if(err?.error==='not-allowed'||err?.error==='service-not-allowed'){
    messages.push({role:'error',text:'Permiso de micrófono bloqueado. Actívalo en el candado de la barra de direcciones para dictar órdenes.'});
    renderMessages();
   }
  };
  recognition.start();
 }

 function ensureMounted(){
  if(root)return;
  root=document.createElement('div');
  root.className='totus-ai-bubble-root';
  root.innerHTML=`
   <button type="button" data-bubble-restore hidden aria-label="Mostrar mascota Totus IA" title="Volver a activar la mascota en la interfaz" style="position:fixed;right:14px;bottom:14px;z-index:840;padding:6px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:600;box-shadow:0 4px 14px rgba(15,23,42,.12);cursor:pointer">✨ Activar mascota</button>
   <button type="button" class="totus-ai-bubble-fab" data-bubble-fab aria-label="Abrir asistenta IA">
    <span class="totus-ai-bubble-working-pill" data-bubble-working hidden>Trabajando…</span>
    <span class="totus-ai-pet-emote" data-pet-emote hidden></span>
    <span class="totus-ai-bubble-zzz" aria-hidden="true">💤</span>
    <span class="totus-ai-smoke-plume" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="totus-ai-mascot" data-bubble-mascot></span>
    <span class="totus-ai-floor-shadow" data-floor-shadow aria-hidden="true"></span>
    <span class="totus-ai-bubble-tip" data-bubble-label>Totus IA</span>
    <span class="totus-ai-bubble-badge" data-bubble-badge hidden>0</span>
   </button>
   <section class="totus-ai-bubble-panel" data-bubble-panel hidden aria-label="Asistenta Totus IA">
    <div class="totus-ai-resize totus-ai-resize-n" data-resize="n"></div>
    <div class="totus-ai-resize totus-ai-resize-s" data-resize="s"></div>
    <div class="totus-ai-resize totus-ai-resize-e" data-resize="e"></div>
    <div class="totus-ai-resize totus-ai-resize-w" data-resize="w"></div>
    <div class="totus-ai-resize totus-ai-resize-nw" data-resize="nw"></div>
    <div class="totus-ai-resize totus-ai-resize-ne" data-resize="ne"></div>
    <div class="totus-ai-resize totus-ai-resize-sw" data-resize="sw"></div>
    <div class="totus-ai-resize totus-ai-resize-se" data-resize="se"></div>
    <header class="totus-ai-bubble-head">
     <div class="totus-ai-bubble-head-left">
      <span class="totus-ai-mascot" data-bubble-mascot></span>
    <span class="totus-ai-floor-shadow" data-floor-shadow aria-hidden="true"></span>
      <div class="totus-ai-bubble-head-title">
       <strong data-bubble-title>Totus IA</strong>
       <span data-bubble-subtitle>Secretaria IA · En línea</span>
      </div>
     </div>
     <div class="totus-ai-bubble-head-actions">
      <button type="button" class="totus-ai-bubble-icon-btn" data-bubble-antic title="Hacer una gracia">🎭</button>
      <button type="button" class="totus-ai-bubble-icon-btn" data-bubble-voice aria-pressed="false" title="Estado de voz (configurable en Zona IA)">🔇 Voz</button>
      <button type="button" class="totus-ai-bubble-icon-btn" data-bubble-clear title="Limpiar toda la conversación">🧹</button>
      <button type="button" class="totus-ai-bubble-icon-btn" data-bubble-zone title="Ajustes de la mascota" aria-label="Ajustes de la mascota">⚙</button>
      <button type="button" class="totus-ai-bubble-icon-btn" data-bubble-close title="Cerrar">✕</button>
     </div>
    </header>
    <div class="totus-ai-bubble-base-tabs" role="tablist" aria-label="Base de operaciones">
     ${BASE_TABS.map(([id,label])=>'<button class="totus-ai-bubble-mode" type="button" role="tab" data-bubble-base="'+id+'" aria-selected="'+(id===baseTab)+'">'+label+'</button>').join('')}
    </div>
    <div class="totus-ai-bubble-ops" data-bubble-ops hidden></div>
    <div class="totus-ai-bubble-modes" data-bubble-modes></div>
    <div class="totus-ai-bubble-alerts" data-bubble-alerts hidden></div>
    <div class="totus-ai-bubble-chips" data-bubble-chips></div>
    <div class="totus-ai-bubble-messages" data-bubble-messages></div>
    <div class="totus-ai-bubble-att-bar" data-bubble-att-bar hidden></div>
    <div class="totus-ai-bubble-voice-bar" data-bubble-voice-bar hidden><span><span class="totus-ai-bubble-voice-dot"></span>Escuchando en español… habla ahora</span><button type="button" class="btn secondary" data-bubble-mic>Detener</button></div>
    <form class="totus-ai-bubble-form" data-bubble-form>
     <input type="file" data-bubble-file hidden multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.txt,.xlsx">
     <button type="button" class="btn secondary" data-bubble-attach title="Adjuntar factura, albarán o imagen">📎</button>
     <textarea data-bubble-input rows="1" placeholder="Pídeme cualquier tarea o pega una URL…"></textarea>
     ${(window.SpeechRecognition||window.webkitSpeechRecognition)?'<button type="button" class="btn secondary totus-ai-bubble-mic" data-bubble-mic title="Hablar por micrófono">🎙</button>':''}
     <button type="submit" class="btn primary" data-bubble-send>Enviar</button>
    </form>
   </section>`;
  document.body.appendChild(root);
  fab=root.querySelector('[data-bubble-fab]');
  panel=root.querySelector('[data-bubble-panel]');

  let drag=null,suppressClick=false;
  fab.addEventListener('pointerdown',e=>{
   if(e.button!==0||compactLauncher()||dockedLauncher())return;
   resetIdleTimer();
   const rect=fab.getBoundingClientRect();
   drag={startX:e.clientX,startY:e.clientY,origX:rect.left,origY:rect.top,moved:false};
   fab.setPointerCapture(e.pointerId);
  });
  fab.addEventListener('pointermove',e=>{
   if(!drag)return;
   const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
   if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;fab.classList.add('dragging');}
   if(drag.moved){
    const pos=clampPos(drag.origX+dx,drag.origY+dy);
    fab.style.left=pos.x+'px';
    fab.style.top=pos.y+'px';
    if(!panel.hidden)positionElements(pos);
   }
  });
  fab.addEventListener('pointerup',e=>{
   if(!drag)return;
   const wasMoved=drag.moved;
   drag=null;
   fab.classList.remove('dragging');
   try{fab.releasePointerCapture(e.pointerId);}catch{}
   if(wasMoved){
    suppressClick=true;
    const rect=fab.getBoundingClientRect();
    savePos({x:rect.left,y:rect.top});
    positionElements();
   }
  });
  fab.addEventListener('click',()=>{
   if(suppressClick){suppressClick=false;return;}
   open=!open;
   panel.hidden=!open;
   resetIdleTimer();
   if(open){privateChat=false;void selectBaseTab('chat');void refreshThread();positionElements();panel.querySelector('[data-bubble-input]')?.focus();}
  });

  panel.addEventListener('pointerdown',e=>{
   const handle=e.target.closest('[data-resize]');
   if(!handle||e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   const dir=handle.dataset.resize,r=panel.getBoundingClientRect();
   const sx=e.clientX,sy=e.clientY;
   const vp=window.visualViewport;
   const vLeft=(vp?.offsetLeft||0)+12,vTop=(vp?.offsetTop||0)+12;
   const vRight=(vp?.offsetLeft||0)+(vp?.width||window.innerWidth)-12;
   const vBottom=(vp?.offsetTop||0)+(vp?.height||window.innerHeight)-12;
   const minW=Math.min(300,vRight-vLeft),minH=Math.min(280,vBottom-vTop);
   resizing=true;
   handle.setPointerCapture(e.pointerId);
   const onMove=ev=>{
    const dx=ev.clientX-sx,dy=ev.clientY-sy;
    let L=r.left,T=r.top,R=r.right,B=r.bottom;
    if(dir.includes('e'))R=Math.min(vRight,Math.max(L+minW,r.right+dx));
    if(dir.includes('w'))L=Math.max(vLeft,Math.min(R-minW,r.left+dx));
    if(dir.includes('s'))B=Math.min(vBottom,Math.max(T+minH,r.bottom+dy));
    if(dir.includes('n'))T=Math.max(vTop,Math.min(B-minH,r.top+dy));
    const nw=Math.min(960,R-L),nh=Math.min(1000,B-T);
    if(dir.includes('w'))L=R-nw;
    if(dir.includes('n'))T=B-nh;
    setPanelPosition(L,T);
    panel.style.width=nw+'px';panel.style.height=nh+'px';
    panel.style.maxWidth=nw+'px';panel.style.maxHeight=nh+'px';
   };
   const onUp=()=>{
    resizing=false;
    handle.removeEventListener('pointermove',onMove);
    handle.removeEventListener('pointerup',onUp);
    handle.removeEventListener('pointercancel',onUp);
    savePanelSize({w:Math.round(panel.offsetWidth),h:Math.round(panel.offsetHeight)});
   };
   handle.addEventListener('pointermove',onMove);
   handle.addEventListener('pointerup',onUp);
   handle.addEventListener('pointercancel',onUp);
  });

  panel.addEventListener('dragover',e=>{e.preventDefault();panel.classList.add('drag-over');});
  panel.addEventListener('dragleave',()=>panel.classList.remove('drag-over'));
  panel.addEventListener('drop',e=>{
   e.preventDefault();panel.classList.remove('drag-over');
   if(e.dataTransfer?.files?.length)void addFiles(e.dataTransfer.files);
  });

  const fileInput=panel.querySelector('[data-bubble-file]');
  fileInput.addEventListener('change',e=>{if(e.target.files?.length)void addFiles(e.target.files);e.target.value='';});

  panel.addEventListener('input',e=>{
   const t=e.target;
   if(t.matches?.('[data-ms-field="mascot_size"]')){
    const val=Math.min(200,Math.max(80,Math.round(Number(t.value)||128)));
    const out=panel.querySelector('[data-ms-size-val]');
    if(out)out.textContent=String(val);
    config.bubble.mascot_size=val;
    root?.style.setProperty('--ai-mascot-size',val+'px');
    positionElements();
   }else if(t.matches?.('[data-ms-field="voice_rate"]')){
    const out=panel.querySelector('[data-ms-rate-val]');
    if(out)out.textContent=(Number(t.value)||1).toFixed(2);
   }else if(t.matches?.('[data-ms-field="mascot_outfit"]')){
    config.bubble.mascot_outfit=t.value||'auto';
    setMascotPose(curPose);
   }else if(t.matches?.('[data-ms-field="mascot_style"]')){
    const box=panel.querySelector('[data-ms-schedules-box]');
    if(box)box.innerHTML=renderMascotSchedulesMarkup(t.value||'cat_real',config.bubble?.mascot_schedules);
   }
  });

  panel.addEventListener('click',async e=>{
   resetIdleTimer();
   if(e.target.closest('[data-bubble-close]')){if(baseTab==='mascot'){const restored=normalizeAiZoneConfig({...zoneConfig,bubble:{...zoneConfig.bubble,...personalMascot()}});if(config.bubble.mascot_size!==restored.bubble.mascot_size){config.bubble.mascot_size=restored.bubble.mascot_size;root?.style.setProperty('--ai-mascot-size',config.bubble.mascot_size+'px');positionElements();}}open=false;panel.hidden=true;stopVoice();resetIdleTimer();return;}
   if(e.target.closest('[data-bubble-restore]')){
    const owner=threadOwner,stamp=threadRevision;
    setMascotHiddenLocal(owner,false);
    if(config.bubble)config.bubble.mascot_enabled=true;
    applyMascotVisibility();
    if(mascotStore&&owner){
     const merged={...extractMascotSettings(config),mascot_enabled:true};
     void mascotLoading.then(()=>mascotStore(owner,merged,mascotPreferences.revision)).then(saved=>{
      if(owner===threadOwner&&stamp===threadRevision){mascotPreferences=saved;updateConfig(zoneConfig);}
     }).catch(()=>{});
    }
    return;
   }
   if(e.target.closest('[data-bubble-voice]')){if(activeAudio){stopVoice();showVoiceNotice('Audio detenido.');}else if(!config.bubble.voice_enabled){showVoiceNotice('Activa la voz en Ajustes de la mascota (⚙).');}return;}
   try{if(await handleBaseAction(e.target))return;}catch(error){showVoiceNotice(String(error?.message||error));return;}
   if(e.target.closest('[data-bubble-clear]')){if(!messages.length||window.confirm('¿Limpiar toda la conversación del chat?')){void editThread(null);}return;}
   if(e.target.closest('[data-bubble-antic]')){triggerPetAntic();return;}
   if(e.target.closest('[data-bubble-mic]')){toggleVoiceInput();return;}
   const retry=e.target.closest('[data-msg-retry]');
   if(retry){
    const prompt=messages[Number(retry.dataset.msgRetry)]?.recovery?.retryPrompt;
    if(prompt&&!busy&&!pendingFiles.length)void sendPrompt(prompt);
    return;
   }
   const route=e.target.closest('[data-msg-recovery-route]');
   if(route){
    const target=messages[Number(route.dataset.msgRecoveryRoute)]?.recovery?.route;
    if(['zona_ia','apis','productos'].includes(target))onNavigate(target);
    return;
   }
   const delBtn=e.target.closest('[data-msg-del]');
   if(delBtn){const i=Number(delBtn.dataset.msgDel);if(Number.isInteger(i)&&i>=0&&i<messages.length){void editThread(i);}return;}
   const spkBtn=e.target.closest('[data-msg-speak]');
   if(spkBtn){const m=messages[Number(spkBtn.dataset.msgSpeak)];if(m?.text)void speak(m.text);return;}
   if(e.target.closest('[data-bubble-attach]')){fileInput.click();return;}
   const modeBtn=e.target.closest('[data-bubble-mode]');
   if(modeBtn){activeMode=modeBtn.dataset.bubbleMode||'general';renderModes();return;}
   const rmBtn=e.target.closest('[data-att-rm]');
   if(rmBtn){pendingFiles.splice(Number(rmBtn.dataset.attRm),1);renderAttachments();return;}
   if(e.target.closest('[data-att-nobg]')&&config.capabilities.products!==false){
    const imgFile=pendingFiles.find(f=>f.mime.startsWith('image/'));
    if(!imgFile)return;
    try{
     const pngUrl=await removeUniformBgCanvas(imgFile.dataUrl);
     messages.push({role:'assistant',text:`He quitado el fondo de "${imgFile.name}". Aquí la tienes lista en PNG transparente:`,imageUrl:pngUrl,imageName:imgFile.name.replace(/\.[^.]+$/,'')+'-sin-fondo.png'});
     pendingFiles=pendingFiles.filter(f=>f!==imgFile);
     renderAttachments();renderMessages();
    }catch(err){messages.push({role:'error',text:err.message});renderMessages();}
    return;
   }
   const chip=e.target.closest('[data-bubble-chip]');
   if(chip){
    const q=(config.bubble.quick_actions||[])[Number(chip.dataset.bubbleChip)];
    if(!q)return;
    const input=panel.querySelector('[data-bubble-input]');
    if(/[: ]\s*$/.test(q.prompt)){if(input){input.value=q.prompt;input.focus();}}
    else void sendPrompt(q.prompt);
   }
  });

  const form=panel.querySelector('[data-bubble-form]');
  form.addEventListener('submit',e=>{
   e.preventDefault();
   const input=panel.querySelector('[data-bubble-input]');
   void sendPrompt(input?.value||'');
  });
  panel.querySelector('[data-bubble-input]').addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void sendPrompt(e.currentTarget.value);}
  });
  let rafId=null,roamTimer=null,dragging=false,hovered=false;
  let curTilt=0,velTilt=0,targetTilt=0,curYaw=0,targetYaw=0,curLeanX=0,targetLeanX=0,walkTargetX=null,walkReturnX=null,walkFacing=1;
  let squash=0,velSquash=0;
  fab._triggerSquash=(amt=0.1)=>{velSquash+=amt;};
  fab._stopWalk=()=>{walkTargetX=null;walkReturnX=null;};
  fab._triggerWalkDemo=()=>{
   if(compactLauncher()||dockedLauncher())return;
   const rect=fab.getBoundingClientRect();
   const dir=rect.left>window.innerWidth*0.5?-1:1;
   const clamped=clampPos(rect.left+dir*130,rect.top);
   walkReturnX=rect.left;
   walkTargetX=clamped.x;
   const st=config.bubble.mascot_style||'cat_real';
   walkFacing=st==='chico_gafas'?(clamped.x<rect.left?1:-1):(clamped.x<rect.left?-1:1);
  };
  fab.addEventListener('pointerenter',()=>{hovered=true;velSquash+=0.07;resetIdleTimer();});
  fab.addEventListener('pointerleave',()=>{hovered=false;});

  const scheduleRoam=()=>{
   clearTimeout(roamTimer);
   roamTimer=setTimeout(()=>{
    const style=config.bubble.mascot_style||'cat_real';
    if(!compactLauncher()&&!dockedLauncher()&&!document.querySelector('[data-ai-zone]')&&!SEATED_MASCOTS.has(style)&&!open&&!busy&&!dragging&&fab&&!root?.hidden){
     const rect=fab.getBoundingClientRect();
     const delta=(Math.random()>.5?1:-1)*(65+Math.random()*95);
     const clamped=clampPos(rect.left+delta,rect.top);
     if(Math.abs(clamped.x-rect.left)>20){
      walkTargetX=clamped.x;
      const st=config.bubble.mascot_style||'cat_real';
      walkFacing=st==='chico_gafas'?(clamped.x<rect.left?1:-1):(clamped.x<rect.left?-1:1);
     }
    }
    scheduleRoam();
   },10000+Math.floor(Math.random()*7000));
  };

  const tickPhysics=now=>{
   rafId=requestAnimationFrame(tickPhysics);
   if(!fab||root?.hidden)return;
   const t=now*0.001;
   const mascot=fab.querySelector('.totus-ai-mascot');
   const shadow=fab.querySelector('[data-floor-shadow]');
   if(!mascot)return;

   let walkBob=0,walkTilt=0;
   if(walkTargetX!==null&&(!open||fab.classList.contains('pet-walk'))&&!busy&&!dragging){
    const curX=parseFloat(fab.style.left)||fab.getBoundingClientRect().left;
    const diff=walkTargetX-curX;
    if(Math.abs(diff)<2.5){
     fab.style.left=walkTargetX+'px';
     if(fab.classList.contains('pet-walk')&&walkReturnX!==null&&Math.abs(walkReturnX-walkTargetX)>10){
      const nextX=walkReturnX;
      walkReturnX=walkTargetX;
      walkTargetX=nextX;
      const stTurn=config.bubble.mascot_style||'cat_real';
      walkFacing=stTurn==='chico_gafas'?(nextX<parseFloat(fab.style.left)?1:-1):(nextX<parseFloat(fab.style.left)?-1:1);
     }else{
      walkTargetX=null;walkReturnX=null;
      velSquash+=0.08;
      const stEnd=config.bubble.mascot_style||'cat_real';
      setMascotPose((stEnd==='chico_gafas'||stEnd==='chica_rock')?'think':'idle');
     }
    }else{
     const step=Math.sign(diff)*Math.min(Math.abs(diff),0.95);
     fab.style.left=(curX+step)+'px';
     const stWalk=config.bubble.mascot_style||'cat_real';
     if(stWalk==='cat_real'){
      walkFacing=diff>0?1:-1;
      walkBob=0;
      walkTilt=0;
      const wSeq=['walk1','walk2','walk3','walk2'];
      const p=(t*5.4)%wSeq.length;
      const i=Math.floor(p),f=p-i;
      const u=f>0.22?(f-0.22)/0.78:0;
      setBlendedPose(wSeq[i],wSeq[(i+1)%wSeq.length],u*u*(3-2*u));
     }else if(stWalk==='chico_gafas'||stWalk==='chica_rock'){
      walkFacing=stWalk==='chico_gafas'?(diff<0?1:-1):(diff>0?1:-1);
      walkBob=-Math.abs(Math.sin(t*4.6))*1.8;
      walkTilt=0;
      setBlendedPose('walk'+((Math.floor(t*4.6)%4)+1),null,0);
     }else{
      walkBob=-Math.abs(Math.sin(t*10.5))*6.5;
      walkTilt=Math.sin(t*10.5)*4.2;
      setMascotPose(Math.floor(t*4.5)%2===0?'walk':'idle');
     }
    }
   }

   // Smooth pose crossfade decay & scale interpolation
   if(poseFadeUntil>0){
    const rem=poseFadeUntil-now;
    const op=rem>0?Math.max(0,Math.min(1,rem/180)):0;
    fab.querySelectorAll('.totus-ai-mascot-layer img.blend').forEach(b=>{b.style.opacity=op.toFixed(3);});
    if(rem<=0)poseFadeUntil=0;
   }
   poseScale+=(targetPoseScale-poseScale)*0.35;

   // Spring physics for tilt, 2.5D yaw, and Pixar squash-and-stretch
   velTilt=(velTilt+(targetTilt-curTilt)*0.14)*0.76;
   curTilt+=velTilt;
   curYaw+=(targetYaw-curYaw)*0.12;
   curLeanX+=(targetLeanX-curLeanX)*0.14;
   velSquash=(velSquash+(-squash)*0.22)*0.72;
   squash+=velSquash;

   if(busy&&POSE_MASCOTS.has(config.bubble.mascot_style)){
    const st=config.bubble.mascot_style;
    if(st==='chico_gafas'||st==='chica_rock'||st==='cat_real')setBlendedPose(Math.floor(t*(st==='cat_real'?4.4:2.6))%2===0?'laptop1':'laptop2',null,0);
    else setMascotPose('laptop');
   }
   if(!dragging){
    const breath=Math.sin(t*2.0);
    const sway=Math.sin(t*1.1);
    const upper=mascot.querySelector('.totus-ai-mascot-layer.upper');
    const lower=mascot.querySelector('.totus-ai-mascot-layer.lower');
    const stCur=config.bubble.mascot_style||'cat_real';
    const isDance=fab.classList.contains('pet-dance');
    const isSmoke=fab.classList.contains('pet-smoke');
    const isPeta=fab.classList.contains('pet-peta');
    const isBeer=fab.classList.contains('pet-beer');
    const isBocata=fab.classList.contains('pet-bocata');
    const isKitty=fab.classList.contains('pet-kitty');
    const isSleep=fab.classList.contains('pet-sleep');
    const isLaptop=fab.classList.contains('pet-laptop');
    const isGroom=stCur==='cat_real'&&fab.classList.contains('pet-snack');
    const isCatStretch=stCur==='cat_real'&&fab.classList.contains('pet-stretch');
    const isCatSleep=stCur==='cat_real'&&fab.classList.contains('pet-sleep');

    const blendSeq=(seq,phase,start=0.35)=>{
     const len=seq.length,p=((phase%len)+len)%len,i=Math.floor(p),f=p-i;
     const a=seq[i],b=seq[(i+1)%len];
     if(f<=start||a===b)return setBlendedPose(a,null,0);
     const u=(f-start)/(1-start);
     setBlendedPose(a,b,u*u*(3-2*u));
    };

    let hipX=0,kneeBend=0,upY=0,upRot=0,upX=0,jumpY=0,extraRot=0,extraX=0,sleepLock=false,poseSx=1,poseSy=1;
    if(isDance){
     const st=config.bubble.mascot_style;
     if(st==='chico_gafas'){
      const seq=[1,2,3,4,5,6,7,8,9,9,10,11,12];
      const phase=(t*7.6)%seq.length;
      const idx=Math.floor(phase);
      setBlendedPose('dance'+seq[idx],null,0);
      // Put vertical Hardstyle jump lift on the WHOLE mascot (no waist split!)
      const air=phase>=7&&phase<11?Math.sin(((phase-7)/4)*Math.PI):0;
      jumpY=-air*18-(phase<7?Math.abs(Math.sin(phase*Math.PI))*2.5:0);
      kneeBend=phase>=6&&phase<7.2||phase>=10.5&&phase<11.5?0.025:0;
      hipX=0;upY=0;upX=0;upRot=0;
     }else if(st==='chica_rock'){
      const seq=[1,2,3,4,7,8,1,2,3,4,7,8,5,6,6,7,8];
      const phase=(t*7.8)%seq.length;
      const idx=Math.floor(phase);
      setBlendedPose('dance'+seq[idx],null,0);
      // Long hands-behind-back pasitos (0..11) -> hop & under-leg clap (12..15) -> recovery pasitos (15..16)
      const air=phase>=12&&phase<15.3?Math.sin(((phase-12)/3.3)*Math.PI):0;
      jumpY=-air*11-Math.abs(Math.sin(phase*Math.PI))*1.5;
      kneeBend=0;hipX=0;upX=0;upY=0;upRot=0;
     }else if(st==='cat_real'){
      const dSeq=['dance1','dance2','dance3','dance4','dance3','dance2','dance1','dance6','dance5','dance7','dance6'];
      const phase=(t*6.4)%dSeq.length;
      const curD=dSeq[Math.floor(phase)];
      setBlendedPose(curD,null,0);
      const groove=Math.sin(t*3.2*Math.PI);
      const beatBounce=Math.abs(Math.sin(t*6.4*Math.PI));
      extraX=groove*4.5;
      extraRot=groove*3.5;
      poseSx=1+beatBounce*0.028;
      poseSy=1-beatBounce*0.042;
      jumpY=curD==='dance5'?-7:0;
      hipX=0;upY=0;upX=0;upRot=0;
     }else{
      const beat=t*7.2;
      hipX=Math.sin(beat)*5.5;
      kneeBend=Math.abs(Math.sin(beat))*0.075;
      upX=Math.sin(beat-0.55)*7.5;
      upY=-Math.abs(Math.cos(beat))*5.5;
      upRot=Math.sin(beat-0.55)*6.5;
     }
    }else if(isGroom){
     const gSeq=['groom1','groom2','groom2','groom3','groom4','groom3','groom4','groom5','groom6','groom6'];
     const gPhase=(t*4.4)%gSeq.length;
     const curG=gSeq[Math.floor(gPhase)];
     blendSeq(gSeq,t*4.4,0.72);
     const lickPulse=Math.sin(t*4.4*Math.PI);
     if(curG==='groom1'||curG==='groom2'){
      extraRot=-1.6+lickPulse*0.9;
      jumpY=Math.max(0,lickPulse)*1.2;
     }else if(curG==='groom3'||curG==='groom4'){
      extraRot=1.2+lickPulse*1.4;
      extraX=lickPulse*1.2;
      jumpY=Math.max(0,lickPulse)*0.8;
     }else{
      extraRot=0;jumpY=0;
     }
    }else if(isCatSleep){
     const el=(now-anticStartAt)*0.001;
     if(el<1.4){
      const angle=el*2.5;
      extraX=Math.sin(angle)*14;
      jumpY=(1-Math.cos(angle))*2.2;
      setBlendedPose('curl1',null,0);
     }else if(el<2.4){
      extraX=0;jumpY=0;
      setBlendedPose('curl2',null,0);
     }else if(el<3.4){
      extraX=0;jumpY=0;
      setBlendedPose('curl3',null,0);
     }else if(el<4.5){
      extraX=0;jumpY=0;
      setBlendedPose('curl4',null,0);
     }else{
      walkFacing=1;extraX=0;jumpY=0;extraRot=0;sleepLock=true;
      setBlendedPose('sleep',null,0);
      const em=fab.querySelector('[data-pet-emote]');
      if(em&&!em.hidden)em.textContent='Hecha una bolita...';
      const slowBreath=Math.sin(t*1.35);
      poseSx=1+slowBreath*0.012;
      poseSy=1-slowBreath*0.008;
     }
    }else if(isLaptop){
     const stLap=config.bubble.mascot_style;
     if(stLap==='cat_real'){
      blendSeq(['laptop1','laptop2'],t*3.2,0.35);
     }else if(stLap==='chico_gafas'||stLap==='chica_rock'){
      setBlendedPose(Math.floor(t*2.6)%2===0?'laptop1':'laptop2',null,0);
     }
     upY=breath*0.6;
    }else if(isSmoke){
     hipX=Math.sin(t*1.3)*1.8;
     upY=breath*1.2;
     upRot=Math.sin(t*1.6)*1.8;
    }else if(isPeta){
     if(config.bubble.mascot_style==='chico_gafas'){
      const pSeq=['peta1','peta3','peta2','peta2'];
      const pPose=pSeq[Math.floor(t*0.48)%pSeq.length];
      setBlendedPose(pPose,null,0);
      fab.classList.toggle('is-exhaling',pPose==='peta2');
     }
     upY=breath*1.1;
     upRot=Math.sin(t*1.1)*1.1;
    }else if(isBeer){
     if(config.bubble.mascot_style==='chico_gafas'){
      const bDrink=['beer1','beer1','beer2','beer1'];
      setBlendedPose(bDrink[Math.floor(t*0.85)%bDrink.length],null,0);
     }
     upY=breath*1.0;
     upRot=Math.sin(t*1.1)*1.0;
    }else if(isBocata){
     const stBoc=config.bubble.mascot_style;
     if(stBoc==='chico_gafas'){
      const bSeq=['bocata1','bocata2','bocata3','bocata4','bocata3'];
      const bCur=bSeq[Math.floor(t*3.0)%bSeq.length];
      setBlendedPose(bCur,null,0);
      if(bCur==='bocata3')poseSy=1+Math.sin(t*16)*0.008;
     }else if(stBoc==='chica_rock'){
      setBlendedPose(Math.floor(t*1.9)%2===0?'bocata1':'bocata2',null,0);
     }
     upY=breath*0.6;
     upRot=0;
    }else if(isKitty){
     if(config.bubble.mascot_style==='chica_rock'||config.bubble.mascot_style==='chico_gafas'){
      setBlendedPose(Math.floor(t*1.4)%2===0?'kitty1':'kitty2',null,0);
     }
     upY=breath*0.6;
    }else if(isSleep){
     upY=Math.sin(t*1.2)*2.2;
     upRot=Math.sin(t*0.9)*1.4;
    }else if(stCur==='cat_real'&&!busy&&walkTargetX===null){
     blendSeq(['boss1','boss1','boss2','boss3','boss2','boss1','boss4','boss1'],t*1.35,0.62);
     upY=breath*0.6+(hovered?-2:0);
     upRot=curTilt*0.15;
     upX=curLeanX*0.15;
    }else{
     hipX=walkBob?Math.sin(t*10.5)*2.5:0;
     kneeBend=walkBob?Math.abs(Math.sin(t*10.5))*0.045:0;
     upY=breath*1.6+(hovered?-2:0);
     upRot=curTilt*0.55+sway*1.1;
     upX=curLeanX*0.55;
    }

    const prevPoseScale=parseFloat(fab.style.getPropertyValue('--ai-pose-scale'))||1;
    fab.style.setProperty('--ai-pose-scale',poseScale.toFixed(3));
    if(panel&&!panel.hidden&&Math.abs(poseScale-prevPoseScale)>0.02)positionElements();
    if(upper&&lower){
     const sx=(1+squash)*walkFacing;
     const sy=1-squash*0.8;
     mascot.style.transform=`perspective(600px) translate3d(0,${(walkBob+jumpY).toFixed(2)}px,0) rotateY(${(curYaw*0.65).toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
     lower.style.transform=`translate3d(${hipX.toFixed(2)}px,0,0) scale(${(1+kneeBend*0.45).toFixed(3)},${(1-kneeBend).toFixed(3)})`;
     upper.style.transform=`translate3d(${(hipX*0.7+upX).toFixed(2)}px,${upY.toFixed(2)}px,0) rotate(${upRot.toFixed(2)}deg) scale(${(1-breath*0.01).toFixed(3)},${(1+breath*0.016).toFixed(3)})`;
    }else{
     const seated=isBocata||isLaptop||busy||isKitty||isSleep;
     const bMul=(sleepLock||seated)?0:1;
     const leanAmt=sleepLock?0:(stCur==='cat_real'?curLeanX*0.18:curLeanX*(seated?0.12:0.35));
     const yawAmt=sleepLock?0:(stCur==='cat_real'?curYaw*0.16:curYaw*(seated?0.15:0.45));
     const sx=(1-breath*0.005*bMul+squash*bMul)*poseSx*walkFacing;
     const sy=(1+breath*0.009*bMul-squash*0.82*bMul+(hovered&&!sleepLock&&!seated?0.02:0))*poseSy;
     const ty=walkBob+jumpY+(hovered&&!sleepLock&&!seated?-2:0);
     const rot=(sleepLock||seated)?0:isDance?extraRot:((stCur==='cat_real'?curTilt*0.12:curTilt*0.3)+walkTilt+extraRot+(isSmoke?Math.sin(t*1.35)*1.4:sway*0.4));
     mascot.style.transform=`perspective(650px) translate3d(${(leanAmt+extraX).toFixed(2)}px,${ty.toFixed(2)}px,0) rotateY(${yawAmt.toFixed(1)}deg) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    }
    if(shadow){
     const shScale=Math.max(0.65,1+(walkBob-Math.abs(upY)*0.3)*0.02);
     shadow.style.transform=`translateX(${(hipX*0.5).toFixed(1)}px) translateX(-50%) scale(${shScale.toFixed(3)},1)`;
     shadow.style.opacity=String(Math.max(0.35,0.92+walkBob*0.04));
    }
   }
  };
  rafId=requestAnimationFrame(tickPhysics);

  const onCursorMove=e=>{
   if(!fab||root?.hidden)return;
   const rect=fab.getBoundingClientRect();
   const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
   const dx=e.clientX-cx,dy=e.clientY-cy;
   const dist=Math.hypot(dx,dy)||1;
   if(dist<200){resetIdleTimer();if(!fab.classList.contains('pet-walk'))walkTargetX=null;}
   targetTilt=Math.max(-8,Math.min(8,(dx/window.innerWidth)*18));
   targetYaw=Math.max(-18,Math.min(18,(dx/Math.max(200,window.innerWidth*0.4))*18));
   targetLeanX=(dx/dist)*Math.min(6,dist/40);
   if(dist<260&&!walkTargetX&&!SEATED_MASCOTS.has(config.bubble.mascot_style)&&!(config.bubble.mascot_style==='cat_real'&&(fab.classList.contains('pet-snack')||fab.classList.contains('pet-sleep')||fab.classList.contains('pet-stretch')||fab.classList.contains('pet-laptop'))))walkFacing=dx<-18?-1:dx>18?1:walkFacing;
  };
  let scrollFrame=0;
  const onPageScroll=()=>{
   if(scrollFrame)return;
   scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;fab?._stopWalk?.();positionElements();});
  };
  window.addEventListener('pointermove',onCursorMove,{passive:true});
  const reposition=()=>{fab?._stopWalk?.();positionElements();};
  window.addEventListener('resize',reposition);
  window.visualViewport?.addEventListener('resize',reposition);
  window.visualViewport?.addEventListener('scroll',reposition);
  const panelObserver=new ResizeObserver(reposition);
  panelObserver.observe(panel);
  window.addEventListener('scroll',onPageScroll,{capture:true,passive:true});
  resetIdleTimer();
  scheduleNextAntic();
  scheduleRoam();
  fab._cleanupPhysics=()=>{cancelAnimationFrame(rafId);cancelAnimationFrame(scrollFrame);clearTimeout(roamTimer);window.removeEventListener('scroll',onPageScroll,true);panelObserver.disconnect();window.removeEventListener('resize',reposition);window.visualViewport?.removeEventListener('resize',reposition);window.visualViewport?.removeEventListener('scroll',reposition);};
  if(loadThread&&threadOwner&&!threadLoadedRemote){
   threadLoadedRemote=true;
   void refreshThread();
  }
 }

 function updateConfig(nextConfig){
  if(!threadOwner)return;
  const previous=config.bubble;
  zoneConfig=normalizeAiZoneConfig(nextConfig);
  config=normalizeAiZoneConfig({...zoneConfig,bubble:{...zoneConfig.bubble,...personalMascot()}});
  const bubble=config.bubble;
  if(!bubble.voice_enabled||bubble.voice_name!==previous.voice_name||bubble.voice_rate!==previous.voice_rate)stopVoice();
  if(!bubble.enabled){
   if(root){
    root.hidden=!privateChat||!open;
    fab.hidden=true;
    if(!privateChat){open=false;panel.hidden=true;stopVoice();}
   }
   if(typeof window!=='undefined')delete window.totusOpenAiBubble;
   renderPanelContent();
   return;
  }
  ensureMounted();
  root.hidden=false;
  fab.hidden=false;
  renderPanelContent();
  if(typeof window!=='undefined'){
   window.totusOpenAiBubble=(promptText,mode='general')=>{
    ensureMounted();root.hidden=false;privateChat=false;activeMode=mode;open=true;panel.hidden=false;void selectBaseTab('chat');renderModes();positionElements();
    void refreshThread();
    if(promptText)void sendPrompt(promptText);
   };
  }
 }

 function setAlerts(nextAlerts){
  alerts=Array.isArray(nextAlerts)?nextAlerts.filter(a=>a&&a.text):[];
  if(root)renderAlerts();
 }

 function destroy(){
  taskCalendar?.reset();
  threadRevision++;
  operationsStamp++;
  operationBusy=false;
  baseTab='chat';noteSection='notas';
  threadOwner=null;
  mascotPreferences={config:{},revision:0};mascotLoading=null;
  config=normalizeAiZoneConfig(null);
  threadLoadedRemote=false;
  serverRevision=null;
  privateChat=false;
  busy=false;
  if(typeof window!=='undefined')delete window.totusOpenAiBubble;
  fab?._cleanupPhysics?.();
  clearTimeout(idleTimer);clearTimeout(anticTimer);clearTimeout(anticClearTimer);
  stopVoice();
  if(recognition&&listening)try{recognition.stop();}catch{}
  recognition=null;listening=false;
  root?.remove();root=null;fab=null;panel=null;open=false;messages=[];alerts=[];pendingFiles=[];
 }

 return {updateConfig,setAlerts,resetPosition,reposition:()=>positionElements(),setThreadOwner,destroy,openPrivateChat,refreshThread};
}
