import {DEFAULT_AI_ZONE_CONFIG,normalizeAiZoneConfig,GEMINI_MODELS} from './ai-zone-config.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
export {DEFAULT_AI_ZONE_CONFIG,normalizeAiZoneConfig};
import {mountSupplierB2B} from './supplier-b2b-ui.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {esc,fmtDate,money} from './utils.js?v=24eefbe623593ba372cc6373fd69d6c948086489';
import {PIPER_VOICES, speakPiper, playPiperAudio} from './piper-tts.js?v=24eefbe623593ba372cc6373fd69d6c948086489';

const CAPABILITY_ITEMS=[
 {key:'products',label:'Productos y búsqueda inteligente',desc:'Preparar fichas y consultar el catálogo desde la conversación.'},
 {key:'expenses',label:'Gastos',desc:'Consultar y registrar gastos y adjuntar sus originales.'},
 {key:'receipts',label:'Recepciones y cotejos',desc:'Cotejar facturas de proveedor con entradas de almacén/PrestaShop buscando fallos.'},
 {key:'cash_closing',label:'Consulta y revisión de cajas',desc:'Consultar cierres diarios, cajones y diferencias por tienda.'},
 {key:'reports',label:'Informes y diarios Excel',desc:'Generar resúmenes de periodo y diarios mensuales en Excel.'},
 {key:'queues',label:'Colas de sincronización',desc:'Detectar pedidos o productos atascados en cola y reintentar envíos.'},
 {key:'help',label:'Ayuda de Totus Central',desc:'Explicar paso a paso cómo usar cualquier módulo o flujo de la aplicación.'}
];

export const aiZoneHtml=()=>'<article class="card card-pad" data-ai-zone><div class="section-head"><div><h2>Totus IA</h2><p>Configura el carácter, rol, reglas, trabajos permitidos, voz y burbuja flotante de tu asistenta en Totus Central.</p></div><div class="inline-actions"><button type="button" class="btn secondary" data-aiz="open-apis">Conexiones y APIs</button><button type="button" class="btn secondary" data-aiz="open-chat">Chat privado con Totus IA</button><button type="button" class="btn secondary" data-aiz="open-team-chat">Chat de equipo</button></div></div><p role="status" data-aiz-status>Cargando configuración de Zona IA…</p><div data-aiz-body></div><section class="card card-pad" style="margin-top:16px" data-aiz-supplier-login></section></article>';

