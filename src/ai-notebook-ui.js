import {esc} from './utils.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';
import {PIPER_VOICES} from './piper-tts.js?v=b2a30c3b14e13af4af2b28ca4bd597720b68d33d';

export const MASCOT_CHOICES=[
 {id:'cat_real',label:'Kitty'},
 {id:'chica_rock',label:'Davinia'},
 {id:'chico_gafas',label:'Diegito'},
 {id:'colega_barba',label:'Kinki'},
 {id:'cat',label:'Gato clásico'},
 {id:'rottweiler',label:'Rottweiler'},
 {id:'ferret',label:'Hurón'},
 {id:'turtle',label:'Tortuga'}
];

export const NOTEBOOK_SECTIONS=[
 {id:'notas',label:'Notas'},
 {id:'mejoras',label:'Mejoras'},
 {id:'avisos',label:'Avisos y mantenimiento'},
 {id:'informes',label:'Informes de fallo'}
];
export const improvementPrefix='Mejora: ';

export function formatFailureReport({title='',moduleName='',symptom='',impact='',cause='',steps=''}={}){
 const t=String(title||'Incidencia sin título').trim();
 const mod=String(moduleName||'General').trim();
 const sym=String(symptom||'—').trim();
 const imp=String(impact||'—').trim();
 const cau=String(cause||'Pendiente de diagnóstico').trim();
 const stp=String(steps||'—').trim();
 return [
  `## Informe de fallo: ${t}`,
  `- **Módulo:** ${mod}`,
  `- **Síntoma:** ${sym}`,
  `- **Impacto:** ${imp}`,
  `- **Causa:** ${cau}`,
  `- **Pasos para reproducir:** ${stp}`
 ].join('\n');
}

export const DEFAULT_MOVEMENT_SCHEDULES=[
 {id:'sleep',group:'idle',label:'Descansando',enabled:true,ranges:[],styles:'all'},
 {id:'dance',group:'idle',label:'Bailando',enabled:true,ranges:[],styles:'all'},
 {id:'walk',group:'idle',label:'Caminando',enabled:true,ranges:[],styles:'all'},
 {id:'bocata',group:'idle',label:'Comiendo / Merienda',enabled:true,ranges:[],styles:'all'},
 {id:'smoke',group:'idle',label:'Liando un pitillo',enabled:true,ranges:[],styles:['chico_gafas','chica_rock']},
 {id:'peta',group:'idle',label:'Fumándose un peta',enabled:true,ranges:[],styles:['chico_gafas']},
 {id:'beer',group:'idle',label:'Tomando una cerveza',enabled:true,ranges:[],styles:['chico_gafas']},
 {id:'kitty',group:'idle',label:'Acariciando a Kitty',enabled:true,ranges:[],styles:['chico_gafas','chica_rock']},
 {id:'laptop',group:'work',label:'Trabajando (portátil)',enabled:true,ranges:[],styles:'all'},
 {id:'think',group:'work',label:'Pensando / Idea',enabled:true,ranges:[],styles:'all'}
];

export function movementsForMascotStyle(style='cat_real'){
 return DEFAULT_MOVEMENT_SCHEDULES.filter(m=>m.styles==='all'||(Array.isArray(m.styles)&&m.styles.includes(style)));
}

export function normalizeMovementSchedules(raw,style=null){
 const map=raw&&typeof raw==='object'?raw:{};
 const list=style?movementsForMascotStyle(style):DEFAULT_MOVEMENT_SCHEDULES;
 return list.map(d=>{
  const cur=map[d.id]&&typeof map[d.id]==='object'?map[d.id]:{};
  let ranges=Array.isArray(cur.ranges)?cur.ranges.filter(r=>r&&/^\d{2}:\d{2}$/.test(r.start||'')&&/^\d{2}:\d{2}$/.test(r.end||'')).map(r=>({start:r.start,end:r.end})):[];
  if(!ranges.length&&/^\d{2}:\d{2}$/.test(cur.start||'')&&/^\d{2}:\d{2}$/.test(cur.end||'')){
   ranges=[{start:cur.start,end:cur.end}];
  }
  return {id:d.id,group:d.group,label:d.label,enabled:cur.enabled!==false,ranges};
 });
}

