import {esc} from './utils.js?v=9384bc76268e1f0bdb6cb2c769975feb8d93300e';
import {PIPER_VOICES, speakPiper, playPiperAudio} from './piper-tts.js?v=9384bc76268e1f0bdb6cb2c769975feb8d93300e';

const CAPABILITY_ITEMS=[
 {key:'products',label:'Productos y búsqueda inteligente',desc:'Crear/editar fichas y buscar productos por descripción aproximada, sabor o demo.'},
 {key:'expenses',label:'Gastos y facturas',desc:'Registrar gastos, líneas fiscales y adjuntar PDFs originales.'},
 {key:'receipts',label:'Recepciones y cotejos',desc:'Cotejar facturas de proveedor con entradas de almacén/PrestaShop buscando fallos.'},
 {key:'cash_closing',label:'Consulta y revisión de cajas',desc:'Consultar cierres diarios, cajones y diferencias por tienda.'},
 {key:'reports',label:'Informes y diarios Excel',desc:'Generar resúmenes de periodo y diarios mensuales en Excel.'},
 {key:'queues',label:'Colas de sincronización',desc:'Detectar pedidos o productos atascados en cola y reintentar envíos.'},
 {key:'help',label:'Ayuda de TotusCentral',desc:'Explicar paso a paso cómo usar cualquier módulo o flujo de la aplicación.'}
];

export const DEFAULT_AI_ZONE_CONFIG={
 identity_name:'Totus IA',
 model:'gemini-2.5-flash',
 character:'Cercano, claro, resolutivo y preciso. Habla siempre en español de España y va al grano sin rodeos.',
 role:'Asistente operativo de TotusCentral para productos, gastos, facturación, cotejos, cajas, colas de sincronización y ayuda al equipo.',
 rules:'- Nunca inventes importes, fechas, referencias ni resultados.\n- No borres registros ni cambies permisos sin petición expresa.\n- Si un dato no aparece tras consultar, dilo claramente.\n- Antes de aprobar pagos o gastos definitivos, deja constancia para revisión.',
 tasks:'- Buscar productos por descripción aproximada, sabor, demo, referencia o EAN.\n- Crear y completar fichas de producto.\n- Registrar gastos y facturas adjuntas.\n- Cotejar albaranes/facturas con entradas de almacén buscando fallos.\n- Consultar cajas diarias y revisar colas de sincronización atascadas.\n- Explicar cómo usar cualquier módulo de TotusCentral.',
 capabilities:{products:true,expenses:true,receipts:true,cash_closing:true,reports:true,queues:true,help:true},
 budget:{
  daily_call_limit:300,
  daily_budget_eur:2.00,
  monthly_budget_eur:25.00,
  warn_at_pct:80,
  stop_on_limit:true
 },
 bubble:{
  enabled:true,
  position:'bottom-right',
  mascot_style:'cat_real',
  mascot_size:128,
  label:'Totus IA',
  accent:'#2563eb',
  proactive_alerts:true,
  voice_enabled:false,
  voice_name:'piper:female',
  voice_rate:1.0,
  voice_pitch:1.0,
  quick_actions:[
   {label:'Buscar producto',prompt:'Busca un producto por descripción o demo: '},
   {label:'Consultar cajas',prompt:'¿Cómo están las cajas de hoy?'},
   {label:'Revisar colas',prompt:'Comprueba si hay pedidos o productos atascados en la cola de sincronización.'},
   {label:'¿Cómo se hace...?',prompt:'Explícame paso a paso cómo hacer '}
  ]
 }
};