export function createAiZoneUI({rpc,actor,allowed,supplierProbe,supplierStudy,browserReading=()=>null,onOpenApis=()=>{},onOpenChat=()=>{},onOpenTeamChat=()=>{},onUpdated=()=>{},onResetBubble=()=>{}}){
 let host=null,epoch=0,busy=false,dirty=false,revision=null,config=normalizeAiZoneConfig(null),usageSummary=null,knowledge=null,preview=null,voiceRequest=0;
 const active=(el,gen,owner)=>host===el&&epoch===gen&&actor()===owner&&allowed()&&el.isConnected;
 const stopPreview=()=>{voiceRequest++;preview?.pause();preview=null;};
 const dispose=()=>{epoch++;stopPreview();host=null;busy=false;dirty=false;knowledge=null;};

 function populateVoices(){
  const sel=host?.querySelector('[data-aiz-voices]');
  if(!sel)return;
  const current=PIPER_VOICES.some(v=>v.id===config.bubble.voice_name)?config.bubble.voice_name:'piper:female';
  sel.innerHTML=PIPER_VOICES.map(v=>`<option value="${esc(v.id)}" ${v.id===current?'selected':''}>${esc(v.label)}</option>`).join('');
 }

 async function testSelectedVoice(status){
  const draft=collectForm();
  stopPreview();
  if(!draft.bubble.voice_enabled){status.textContent='Activa la voz para probarla.';return;}
  const token=voiceRequest;
  try{
   const res=await speakPiper('Hola, soy '+draft.identity_name+'. Así sonaré en Totus Central.',draft.bubble.voice_name,pct=>{
    if(token===voiceRequest)status.textContent='Descargando voz ('+pct+'%)…';
   });
   if(token!==voiceRequest)return;
   preview=playPiperAudio(res,draft.bubble.voice_rate);
   await preview.play();
   if(token===voiceRequest)status.textContent='Reproduciendo muestra de voz.';
  }catch{if(token===voiceRequest)status.textContent='No se pudo reproducir la muestra de voz.';}
 }

 function renderUsage(){
   if(!usageSummary)return '<p class="small muted">Contador de IA no disponible.</p>';

      const t=usageSummary?.today||{calls_count:0,tts_calls_count:0,input_tokens:0,output_tokens:0,estimated_cost_eur:0};
      const m=usageSummary?.month||{calls_count:0,tts_calls_count:0,input_tokens:0,output_tokens:0,estimated_cost_eur:0};
      const bu=config.budget;
      const monthEur=Number(m.estimated_cost_eur||0),maxMonth=Number(bu.monthly_budget_eur||0);
      const pct=maxMonth>0?Math.min(100,Math.round((monthEur/maxMonth)*100)):0;
      const warn=maxMonth>0&&monthEur>=maxMonth*bu.warn_at_pct/100;
      const dayCalls=Number(t.calls_count||0)+Number(t.tts_calls_count||0);
      const dayWarn=(bu.daily_budget_eur>0&&Number(t.estimated_cost_eur||0)>=bu.daily_budget_eur*bu.warn_at_pct/100)
       ||(bu.daily_call_limit>0&&dayCalls>=bu.daily_call_limit*bu.warn_at_pct/100);
      return `
       <div class="ai-zone-grid" style="margin-top:10px">
        <div class="note ${dayWarn?'warn':''}"><strong>Hoy${usageSummary?.today_date?' ('+esc(fmtDate(usageSummary.today_date))+')':''}</strong><br>${Number(t.calls_count||0)} consultas · ${Number(t.tts_calls_count||0)} audios de voz<br>${Number(t.input_tokens||0).toLocaleString('es-ES')} entrada · ${Number(t.output_tokens||0).toLocaleString('es-ES')} salida<br><strong>Gasto estimado hoy: ${money(t.estimated_cost_eur||0)}</strong></div>
        <div class="note ${warn?'warn':''}"><strong>Acumulado del mes</strong><br>${Number(m.calls_count||0)} consultas · ${Number(m.tts_calls_count||0)} audios de voz<br>${(Number(m.input_tokens||0)+Number(m.output_tokens||0)).toLocaleString('es-ES')} tokens totales<br><strong>Gasto estimado mes: ${money(monthEur)}</strong>${maxMonth>0?` (${pct}% de ${money(maxMonth)})`:''}</div>
       </div>`;
 }

 function render(knowledgeDraft=null){
  const body=host?.querySelector('[data-aiz-body]');if(!body)return;
  const b=config.bubble;
  body.innerHTML=`
   <form class="ai-zone-stack" data-aiz-form>
    <div class="ai-zone-grid">
     <section class="card card-pad">
      <h3>Identidad, carácter y rol</h3>
      <div class="form-grid" style="margin-top:10px">
       <label class="wide">Nombre de la asistenta<input name="identity_name" maxlength="80" value="${esc(config.identity_name)}" required></label>
       <label class="wide">Modelo Gemini preferido
        <select name="model">
         <option value="">Usar el modelo de la conexión</option>
         ${GEMINI_MODELS.map(model=>'<option value="'+esc(model)+'" '+(config.model===model?'selected':'')+'>'+esc(model)+'</option>').join('')}
        </select>
        <span class="small muted">Se aplica a las conversaciones que usan Gemini. En APIs puedes cambiar el proveedor.</span>
       </label>
       <label class="wide">Carácter y tono de trato<textarea name="character" rows="3" maxlength="2000" placeholder="Ej.: Cercana, directa, amable y clara...">${esc(config.character)}</textarea></label>
       <label class="wide">Rol en Totus Central<textarea name="role" rows="3" maxlength="2000" placeholder="Ej.: Asistenta operativa para productos, gastos, cotejos...">${esc(config.role)}</textarea></label>
      </div>
     </section>
     <section class="card card-pad">
      <h3>Reglas y trabajos asignados</h3>
      <div class="form-grid" style="margin-top:10px">
       <label class="wide">Instrucciones para responder<textarea name="rules" rows="4" maxlength="4000">${esc(config.rules)}</textarea></label>
       <label class="wide">Tareas habituales (instrucciones)<textarea name="tasks" rows="4" maxlength="4000">${esc(config.tasks)}</textarea></label>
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
      <div><h3>Perfiles de IA y asignación por tarea</h3><p class="small muted">Organiza varias IAs registradas y decide cuál atiende el chat, la creación por URL o los documentos.</p></div>
      <button type="button" class="btn secondary" data-aiz="add-profile" ${(config.profiles||[]).length>=8?'disabled':''}>+ Registrar otra IA</button>
     </div>
     <div class="ai-zone-stack" data-aiz-profiles style="margin-top:10px">
      ${(config.profiles||[]).slice(1).map((p,idx)=>`
       <div class="card card-pad" data-profile-row="${idx}" style="border:1px solid var(--line,#e2e8f0)">
        <input type="hidden" data-p-id value="${esc(p.id)}">
        <div class="section-head"><strong>Perfil adicional: ${esc(p.name)}</strong><button type="button" class="btn secondary" data-aiz="del-profile" data-idx="${idx}">Quitar</button></div>
        <div class="form-grid" style="margin-top:8px">
         <label>Nombre de la IA<input type="text" data-p-name maxlength="80" value="${esc(p.name)}" required></label>
         <label>Modelo preferido<input type="text" data-p-model maxlength="80" placeholder="Ej. gemini-3.5-flash o modelo de APIs" value="${esc(p.model||'')}"></label>
         <label class="wide">Carácter y tono<textarea data-p-character rows="2" maxlength="2000">${esc(p.character||'')}</textarea></label>
         <label class="wide">Rol específico<textarea data-p-role rows="2" maxlength="2000">${esc(p.role||'')}</textarea></label>
         <label class="wide">Reglas de este perfil<textarea data-p-rules rows="2" maxlength="4000">${esc(p.rules||'')}</textarea></label>
        </div>
       </div>`).join('')}
      ${(config.profiles||[]).length<=1?'<p class="small muted">Solo está registrada Totus IA. Pulsa "+ Registrar otra IA" si quieres añadir una asistenta especializada.</p>':''}
     </div>
     <div class="form-grid" style="margin-top:12px">
      <label>IA para Chat y Burbuja<select name="route_chat">${(config.profiles||[]).map(p=>`<option value="${esc(p.id)}" ${config.routing?.chat===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
      <label>IA para Productos por URL<select name="route_product_url">${(config.profiles||[]).map(p=>`<option value="${esc(p.id)}" ${config.routing?.product_url===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
      <label>IA para Cotejos y Documentos<select name="route_documents">${(config.profiles||[]).map(p=>`<option value="${esc(p.id)}" ${config.routing?.documents===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
     </div>
    </section>

    <section class="card card-pad">
     <h3>Conocimiento, entrenamiento URL y memoria</h3>
     <div class="form-grid">
      <label class="wide">Reglas permanentes para creación de productos por URL (Totus IA)<textarea name="products_instructions" maxlength="12000" rows="5" placeholder="Ej.: En Eciglogistica busca la marca en la descripción; en líquidos longfill separa 0 mg; no heredes costes de otro formato...">${esc(config.products_instructions||'')}</textarea></label>
      <label class="wide check-field"><input type="checkbox" name="knowledge_enabled" ${config.knowledge_enabled?'checked':''}>Usar el manual operativo en las conversaciones</label>
      ${knowledge?'<label class="wide">Manual operativo (Markdown)<textarea name="knowledge_text" maxlength="24000" rows="8">'+esc(knowledgeDraft??knowledge.text)+'</textarea></label>':''}
      <label class="wide check-field"><input type="checkbox" name="memory_enabled" ${config.memory_enabled?'checked':''}>Usar y guardar recuerdos persistentes en el chat privado y en la importación de Productos</label>
      <p class="small muted wide">Al desactivar la memoria se conservan los recuerdos guardados y el historial de conversación.</p>
     </div>
    </section>

    <section class="card card-pad">
     <div class="section-head">
      <div><h3>Contador y control de gasto de IA</h3><p class="small muted">Controla las peticiones, tokens y presupuesto máximo diario y mensual.</p></div>
      <button type="button" class="btn secondary" data-aiz="refresh-usage">↻ Actualizar contador</button>
     </div>
     <div data-aiz-usage>${renderUsage()}</div>
     <div class="form-grid" style="margin-top:12px">
      <label>Límite diario de peticiones (0 = sin tope)<input type="number" name="budget_daily_calls" min="0" max="50000" step="1" value="${esc(String(config.budget.daily_call_limit))}"></label>
      <label>Presupuesto máximo diario (€)<input type="number" name="budget_daily_eur" min="0" max="500" step="any" value="${esc(String(config.budget.daily_budget_eur))}"></label>
      <label>Presupuesto máximo mensual (€)<input type="number" name="budget_monthly_eur" min="0" max="5000" step="any" value="${esc(String(config.budget.monthly_budget_eur))}"></label>
      <label>Avisar al llegar al (%)<input type="number" name="budget_warn_pct" min="10" max="99" step="1" value="${esc(String(config.budget.warn_at_pct))}"></label>
      <label class="wide check-field"><input type="checkbox" name="budget_stop_on_limit" ${config.budget.stop_on_limit?'checked':''}>Detener automáticamente las llamadas IA si se alcanza el límite diario o mensual</label>
     </div>
     <p class="small muted" style="margin-top:8px">Cero deja ese límite sin tope. El contador combina el uso registrado y las reservas de los proveedores.</p>
    </section>

    <section class="card card-pad">
     <div class="section-head">
      <div><h3>Burbuja flotante, avisos y voz</h3><p class="small muted">Puedes mantenerla pinchada y arrastrarla a cualquier lugar de la pantalla.</p></div>
      <button type="button" class="btn secondary" data-aiz="reset-pos">Restablecer posición</button>
     </div>
     <div class="form-grid" style="margin-top:10px">
      <label class="wide check-field"><input type="checkbox" name="bubble_enabled" ${b.enabled?'checked':''}>Mostrar burbuja flotante de asistenta en toda la aplicación</label>
      <label class="wide check-field"><input type="checkbox" name="bubble_proactive_alerts" ${b.proactive_alerts?'checked':''}>Avisos proactivos en la burbuja (pedidos online y mensajes)</label>
      <label class="wide check-field"><input type="checkbox" name="bubble_voice_enabled" ${b.voice_enabled?'checked':''}>Activar voz de la asistenta (lee sus respuestas en voz alta)</label>
      <label>Etiqueta del botón<input name="bubble_label" maxlength="32" value="${esc(b.label)}"></label>
      <label>Posición inicial<select name="bubble_position"><option value="bottom-right" ${b.position==='bottom-right'?'selected':''}>Al final de la cabecera</option><option value="bottom-left" ${b.position==='bottom-left'?'selected':''}>Antes de los controles de cabecera</option></select></label>
      <label><span>Tamaño de mascota (<span data-aiz-size-val>${esc(String(b.mascot_size||128))}</span> px)</span><input type="range" name="bubble_mascot_size" min="80" max="200" step="1" value="${esc(String(b.mascot_size||128))}"></label>
      <label>Mascota de la burbuja<select name="bubble_mascot_style"><option value="cat_real" ${b.mascot_style==='cat_real'?'selected':''}>🐱 Kitty</option><option value="chica_rock" ${b.mascot_style==='chica_rock'?'selected':''}>🤘 Davinia</option><option value="colega_barba" ${b.mascot_style==='colega_barba'?'selected':''}>🧔 Kinki</option><option value="chico_gafas" ${b.mascot_style==='chico_gafas'?'selected':''}>😎 Diegito</option><option value="cat" ${b.mascot_style==='cat'?'selected':''}>Gatito 3D</option><option value="rottweiler" ${b.mascot_style==='rottweiler'?'selected':''}>Rottweiler simpático</option><option value="ferret" ${b.mascot_style==='ferret'?'selected':''}>Hurón</option><option value="turtle" ${b.mascot_style==='turtle'?'selected':''}>Tortuga chula</option><option value="robot" ${b.mascot_style==='robot'||!b.mascot_style?'selected':''}>Robotín Totus</option><option value="orb" ${b.mascot_style==='orb'?'selected':''}>Órbita Cósmica</option><option value="owl" ${b.mascot_style==='owl'?'selected':''}>Búho Sabio</option></select></label>
      <label>Color de acento<input type="color" name="bubble_accent" value="${esc(b.accent||'#2563eb')}"></label>
      <label>Velocidad de voz<input type="number" name="bubble_voice_rate" min="0.7" max="1.5" step="any" value="${esc(String(b.voice_rate??1.05))}"></label>
      <label class="wide">Voz Piper<div style="display:flex;gap:8px;align-items:center"><select name="bubble_voice_name" data-aiz-voices style="flex:1"><option value="">Automática (mejor voz en español)</option></select><button type="button" class="btn secondary" data-aiz="test-voice">🔊 Probar voz</button></div></label>
     </div>
     <div style="margin-top:14px">
      <div class="section-head"><strong>Accesos rápidos de la burbuja</strong><button type="button" class="btn secondary" data-aiz="add-quick" ${b.quick_actions.length>=6?'disabled':''}>+ Añadir acceso</button></div>
      <div class="ai-zone-stack" data-aiz-quicks style="margin-top:8px">
       ${b.quick_actions.map((q,idx)=>`<div class="ai-zone-quick-row" data-quick-row="${idx}"><input type="text" data-q-label placeholder="Etiqueta (ej. Buscar producto)" maxlength="40" value="${esc(q.label)}"><input type="text" data-q-prompt placeholder="Consulta inicial..." maxlength="240" value="${esc(q.prompt)}"><button type="button" class="btn secondary" data-aiz="del-quick" data-idx="${idx}">Quitar</button></div>`).join('')}
      </div>
     </div>
    </section>

    <div class="form-actions ai-zone-actions">
     <button type="submit" class="btn primary">Guardar configuración de Zona IA</button>
    </div>
   </form>`;
  populateVoices();
 }

 function collectForm(keepIncomplete=false){
  const form=host?.querySelector('[data-aiz-form]');if(!form)return config;
  const fd=new FormData(form);
  const capabilities={};
  for(const item of CAPABILITY_ITEMS)capabilities[item.key]=fd.has('cap_'+item.key);
  const quick_actions=[...form.querySelectorAll('[data-quick-row]')].map(row=>({
   label:String(row.querySelector('[data-q-label]')?.value||'').trim().slice(0,40),
   prompt:String(row.querySelector('[data-q-prompt]')?.value||'').trim().slice(0,240)
  })).slice(0,6);
  const extraProfiles=[...form.querySelectorAll('[data-profile-row]')].map((row,idx)=>({
   id:String(row.querySelector('[data-p-id]')?.value||('ia-'+(idx+2))).trim(),
   name:String(row.querySelector('[data-p-name]')?.value||('IA '+(idx+2))).trim(),
   model:String(row.querySelector('[data-p-model]')?.value||'').trim(),
   character:String(row.querySelector('[data-p-character]')?.value||''),
   role:String(row.querySelector('[data-p-role]')?.value||''),
   rules:String(row.querySelector('[data-p-rules]')?.value||'')
  }));
  const draft=normalizeAiZoneConfig({
   identity_name:String(fd.get('identity_name')||'').trim(),
   model:String(fd.get('model')||'').trim(),
   memory_enabled:fd.has('memory_enabled'),
   knowledge_enabled:fd.has('knowledge_enabled'),
   products_instructions:String(fd.get('products_instructions')||''),
   character:String(fd.get('character')||''),
   role:String(fd.get('role')||''),
   rules:String(fd.get('rules')||''),
   tasks:String(fd.get('tasks')||''),
   capabilities,
   profiles:[{id:'totus-ia'},...extraProfiles],
   routing:{
    chat:String(fd.get('route_chat')||'totus-ia'),
    product_url:String(fd.get('route_product_url')||'totus-ia'),
    documents:String(fd.get('route_documents')||'totus-ia')
   },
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
    quick_actions
   }
  });
  if(keepIncomplete)draft.bubble.quick_actions=quick_actions;
  if(knowledge&&fd.has('knowledge_text')&&fd.get('knowledge_text')!==knowledge.text){
   draft.knowledge_edit={text:fd.get('knowledge_text'),revision:knowledge.revision};
  }
  return draft;
 }

 async function mount(element){
  dispose();if(!element)return;if(!allowed()){element.hidden=true;return;}element.hidden=false;
  host=element;revision=null;const gen=epoch,owner=actor(),status=element.querySelector('[data-aiz-status]');
  const suppliers=element.querySelector('[data-aiz-supplier-login]');
  if(suppliers&&supplierProbe)void mountSupplierB2B(suppliers,{
   rpc,probe:supplierProbe,runStudy:supplierStudy,browserReading,active:()=>active(element,gen,owner)&&suppliers.isConnected
  });
  const saveNow=async()=>{
   if(busy||revision===null||!active(element,gen,owner))return;
   const form=element.querySelector('[data-aiz-form]');
   if(!form?.reportValidity())return;
   const nextCfg=collectForm(true);
   if(nextCfg.bubble.quick_actions.some(q=>!q.label||!q.prompt)){status.textContent='Completa o quita los accesos rápidos incompletos.';return;}
   busy=true;
   const controls=[...form.elements].filter(control=>!control.disabled);
   controls.forEach(control=>{control.disabled=true;});
   if(status)status.textContent='Guardando Zona IA…';
   try{
    const res=await rpc('totus_ai_zone_save',{p_config:nextCfg,p_expected_revision:revision});
    if(!active(element,gen,owner))return;
    if(res?.ok!==true||!Number.isSafeInteger(res.revision)||!res.config)throw Error('No se pudo confirmar el guardado. Vuelve a abrir Zona IA para releer.');
    if(nextCfg.products_instructions!==config.products_instructions){
     await rpc('totus_set_gemini_products_instructions',{p_instructions:nextCfg.products_instructions}).catch(()=>{});
    }
    revision=res.revision;
    knowledge=res.knowledge||knowledge;
    config=normalizeAiZoneConfig(res.config);
    dirty=false;render();onUpdated(config,revision);
    stopPreview();
    if(status)status.textContent='Zona IA guardada. Los cambios ya están activos en el Chat y en la Burbuja.';
   }catch(e){if(active(element,gen,owner)&&status)status.textContent=e.message||String(e);}
   finally{if(active(element,gen,owner)){busy=false;controls.forEach(control=>{control.disabled=false;});}}
  };
  element.oninput=e=>{if(!e.target.closest('[data-aiz-form]'))return;dirty=true;if(e.target.name==='bubble_mascot_size'){const out=element.querySelector('[data-aiz-size-val]');if(out)out.textContent=String(e.target.value||128);}if(e.target.name==='bubble_voice_enabled'&&!e.target.checked)stopPreview();};
  element.onsubmit=e=>{if(e.target.matches('[data-aiz-form]')){e.preventDefault();void saveNow();}};
  element.onclick=e=>{
   const btn=e.target.closest('[data-aiz]');if(!btn||busy)return;
   const act=btn.dataset.aiz;
   if(act==='open-apis')return void onOpenApis();
   if(act==='open-chat')return void onOpenChat();
   if(act==='open-team-chat')return void onOpenTeamChat();
   if(act==='reset-pos'){onResetBubble();if(status)status.textContent='Posición de la burbuja restablecida.';return;}
   if(act==='refresh-usage'){
    void rpc('totus_ai_usage_summary',{}).then(u=>{
     if(!active(element,gen,owner))return;
     usageSummary=u;
     const usage=element.querySelector('[data-aiz-usage]');
     if(usage)usage.innerHTML=renderUsage();
     if(status)status.textContent='Contador de uso y gasto actualizado.';
    }).catch(err=>{if(active(element,gen,owner)&&status)status.textContent=err.message||String(err);});
    return;
   }
   if(act==='test-voice'){void testSelectedVoice(status);return;}
   if(act==='add-quick'){
    if(element.querySelectorAll('[data-quick-row]').length>=6)return;
    config=collectForm(true);
    const knowledgeDraft=config.knowledge_edit?.text;
    if(config.bubble.quick_actions.length<6)config.bubble.quick_actions.push({label:'Nuevo acceso',prompt:''});
    dirty=true;render(knowledgeDraft);return;
   }
   if(act==='del-quick'){
    const idx=Number(btn.dataset.idx);
    config=collectForm(true);
    const knowledgeDraft=config.knowledge_edit?.text;
    config.bubble.quick_actions.splice(idx,1);
    dirty=true;render(knowledgeDraft);return;
   }
   if(act==='add-profile'){
    config=collectForm(true);
    const knowledgeDraft=config.knowledge_edit?.text;
    const count=(config.profiles||[]).length;
    if(count<8){
     config.profiles.push({id:'ia-'+(count+1),name:'Nueva IA '+(count+1),model:'',character:'',role:'',rules:''});
     dirty=true;render(knowledgeDraft);
    }
    return;
   }
   if(act==='del-profile'){
    const idx=Number(btn.dataset.idx);
    config=collectForm(true);
    const knowledgeDraft=config.knowledge_edit?.text;
    config.profiles.splice(idx+1,1);
    config=normalizeAiZoneConfig(config);
    dirty=true;render(knowledgeDraft);
   }
  };
  try{
   const [res,usageRes]=await Promise.all([
    rpc('totus_ai_zone_get',{}),
    rpc('totus_ai_usage_summary',{}).catch(()=>null)
   ]);
   if(!active(element,gen,owner))return;
   if(!Number.isSafeInteger(res?.revision)||!res.config)throw Error('Configuración sin revisión.');
   revision=res.revision;
   knowledge=res.knowledge||null;
   config=normalizeAiZoneConfig(res?.config);
   usageSummary=usageRes;
   render();
   if(status)status.textContent='Configuración cargada. Edita carácter, reglas o burbuja y pulsa Guardar.';
  }catch(e){
   if(!active(element,gen,owner))return;
   if(status)status.textContent='No se pudo cargar la configuración. '+(e.message||String(e));
  }
 }

 return {mount,dispose,hasDraft:()=>dirty};
}