export function renderMascotSchedulesMarkup(style='cat_real',rawSchedules=null){
 const items=normalizeMovementSchedules(rawSchedules,style);
 return [['idle','En espera (sin peticiones)'],['work','Al pedirle tareas / funciones']].map(([grp,title])=>`
  <div class="totus-ai-schedule-group">
   <span class="totus-ai-schedule-group-title">${esc(title)}</span>
   ${items.filter(m=>m.group===grp).map(m=>`<div class="totus-ai-schedule-item" data-ms-sched="${esc(m.id)}">
    <div class="totus-ai-schedule-head">
     <label class="totus-ai-schedule-name"><input type="checkbox" data-ms-sched-on ${m.enabled?'checked':''}><span>${esc(m.label)}</span></label>
     <span class="totus-ai-sched-mode" data-ms-sched-mode>${m.ranges.length?m.ranges.map(r=>esc(r.start+'–'+r.end)).join(', '):'Según actividad'}</span>
     <button type="button" class="totus-ai-sched-play" data-ms-sched-play="${esc(m.id)}" title="Ver este movimiento">▶</button>
     ${m.ranges.length?'<button type="button" class="totus-ai-sched-toggle" data-ms-sched-toggle title="Mostrar/ocultar franjas">▾</button>':''}
     <button type="button" class="totus-ai-sched-add" data-ms-sched-add title="Añadir franja horaria">+ Franja</button>
    </div>
    <div class="totus-ai-schedule-slots" data-ms-sched-slots${m.ranges.length?'':' hidden'}>
     ${m.ranges.map(r=>`<div class="totus-ai-schedule-slot" data-ms-sched-slot>
      <input type="time" data-ms-sched-start value="${esc(r.start)}">
      <span>–</span>
      <input type="time" data-ms-sched-end value="${esc(r.end)}">
      <button type="button" class="totus-ai-sched-del" data-ms-sched-del title="Quitar franja">×</button>
     </div>`).join('')}
    </div>
   </div>`).join('')}
  </div>
 `).join('');
}

export function extractMascotSettings(config){
 const b=config?.bubble||{};
 return {
  mascot_style:b.mascot_style||'cat_real',
  mascot_enabled:b.mascot_enabled!==false,
  mascot_size:Number(b.mascot_size)||128,
  label:b.label||'Totus IA',
  mascot_role:b.mascot_role||'',
  mascot_outfit:b.mascot_outfit||'auto',
  proactive_alerts:b.proactive_alerts!==false,
  voice_enabled:b.voice_enabled===true,
  voice_name:b.voice_name||'piper:female',
  voice_rate:Number(b.voice_rate)||1.0,
  mascot_schedules:normalizeMovementSchedules(b.mascot_schedules,b.mascot_style||'cat_real')
 };
}

export function renderMascotSettingsPanel(config,{canOpenZone=false}={}){
 const s=extractMascotSettings(config);
 return `
  <section class="totus-ai-mascot-settings" data-mascot-settings>
   <header class="totus-ai-mascot-settings-head">
    <strong>Ajustes de la mascota</strong>
    <button type="button" class="btn secondary" data-mascot-quick-toggle style="margin-left:auto;margin-right:8px;padding:4px 10px;font-size:12px">${s.mascot_enabled?'Desactivar':'Activar'}</button>
    <button type="button" class="totus-ai-bubble-icon-btn" data-mascot-close title="Volver">✕</button>
   </header>
   <div class="totus-ai-mascot-settings-body">
    <label class="check-field">
     <input type="checkbox" data-ms-field="mascot_enabled" ${s.mascot_enabled?'checked':''}>
     <span>Mostrar mascota en la interfaz</span>
    </label>
    <label>Mascota
     <select data-ms-field="mascot_style">
      ${MASCOT_CHOICES.map(m=>`<option value="${esc(m.id)}" ${m.id===s.mascot_style?'selected':''}>${esc(m.label)}</option>`).join('')}
     </select>
    </label>
    <label>Nombre visible
     <input type="text" maxlength="40" data-ms-field="label" value="${esc(s.label)}">
    </label>
    <label>Rol visible
     <input type="text" maxlength="80" data-ms-field="mascot_role" value="${esc(s.mascot_role)}">
    </label>
    <label>Outfit / Disfraz
     <select data-ms-field="mascot_outfit">
      <option value="auto" ${s.mascot_outfit==='auto'?'selected':''}>Automático según fecha</option>
      <option value="normal" ${s.mascot_outfit==='normal'?'selected':''}>Normal (todo el año)</option>
      <option value="navidad" ${s.mascot_outfit==='navidad'?'selected':''}>🎅 Navidad (Papá Noel)</option>
     </select>
    </label>
    <label><span>Tamaño (<span data-ms-size-val>${s.mascot_size}</span> px)</span>
     <input type="range" min="80" max="200" step="1" data-ms-field="mascot_size" value="${s.mascot_size}">
    </label>
    <label class="check-field">
     <input type="checkbox" data-ms-field="proactive_alerts" ${s.proactive_alerts?'checked':''}>
     <span>Avisos proactivos en la burbuja</span>
    </label>
    <label class="check-field">
     <input type="checkbox" data-ms-field="voice_enabled" ${s.voice_enabled?'checked':''}>
     <span>Responder con voz Piper</span>
    </label>
    <label>Voz
     <select data-ms-field="voice_name">
      ${PIPER_VOICES.map(v=>`<option value="${esc(v.id)}" ${v.id===s.voice_name?'selected':''}>${esc(v.label)}</option>`).join('')}
     </select>
    </label>
    <label><span>Velocidad (<span data-ms-rate-val>${s.voice_rate.toFixed(2)}</span>x)</span>
     <input type="range" min="0.7" max="1.5" step="0.05" data-ms-field="voice_rate" value="${s.voice_rate}">
    </label>
    <details class="totus-ai-mascot-schedules" open>
     <summary class="totus-ai-schedules-summary"><strong>Protocolo y horarios por movimiento</strong><span class="totus-ai-sched-chevron">▾</span></summary>
     <small class="muted">Sin franjas horarias: al pedirle tareas usa <b>Trabajando / Pensando / Idea</b>; en espera rota entre los movimientos activos de reposo.</small>
     <div data-ms-schedules-box>
      ${renderMascotSchedulesMarkup(s.mascot_style,config?.bubble?.mascot_schedules)}
     </div>
    </details>
   </div>
   <footer class="totus-ai-mascot-settings-foot">
    <button type="button" class="btn primary" data-mascot-save>Guardar ajustes</button>
    ${canOpenZone?'<button type="button" class="btn link" data-mascot-open-zone>Configuración interna en Zona IA →</button>':''}
   </footer>
  </section>
 `;
}

