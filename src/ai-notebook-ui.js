import {esc} from './utils.js?v=10e6d3416879f057d87e4680db9c94319c6b79aa';
import {PIPER_VOICES} from './piper-tts.js?v=10e6d3416879f057d87e4680db9c94319c6b79aa';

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
 {id:'avisos',label:'Avisos y mantenimiento'},
 {id:'informes',label:'Informes de fallo'}
];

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

export function extractMascotSettings(config){
 const b=config?.bubble||{};
 return {
  mascot_style:b.mascot_style||'cat_real',
  mascot_size:Number(b.mascot_size)||128,
  label:b.label||'Totus IA',
  mascot_role:b.mascot_role||'',
  proactive_alerts:b.proactive_alerts!==false,
  voice_enabled:b.voice_enabled===true,
  voice_name:b.voice_name||'piper:female',
  voice_rate:Number(b.voice_rate)||1.0,
  schedule_work_start:b.schedule_work_start||'09:00',
  schedule_work_end:b.schedule_work_end||'20:00',
  schedule_snack_start:b.schedule_snack_start||'10:30',
  schedule_snack_end:b.schedule_snack_end||'11:15',
  schedule_lunch_start:b.schedule_lunch_start||'13:30',
  schedule_lunch_end:b.schedule_lunch_end||'16:00'
 };
}

export function renderMascotSettingsPanel(config,{canOpenZone=false}={}){
 const s=extractMascotSettings(config);
 return `
  <section class="totus-ai-mascot-settings" data-mascot-settings>
   <header class="totus-ai-mascot-settings-head">
    <strong>Ajustes de la mascota</strong>
    <button type="button" class="totus-ai-bubble-icon-btn" data-mascot-close title="Volver">✕</button>
   </header>
   <div class="totus-ai-mascot-settings-body">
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
    <div class="totus-ai-mascot-schedules">
     <strong>Horarios de movimientos</strong>
     <div class="totus-ai-schedule-row">
      <span>Trabajo</span>
      <input type="time" data-ms-field="schedule_work_start" value="${esc(s.schedule_work_start)}">
      <input type="time" data-ms-field="schedule_work_end" value="${esc(s.schedule_work_end)}">
     </div>
     <div class="totus-ai-schedule-row">
      <span>Almuerzo</span>
      <input type="time" data-ms-field="schedule_snack_start" value="${esc(s.schedule_snack_start)}">
      <input type="time" data-ms-field="schedule_snack_end" value="${esc(s.schedule_snack_end)}">
     </div>
     <div class="totus-ai-schedule-row">
      <span>Comida</span>
      <input type="time" data-ms-field="schedule_lunch_start" value="${esc(s.schedule_lunch_start)}">
      <input type="time" data-ms-field="schedule_lunch_end" value="${esc(s.schedule_lunch_end)}">
     </div>
     <small class="muted">Fuera de estos tramos entra en descanso (dormir / bailar).</small>
    </div>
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
 if(section==='notas'){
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