export function normalizeAiZoneConfig(raw){
 const src=raw&&typeof raw==='object'?raw:{};
 const def=DEFAULT_AI_ZONE_CONFIG;
 const bubble=src.bubble&&typeof src.bubble==='object'?src.bubble:{};
 const quick=Array.isArray(bubble.quick_actions)&&bubble.quick_actions.length
  ?bubble.quick_actions.slice(0,6).map(q=>({label:String(q?.label||'').trim().slice(0,40),prompt:String(q?.prompt||'').trim().slice(0,240)})).filter(q=>q.label&&q.prompt)
  :def.bubble.quick_actions;
 return {
  identity_name:String(src.identity_name||def.identity_name).trim()||def.identity_name,
  model:['gemini-2.5-flash','gemini-3-flash-preview','gemini-3.5-flash','gemini-3.5-flash-lite'].includes(String(src.model||''))?String(src.model):def.model,
  character:String(src.character??def.character),
  role:String(src.role??def.role),
  rules:String(src.rules??def.rules),
  tasks:String(src.tasks??def.tasks),
  capabilities:{...def.capabilities,...(src.capabilities&&typeof src.capabilities==='object'?src.capabilities:{})},
  budget:{
   ...def.budget,
   ...(src.budget&&typeof src.budget==='object'?src.budget:{}),
   daily_call_limit:Math.max(0,Math.round(Number(src.budget?.daily_call_limit??def.budget.daily_call_limit)||0)),
   daily_budget_eur:Math.max(0,Number(src.budget?.daily_budget_eur??def.budget.daily_budget_eur)||0),
   monthly_budget_eur:Math.max(0,Number(src.budget?.monthly_budget_eur??def.budget.monthly_budget_eur)||0),
   warn_at_pct:Math.min(99,Math.max(10,Math.round(Number(src.budget?.warn_at_pct??def.budget.warn_at_pct)||80))),
   stop_on_limit:src.budget?.stop_on_limit!==false
  },
  bubble:{
   ...def.bubble,
   ...bubble,
   enabled:bubble.enabled!==false,
   mascot_size:Number.isFinite(Number(bubble.mascot_size))?Math.min(200,Math.max(80,Math.round(Number(bubble.mascot_size)))):128,
   proactive_alerts:bubble.proactive_alerts!==false,
   voice_enabled:bubble.voice_enabled===true,
   voice_name:String(bubble.voice_name||'').slice(0,160),
   voice_rate:Number.isFinite(Number(bubble.voice_rate))?Math.min(1.5,Math.max(0.7,Number(bubble.voice_rate))):1.05,
   voice_pitch:Number.isFinite(Number(bubble.voice_pitch))?Math.min(1.35,Math.max(0.75,Number(bubble.voice_pitch))):1.0,
   quick_actions:quick
  }
 };
}

export const aiZoneHtml=()=>'<article class="card card-pad" data-ai-zone><div class="section-head"><div><h2>Zona IA · Asistenta y Burbuja</h2><p>Configura el carácter, rol, reglas, trabajos permitidos, voz y burbuja flotante de tu asistenta en TotusCentral.</p></div><div class="inline-actions"><button type="button" class="btn secondary" data-aiz="open-apis">Conexiones y APIs</button><button type="button" class="btn secondary" data-aiz="open-chat">Chat privado con Totus IA</button><button type="button" class="btn secondary" data-aiz="open-team-chat">Chat de equipo</button><button type="button" class="btn primary" data-aiz="save">Guardar Zona IA</button></div></div><p role="status" data-aiz-status>Cargando configuración de Zona IA…</p><div data-aiz-body></div></article>';