export function renderAiNotebookPanel({
 section='notas',
 notes=[],
 alerts=[],
 reports=[]
}={}){
 const tabs=NOTEBOOK_SECTIONS.map(s=>`<button type="button" class="totus-ai-bubble-mode ${section===s.id?'active':''}" data-nb-tab="${s.id}">${esc(s.label)}</button>`).join('');
 let body='';
 if(section==='mejoras'){
  body=`
   <div class="totus-ai-nb-form">
    <input type="text" data-nb-note-input placeholder="Proponer una mejora…" maxlength="480">
    <button type="button" class="btn primary" data-nb-add-note>Guardar mejora</button>
   </div>
   ${notes.length?`<ul class="totus-ai-nb-list">${notes.map(n=>`<li><span>${esc(n.content.slice(improvementPrefix.length))}</span><button type="button" aria-label="Eliminar mejora" data-nb-del-note="${esc(n.id)}">✕</button></li>`).join('')}</ul>`:'<p class="small muted">Sin mejoras registradas.</p>'}
  `;
 }else if(section==='notas'){
  body=`
   <div class="totus-ai-nb-form">
    <input type="text" data-nb-note-input placeholder="Añadir nota al cuaderno de la IA…" maxlength="500">
    <button type="button" class="btn primary" data-nb-add-note>Guardar</button>
   </div>
   ${notes.length?`<ul class="totus-ai-nb-list">${notes.map(n=>`<li><span><b>[${esc(n.category||'nota')}]</b> ${esc(n.content||'')}</span><button type="button" data-nb-del-note="${esc(n.id)}">✕</button></li>`).join('')}</ul>`:'<p class="small muted">Sin notas en el cuaderno.</p>'}
  `;
 }else if(section==='avisos'){
  body=`
   <div class="inline-actions" style="margin-bottom:8px">
    <button type="button" class="btn secondary" data-nb-check-maintenance>Comprobar colas y conectores</button>
   </div>
   ${alerts.length?`<ul class="totus-ai-nb-list">${alerts.map(a=>`<li><span>${esc(a.text||String(a))}</span></li>`).join('')}</ul>`:'<p class="small muted">Sin avisos de mantenimiento pendientes.</p>'}
  `;
 }else if(section==='informes'){
  body=`
   <div class="totus-ai-nb-form stack">
    <input type="text" data-nb-rep-title placeholder="Título del fallo" maxlength="120">
    <input type="text" data-nb-rep-mod placeholder="Módulo afectado (ej. TotusTPV, Productos)" maxlength="60">
    <textarea rows="2" data-nb-rep-symptom placeholder="Qué ocurre exactamente…" maxlength="210"></textarea>
    <button type="button" class="btn primary" data-nb-add-report>Registrar informe de fallo</button>
   </div>
   ${reports.length?`<ul class="totus-ai-nb-list">${reports.map(r=>`<li><pre class="small">${esc(r.content||'')}</pre><button type="button" data-nb-del-note="${esc(r.id)}">✕</button></li>`).join('')}</ul>`:'<p class="small muted">Sin informes de fallo registrados.</p>'}
  `;
 }
 return `<div class="totus-ai-nb" data-ai-notebook><div class="totus-ai-bubble-modes">${tabs}</div><div class="totus-ai-nb-body">${body}</div></div>`;
}