export function createAiZoneUI({rpc,actor,allowed,speakNeural=null,onOpenApis=()=>{},onOpenChat=()=>{},onOpenTeamChat=()=>{},onUpdated=()=>{},onResetBubble=()=>{}}){
 let host=null,epoch=0,busy=false,dirty=false,revision=0,config=normalizeAiZoneConfig(null),usageSummary=null,voiceCleanup=null;
 const active=(el,gen,owner)=>host===el&&epoch===gen&&actor()===owner&&allowed()&&el.isConnected;
 const dispose=()=>{epoch++;voiceCleanup?.();voiceCleanup=null;host=null;busy=false;dirty=false;};

 function populateVoices(){
  const sel=host?.querySelector('[data-aiz-voices]');
  if(!sel)return;
  const current=PIPER_VOICES.some(v=>v.id===config.bubble.voice_name)?config.bubble.voice_name:'piper:female';
  sel.innerHTML=PIPER_VOICES.map(v=>`<option value="${esc(v.id)}" ${v.id===current?'selected':''}>${esc(v.label)}</option>`).join('');
 }

 async function testSelectedVoice(){
  const draft=collectForm();
  const sample=`Hola, soy ${draft.identity_name}. Así sonaré cuando te ayude en Totus Central.`;
  const voiceName=PIPER_VOICES.some(v=>v.id===draft.bubble.voice_name)?draft.bubble.voice_name:'piper:female';
  try{
   const status=host?.querySelector('[data-aiz-status]');
   const res=await speakPiper(sample,voiceName,pct=>{if(status)status.textContent=`Descargando voz (${pct}%)…`;});
   const audio=playPiperAudio(res,draft.bubble.voice_rate||1.0);
   await audio.play();
   return 'piper';
  }catch{return false;}
 }

 function render(){
  const body=host?.querySelector('[data-aiz-body]');if(!body)return;
  const b=config.bubble;
  body.innerHTML=`
   <form class="ai-zone-stack" data-aiz-form>
    <div class="ai-zone-grid">
     <section class="card card-pad">
      <h3>Identidad, carácter y rol</h3>
      <div class="form-grid" style="margin-top:10px">
       <label class="wide">Nombre de la asistenta<input name="identity_name" maxlength="80" value="${esc(config.identity_name)}" required></label>
       <label class="wide">Motor Gemini (potencia de razonamiento)
        <select name="model">
         <option value="gemini-2.5-flash" ${config.model==='gemini-2.5-flash'?'selected':''}>⚡ Gemini 2.5 Flash · Rápida, inteligente y estable (recomendado)</option>
         <option value="gemini-3-flash-preview" ${config.model==='gemini-3-flash-preview'?'selected':''}>🧠 Gemini 3 Flash · Más inteligente (preview)</option>
         <option value="gemini-3.5-flash" ${config.model==='gemini-3.5-flash'?'selected':''}>✨ Gemini 3.5 Flash · Nueva generación</option>
         <option value="gemini-3.5-flash-lite" ${config.model==='gemini-3.5-flash-lite'?'selected':''}>🪶 Gemini 3.5 Flash-Lite · Ligera y rápida</option>
        </select>
       </label>
       <label class="wide">Carácter y tono de trato<textarea name="character" rows="3" maxlength="2000" placeholder="Ej.: Cercana, directa, amable y clara...">${esc(config.character)}</textarea></label>
       <label class="wide">Rol en TotusCentral<textarea name="role" rows="3" maxlength="2000" placeholder="Ej.: Asistenta operativa para productos, gastos, cotejos...">${esc(config.role)}</textarea></label>
      </div>
     </section>
     <section class="card card-pad">
      <h3>Reglas y trabajos asignados</h3>
      <div class="form-grid" style="margin-top:10px">
       <label class="wide">Reglas obligatorias<textarea name="rules" rows="4" maxlength="4000">${esc(config.rules)}</textarea></label>
       <label class="wide">Trabajos que debe realizar<textarea name="tasks" rows="4" maxlength="4000">${esc(config.tasks)}</textarea></label>
      </div>
     </section>
    </div>

    <section class="card card-pad">
     <h3>Capacidades permitidas</h3>
     <p class="small muted">Controla qué módulos y herramientas puede usar la IA en el Chat y en la Burbuja (además de los permisos reales de su usuario).</p>
     <div class="ai-zone-caps">
      ${CAPABILITY_ITEMS.map(item=>`<label class="ai-zone-cap"><input type="checkbox" name="cap_${esc(item.key)}" ${config.capabilities[item.key]!==false?'checked':''}><div><strong>${esc(item.label)}</strong><span>${esc(item.desc)}</span></div></label>`).join('')}
     </div>
    </section>

    <section class="card card-pad">
     <div class="section-head">
      <div><h3>Contador y control de gasto (Gemini)</h3><p class="small muted">Controla las peticiones, tokens y presupuesto máximo diario y mensual.</p></div>
      <button type="button" class="btn secondary" data-aiz="refresh-usage">↻ Actualizar contador</button>
     </div>
     ${(()=>{
      const t=usageSummary?.today||{calls_count:0,tts_calls_count:0,input_tokens:0,output_tokens:0,estimated_cost_eur:0};
      const m=usageSummary?.month||{calls_count:0,tts_calls_count:0,input_tokens:0,output_tokens:0,estimated_cost_eur:0};
      const bu=config.budget;
      const monthEur=Number(m.estimated_cost_eur||0),maxMonth=Number(bu.monthly_budget_eur||0);
      const pct=maxMonth>0?Math.min(100,Math.round((monthEur/maxMonth)*100)):0;
      const warn=maxMonth>0&&pct>=Number(bu.warn_at_pct||80);
      return `
       <div class="ai-zone-grid" style="margin-top:10px">
        <div class="note"><strong>Hoy (${esc(usageSummary?.today_date||'hoy')})</strong><br>${Number(t.calls_count||0)} consultas · ${Number(t.tts_calls_count||0)} audios de voz<br>${Number(t.input_tokens||0).toLocaleString('es-ES')} entrada · ${Number(t.output_tokens||0).toLocaleString('es-ES')} salida<br><strong>Gasto estimado hoy: ${Number(t.estimated_cost_eur||0).toFixed(4)} €</strong></div>
        <div class="note ${warn?'warn':''}"><strong>Acumulado del mes</strong><br>${Number(m.calls_count||0)} consultas · ${Number(m.tts_calls_count||0)} audios de voz<br>${(Number(m.input_tokens||0)+Number(m.output_tokens||0)).toLocaleString('es-ES')} tokens totales<br><strong>Gasto estimado mes: ${monthEur.toFixed(4)} €</strong>${maxMonth>0?` (${pct}% de ${maxMonth.toFixed(2)} €)`:''}</div>
       </div>`;
     })()}
     <div class="form-grid" style="margin-top:12px">
      <label>Límite diario de peticiones (0 = sin tope)<input type="number" name="budget_daily_calls" min="0" max="50000" step="10" value="${esc(String(config.budget.daily_call_limit))}"></label>
      <label>Presupuesto máximo diario (€)<input type="number" name="budget_daily_eur" min="0" max="500" step="0.25" value="${esc(String(config.budget.daily_budget_eur))}"></label>
      <label>Presupuesto máximo mensual (€)<input type="number" name="budget_monthly_eur" min="0" max="5000" step="1" value="${esc(String(config.budget.monthly_budget_eur))}"></label>
      <label>Avisar al llegar al (%)<input type="number" name="budget_warn_pct" min="10" max="99" step="5" value="${esc(String(config.budget.warn_at_pct))}"></label>
      <label class="wide check-field"><input type="checkbox" name="budget_stop_on_limit" ${config.budget.stop_on_limit?'checked':''}>Detener automáticamente las llamadas IA si se alcanza el límite diario o mensual</label>
     </div>
     <p class="small muted" style="margin-top:8px">El cálculo en € es una estimación en base a los tokens reales devueltos por Gemini. Configura también un aviso de facturación en Google Cloud Console.</p>
    </section>

    <section class="card card-pad">
     <div class="section-head">
      <div><h3>Burbuja flotante, avisos y voz</h3><p class="small muted">Puedes mantenerla pinchada y arrastrarla a cualquier lugar de la pantalla.</p></div>
      <button type="button" class="btn secondary" data-aiz="reset-pos">Restablecer posición</button>
     </div>
     <div class="form-grid" style="margin-top:10px">
      <label class="wide check-field"><input type="checkbox" name="bubble_enabled" ${b.enabled?'checked':''}>Mostrar burbuja flotante de asistenta en toda la aplicación</label>
      <label class="wide check-field"><input type="checkbox" name="bubble_proactive_alerts" ${b.proactive_alerts?'checked':''}>Avisos proactivos en la burbuja (pedidos online, mensajes y colas atascadas)</label>
      <label class="wide check-field"><input type="checkbox" name="bubble_voice_enabled" ${b.voice_enabled?'checked':''}>Activar voz de la asistenta (lee sus respuestas en voz alta)</label>
      <label>Etiqueta del botón<input name="bubble_label" maxlength="32" value="${esc(b.label)}"></label>
      <label>Posición inicial<select name="bubble_position"><option value="bottom-right" ${b.position==='bottom-right'?'selected':''}>Abajo derecha</option><option value="bottom-left" ${b.position==='bottom-left'?'selected':''}>Abajo izquierda</option></select></label>
      <label>Tamaño de mascota (${esc(String(b.mascot_size||128))} px)<input type="range" name="bubble_mascot_size" min="80" max="200" step="4" value="${esc(String(b.mascot_size||128))}"></label>
      <label>Mascota de la burbuja<select name="bubble_mascot_style"><option value="cat_real" ${b.mascot_style==='cat_real'?'selected':''}>🐱 Kitty</option><option value="chica_rock" ${b.mascot_style==='chica_rock'?'selected':''}>🤘 Davinia</option><option value="colega_barba" ${b.mascot_style==='colega_barba'?'selected':''}>🧔 Kinki</option><option value="chico_gafas" ${b.mascot_style==='chico_gafas'?'selected':''}>😎 Diegito</option><option value="cat" ${b.mascot_style==='cat'?'selected':''}>Gatito 3D</option><option value="rottweiler" ${b.mascot_style==='rottweiler'?'selected':''}>Rottweiler simpático</option><option value="ferret" ${b.mascot_style==='ferret'?'selected':''}>Hurón</option><option value="turtle" ${b.mascot_style==='turtle'?'selected':''}>Tortuga chula</option><option value="robot" ${b.mascot_style==='robot'||!b.mascot_style?'selected':''}>Robotín Totus</option><option value="orb" ${b.mascot_style==='orb'?'selected':''}>Órbita Cósmica</option><option value="owl" ${b.mascot_style==='owl'?'selected':''}>Búho Sabio</option></select></label>
      <div class="wide" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
       ${[['cat_real','Kitty'],['chica_rock','Davinia'],['colega_barba','Kinki'],['chico_gafas','Diegito']].map(([id,name])=>`<button type="button" class="btn secondary" data-aiz-pick-mascot="${id}" style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;${b.mascot_style===id?'border-color:var(--accent,#2563eb);box-shadow:0 0 0 2px rgba(37,99,235,.22);':''}"><img src="${esc(new URL(`../assets/mascots/${id}.png`,import.meta.url).href)}" alt="${esc(name)}" style="width:36px;height:36px;object-fit:contain"><span>${esc(name)}</span></button>`).join('')}
      </div>
      <label>Color de acento<input type="color" name="bubble_accent" value="${esc(b.accent||'#2563eb')}"></label>
      <label>Velocidad de voz<input type="number" name="bubble_voice_rate" min="0.7" max="1.5" step="0.05" value="${esc(String(b.voice_rate??1.05))}"></label>
      <label>Tono de voz<input type="number" name="bubble_voice_pitch" min="0.75" max="1.35" step="0.05" value="${esc(String(b.voice_pitch??1.0))}"></label>
      <label class="wide">Tipo de voz del sistema<div style="display:flex;gap:8px;align-items:center"><select name="bubble_voice_name" data-aiz-voices style="flex:1"><option value="">Automática (mejor voz en español)</option></select><button type="button" class="btn secondary" data-aiz="test-voice">🔊 Probar voz</button></div></label>
     </div>
     <div style="margin-top:14px">
      <div class="section-head"><strong>Accesos rápidos de la burbuja</strong><button type="button" class="btn secondary" data-aiz="add-quick">+ Añadir acceso</button></div>
      <div class="ai-zone-stack" data-aiz-quicks style="margin-top:8px">
       ${b.quick_actions.map((q,idx)=>`<div class="ai-zone-quick-row" data-quick-row="${idx}"><input type="text" data-q-label placeholder="Etiqueta (ej. Buscar producto)" maxlength="40" value="${esc(q.label)}"><input type="text" data-q-prompt placeholder="Consulta inicial..." maxlength="240" value="${esc(q.prompt)}"><button type="button" class="btn secondary" data-aiz="del-quick" data-idx="${idx}">Quitar</button></div>`).join('')}
      </div>
     </div>
    </section>

    <div class="form-actions">
     <button type="submit" class="btn primary">Guardar configuración de Zona IA</button>
    </div>
   </form>`;
  populateVoices();
 }

 function collectForm(){
  const form=host?.querySelector('[data-aiz-form]');if(!form)return config;
  const fd=new FormData(form);
  const capabilities={};
  for(const item of CAPABILITY_ITEMS)capabilities[item.key]=fd.has('cap_'+item.key);
  const quick_actions=[...form.querySelectorAll('[data-quick-row]')].map(row=>({
   label:String(row.querySelector('[data-q-label]')?.value||'').trim().slice(0,40),
   prompt:String(row.querySelector('[data-q-prompt]')?.value||'').trim().slice(0,240)
  })).filter(q=>q.label&&q.prompt).slice(0,6);
  return normalizeAiZoneConfig({
   identity_name:String(fd.get('identity_name')||'').trim(),
   model:String(fd.get('model')||'gemini-2.5-flash').trim(),
   character:String(fd.get('character')||''),
   role:String(fd.get('role')||''),
   rules:String(fd.get('rules')||''),
   tasks:String(fd.get('tasks')||''),
   capabilities,
   budget:{
    daily_call_limit:Number(fd.get('budget_daily_calls')||0),
    daily_budget_eur:Number(fd.get('budget_daily_eur')||0),
    monthly_budget_eur:Number(fd.get('budget_monthly_eur')||0),
    warn_at_pct:Number(fd.get('budget_warn_pct')||80),
    stop_on_limit:fd.has('budget_stop_on_limit')
   },
   bubble:{
    enabled:fd.has('bubble_enabled'),
    proactive_alerts:fd.has('bubble_proactive_alerts'),
    voice_enabled:fd.has('bubble_voice_enabled'),
    voice_name:String(fd.get('bubble_voice_name')||'').trim(),
    label:String(fd.get('bubble_label')||'Totus IA').trim()||'Totus IA',
    position:String(fd.get('bubble_position')||'bottom-right'),
    mascot_style:String(fd.get('bubble_mascot_style')||'robot'),
    mascot_size:Number(fd.get('bubble_mascot_size')||128),
    accent:String(fd.get('bubble_accent')||'#2563eb'),
    voice_rate:Number(fd.get('bubble_voice_rate')||1.05),
    voice_pitch:Number(fd.get('bubble_voice_pitch')||1.0),
    quick_actions
   }
  });
 }

 async function mount(element){
  dispose();if(!element)return;if(!allowed()){element.hidden=true;return;}element.hidden=false;
  host=element;const gen=epoch,owner=actor(),status=element.querySelector('[data-aiz-status]');
  const saveNow=async()=>{
   if(busy||!active(element,gen,owner))return;
   busy=true;const nextCfg=collectForm();
   if(status)status.textContent='Guardando Zona IA…';
   try{
    const res=await rpc('totus_ai_zone_save',{p_config:nextCfg,p_expected_revision:revision});
    if(!active(element,gen,owner))return;
    revision=Number(res?.revision??revision+1);
    config=normalizeAiZoneConfig(res?.config||nextCfg);
    dirty=false;render();onUpdated(config);
    if(status)status.textContent='Zona IA guardada. Los cambios ya están activos en el Chat y en la Burbuja.';
   }catch(e){if(active(element,gen,owner)&&status)status.textContent=e.message||String(e);}
   finally{if(active(element,gen,owner))busy=false;}
  };
  element.oninput=()=>{dirty=true;};
  element.onsubmit=e=>{if(e.target.matches('[data-aiz-form]')){e.preventDefault();void saveNow();}};
  element.onclick=e=>{
   const pickMascot=e.target.closest('[data-aiz-pick-mascot]');
   if(pickMascot){
    const chosen=pickMascot.dataset.aizPickMascot;
    const sel=host?.querySelector('[name="bubble_mascot_style"]');
    if(sel){
     sel.value=chosen;
     dirty=true;
     config=collectForm();
     try{
      const prev=JSON.parse(localStorage.getItem('totus-ai-bubble-user-prefs')||'null')||{};
      localStorage.setItem('totus-ai-bubble-user-prefs',JSON.stringify({...prev,mascot_style:chosen}));
     }catch{}
     render();
     onUpdated(config);
    }
    return;
   }
   const btn=e.target.closest('[data-aiz]');if(!btn||busy)return;
   const act=btn.dataset.aiz;
   if(act==='open-apis')return void onOpenApis();
   if(act==='open-chat')return void onOpenChat();
   if(act==='open-team-chat')return void onOpenTeamChat();
   if(act==='save')return void saveNow();
   if(act==='reset-pos'){onResetBubble();if(status)status.textContent='Posición de la burbuja restablecida.';return;}
   if(act==='refresh-usage'){
    void rpc('totus_ai_usage_summary',{}).then(u=>{
     if(!active(element,gen,owner))return;
     usageSummary=u;render();
     if(status)status.textContent='Contador de uso y gasto actualizado.';
    }).catch(err=>{if(active(element,gen,owner)&&status)status.textContent=err.message||String(err);});
    return;
   }
   if(act==='test-voice'){void testSelectedVoice().then(mode=>{if(status)status.textContent=mode==='piper'?'Reproduciendo voz española gratuita (Piper)…':mode==='neural'?'Reproduciendo voz neural IA…':mode==='browser'?'Reproduciendo voz del navegador…':'Tu navegador no dispone de síntesis de voz.';});return;}
   if(act==='add-quick'){
    config=collectForm();
    if(config.bubble.quick_actions.length<6)config.bubble.quick_actions.push({label:'Nuevo acceso',prompt:''});
    dirty=true;render();return;
   }
   if(act==='del-quick'){
    const idx=Number(btn.dataset.idx);
    config=collectForm();
    config.bubble.quick_actions.splice(idx,1);
    dirty=true;render();
   }
  };
  try{
   if(typeof window!=='undefined'&&'speechSynthesis' in window){
    const onVoices=()=>populateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged',onVoices);
    voiceCleanup=()=>window.speechSynthesis.removeEventListener?.('voiceschanged',onVoices);
   }
   const [res,usageRes]=await Promise.all([
    rpc('totus_ai_zone_get',{}),
    rpc('totus_ai_usage_summary',{}).catch(()=>null)
   ]);
   if(!active(element,gen,owner))return;
   revision=Number(res?.revision||0);
   config=normalizeAiZoneConfig(res?.config);
   usageSummary=usageRes;
   render();
   if(status)status.textContent='Configuración cargada. Edita carácter, reglas o burbuja y pulsa Guardar.';
  }catch(e){
   if(!active(element,gen,owner))return;
   config=normalizeAiZoneConfig(null);render();
   if(status)status.textContent='Mostrando valores base ('+(e.message||String(e))+').';
  }
 }

 return {mount,dispose,hasDraft:()=>dirty};
}
