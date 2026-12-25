import {capitalize,storeDisplayName} from './utils.js?v=c7e43879f87b1e067ce116420cc3668e96207e1c';
import {fieldHelp} from './components.js?v=c7e43879f87b1e067ce116420cc3668e96207e1c';
import {taskDate,taskToday,taskRange,fetchTasks,runTaskCommand,taskInput,taskVisibleRows,addTaskDays,TASK_STATES,TASK_PRIORITIES,GEMINI_TASK_ASSIGNEE} from './tasks-core.js?v=c7e43879f87b1e067ce116420cc3668e96207e1c';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(v,label,selected)=>'<option value="'+esc(v)+'" '+(String(v??'')===String(selected??'')?'selected':'')+'>'+esc(label)+'</option>';
const taskButton=(label,action,attrs='',kind='secondary')=>'<button type="button" class="btn '+kind+'" data-task="'+action+'" '+attrs+'>'+esc(label)+'</button>';
const display=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const TASK_COLORS=[['','Por defecto'],['#2563eb','Azul'],['#0d9488','Esmeralda'],['#d97706','Ámbar'],['#7c3aed','Violeta'],['#db2777','Rosa']];
const TASK_ROBOTS=[['','Sin muñeco'],['totusnumerus.png','TotusNumerus'],['flujito.png','Flujito'],['pixelin.png','Pixelín'],['systotus.png','Systotus'],['webin.png','Webin'],['totusprime.png','TotusPrime']];
const taskRobotUrl=file=>file?new URL('../assets/mascots/davinia-tareas/'+file,import.meta.url).href:'';
const TASK_STYLE_KEY='totus.task_style.v1';
function loadTaskStyles(){try{return JSON.parse(localStorage.getItem(TASK_STYLE_KEY)||'{}');}catch{return {};}}
function saveTaskStyle(id,style){if(!id)return;try{const m=loadTaskStyles();if(!style?.color&&!style?.robot)delete m[id];else m[id]=style;localStorage.setItem(TASK_STYLE_KEY,JSON.stringify(m));}catch{}}

function quickDateOptions(base){
 const add=n=>addTaskDays(base,n);
 const d=new Date(base+'T12:00:00Z'),dow=d.getUTCDay();
 const nextMon=add(dow===1?7:(8-dow)%7);
 return [[base,'Hoy'],[add(1),'Mañana'],[nextMon,'Próx. lunes'],[add(7),'+1 semana']];
}
const QUICK_TIMES=[['09:00','09:00'],['11:00','11:00'],['13:00','13:00'],['17:00','17:00'],['20:00','20:00'],['','Sin hora']];

export function openQuickTaskModal({rpc,actor,stores=[],people=[],date=null,onSaved=()=>{}}){
 const start=date||taskToday(),client_id=crypto.randomUUID(),assigned=actor()||'';
 const qDates=quickDateOptions(taskToday());
 const stylePickerHtml=`<fieldset class="tasks-style-picker"><legend>Toque visual de la tarea</legend>
  <div class="tasks-color-row" role="radiogroup" aria-label="Color de la tarea"><span>Color</span>${TASK_COLORS.map(([hex,label])=>`<label class="tasks-color-opt"><input type="radio" name="task_color" value="${esc(hex)}" ${hex===''?'checked':''}><i style="background:${hex||'var(--accent,#2563eb)'}"></i><small>${esc(label)}</small></label>`).join('')}</div>
  <div class="tasks-robot-row" role="radiogroup" aria-label="Muñeco de la tarea"><span>Muñeco</span>${TASK_ROBOTS.map(([file,label])=>`<label class="tasks-robot-opt"><input type="radio" name="task_robot" value="${esc(file)}" ${file===''?'checked':''}>${file?`<img src="${esc(taskRobotUrl(file))}" alt="${esc(label)}">`:'<span class="tasks-robot-none">—</span>'}<small>${esc(label)}</small></label>`).join('')}</div>
 </fieldset>`;
 const dlg=document.createElement('dialog');
 dlg.className='tasks-dialog';
 dlg.innerHTML='<form><header><h2>Nueva tarea</h2>'+taskButton('Cerrar','close')+'</header><div class="tasks-dialog-body"><div class="tasks-form"><label>Título<input name="title" maxlength="160" required placeholder="¿Qué hay que hacer?"></label><label>Descripción<textarea name="description" maxlength="12000" rows="3" placeholder="Detalles o notas opcionales"></textarea></label>'+stylePickerHtml+
 '<fieldset data-series><legend>Fecha, horario y equipo</legend><div class="tasks-quick-row"><span>Fecha rápida</span><div class="tasks-quick-chips">'+qDates.map(([val,lbl])=>`<button type="button" class="tasks-chip-btn ${val===start?'is-active':''}" data-quick-date="${val}">${esc(lbl)}</button>`).join('')+'</div></div><div class="tasks-quick-row"><span>Hora rápida</span><div class="tasks-quick-chips">'+QUICK_TIMES.map(([val,lbl])=>`<button type="button" class="tasks-chip-btn" data-quick-time="${val}">${esc(lbl)}</button>`).join('')+'</div></div><div class="form-grid"><label>Primera fecha<input name="starts_on" type="date" required value="'+start+'"></label><label>Hora (Madrid)<input name="starts_time" type="time" value=""></label><label>Tienda<select name="store_id">'+opt('','General','')+stores.map(s=>opt(s.id,s.name,'')).join('')+'</select></label><label>Responsable<select name="assigned_email">'+opt('','Sin asignar',assigned)+people.map(p=>opt(p.email,p.name,assigned)).join('')+'</select></label><label>Prioridad<select name="priority">'+Object.entries(TASK_PRIORITIES).map(([k,v])=>opt(k,v,'normal')).join('')+'</select></label><label>Repetir<select name="repeat_kind">'+[['once','Una sola vez'],['daily','Diaria'],['weekly','Semanal'],['monthly','Mensual']].map(([k,v])=>opt(k,v,'once')).join('')+'</select></label><label>Cada cuántos<input name="repeat_every" type="number" min="1" max="365" value="1"></label><label>Último día (opcional)<input name="ends_on" type="date" value=""></label></div><div data-weekdays>'+['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map((d,i)=>'<label class="task-check"><input type="checkbox" name="weekday" value="'+i+'" '+(new Date(start+'T12:00Z').getUTCDay()===i?'checked':'')+'>'+d+'</label>').join('')+'</div><label>Pasos de comprobación (uno por línea)<textarea name="checklist" rows="3"></textarea></label></fieldset></div><p role="alert" data-error hidden></p></div><footer>'+taskButton('Cancelar','close')+'<button class="btn primary" type="submit">Guardar</button></footer></form>';
 document.body.append(dlg);
 dlg.showModal();
 const formEl=dlg.querySelector('form');
 const wd=formEl.querySelector('[data-weekdays]'),rep=formEl.querySelector('[name="repeat_kind"]');
 const syncWd=()=>{if(wd&&rep)wd.hidden=rep.value!=='weekly';};
 syncWd();
 formEl.addEventListener('change',syncWd);
 dlg.querySelectorAll('[data-task="close"]').forEach(b=>b.onclick=()=>{dlg.close();dlg.remove();});
 dlg.addEventListener('cancel',e=>{e.preventDefault();dlg.close();dlg.remove();});
 formEl.addEventListener('click',e=>{
  const db=e.target.closest('[data-quick-date]');
  if(db){const inp=formEl.querySelector('[name="starts_on"]');if(inp)inp.value=db.dataset.quickDate;formEl.querySelectorAll('[data-quick-date]').forEach(x=>x.classList.toggle('is-active',x===db));return;}
  const tb=e.target.closest('[data-quick-time]');
  if(tb){const inp=formEl.querySelector('[name="starts_time"]');if(inp)inp.value=tb.dataset.quickTime;formEl.querySelectorAll('[data-quick-time]').forEach(x=>x.classList.toggle('is-active',x===tb));}
 });
 formEl.onsubmit=async e=>{
  e.preventDefault();
  const submitBtn=formEl.querySelector('[type="submit"]'),errBox=dlg.querySelector('[data-error]');
  if(submitBtn)submitBtn.disabled=true;
  if(errBox)errBox.hidden=true;
  try{
   const v=Object.fromEntries(new FormData(formEl));
   v.weekdays=[...formEl.querySelectorAll('[name="weekday"]:checked')].map(x=>Number(x.value));
   const chosenStyle={color:v.task_color||'',robot:v.task_robot||''};
   const input=taskInput(v);
   const res=await runTaskCommand(rpc,'save',{client_id,task_id:null,occurrence_version:null,task_version:null,scheduled_on:null,scope:'future',source_message_id:null,task:input});
   saveTaskStyle(res?.task_id||res?.id||client_id,chosenStyle);
   dlg.close();dlg.remove();
   await onSaved();
  }catch(err){
   if(errBox){errBox.textContent=err?.message||String(err);errBox.hidden=false;}
   if(submitBtn)submitBtn.disabled=false;
  }
 };
}

/** Operational controller. No accounting mutations or browser persistence. */
export function createTasks({rpc,actor,can=()=>true,onError=()=>{},onSource=()=>{},confirm=async()=>false}){
 const btn=(label,action,attrs='',kind='secondary')=>{const permission=['new','day-new'].includes(action)?'create':['archive','restore','delete','deleted','delete-archived','recover-deleted'].includes(action)?'delete':action==='edit'?'edit':'view';return can(permission)?taskButton(label,action,attrs,kind):'';};
 let host=null,dialog=null,busy=false,epoch=0,anchor=taskToday(),view='month',filter={store:'',person:'',status:'',query:''},data={rows:[],stores:[],people:[]},timer=null,owner='';
 const person=e=>storeDisplayName(data.people.find(p=>p.email===e)?.name)||e||'Sin asignar';
 const store=id=>storeDisplayName(data.stores.find(s=>s.id===id)?.name||'General');
 const row=(id,d)=>data.rows.find(r=>r.task_id===id&&r.scheduled_on===d);
 const visible=()=>taskVisibleRows(data.rows,filter);
 const close=()=>{dialog?.close();dialog?.remove();dialog=null;};
 const ask=async message=>{const held=dialog;held?.close();try{return await confirm(message);}finally{if(held&&dialog===held&&held.isConnected)held.showModal();}};
 const transition=async action=>{if(dialog?.dataset.dirty==='true'&&!await ask('Hay cambios sin guardar. ¿Salir de la ficha sin guardarlos?'))return;return action();};
 const error=e=>{onError(e.message);const box=dialog?.querySelector('[data-error]')||host?.querySelector('[data-error]');if(box){box.textContent=e.message;box.hidden=false;}};
 function modal(title,body,save){
  close();dialog=document.createElement('dialog');dialog.className='tasks-dialog';dialog.innerHTML='<form><header><h2>'+esc(title)+'</h2>'+btn('Cerrar','close')+'</header><div class="tasks-dialog-body">'+body+'<p role="alert" data-error hidden></p></div><footer>'+btn('Cancelar','close')+(save?'<button class="btn primary" type="submit">Guardar</button>':'')+'</footer></form>';document.body.append(dialog);dialog.showModal();
  dialog.querySelectorAll('[data-task="close"]').forEach(b=>b.onclick=()=>requestClose().catch(error));
  dialog.addEventListener('input',()=>dialog.dataset.dirty='true');const currentDialog=dialog;const requestClose=async()=>{if(currentDialog.dataset.dirty==='true'){currentDialog.close();if(!await confirm('¿Salir de la ficha sin guardar los cambios?')){currentDialog.showModal();return;}}close();};dialog.addEventListener('cancel',e=>{e.preventDefault();requestClose().catch(error);});
  dialog.querySelector('form').onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const form=e.currentTarget;form.querySelector('[type="submit"]').disabled=true;try{await save(form);close();await refresh();}catch(e){error(e);}finally{busy=false;if(form.isConnected)form.querySelector('[type="submit"]').disabled=false;}};
 }
 async function command(action,payload){const permission=action==='archive'?'delete':action==='save'&&!payload.task_id?'create':'edit';if(!can(permission))throw new Error('No tienes permiso para esta acción en Tareas.');return runTaskCommand(rpc,action,payload);}
 function card(r){
  const overdue=r.scheduled_on<taskToday()&&!['done','cancelled'].includes(r.state);
  const st=loadTaskStyles()[String(r.task_id||'')]||{};
  const styleAttr=st.color?` style="--task-accent:${esc(st.color)}"`:'';
  const mascot=st.robot?`<img class="task-mascot" src="${esc(taskRobotUrl(st.robot))}" alt="" loading="lazy">`:'';
  return '<button type="button" class="task-chip '+esc(r.state)+(overdue?' overdue':'')+(st.color?' has-custom-color':'')+'"'+styleAttr+' data-task="detail" data-id="'+esc(r.task_id)+'" data-date="'+r.scheduled_on+'">'+mascot+'<strong>'+esc(r.title)+'</strong><small>'+esc(store(r.store_id))+' · '+esc(person(r.assigned_email))+'</small><span>'+esc(TASK_STATES[r.state])+(overdue?' · Vencida':'')+(r.priority==='high'?' · Prioridad alta':'')+'</span></button>';
 }
 function paint(){
  if(!host)return;const rows=visible().slice().sort((a,b)=>a.scheduled_on.localeCompare(b.scheduled_on)||(a.priority==='high'?-1:0)-(b.priority==='high'?-1:0)||a.title.localeCompare(b.title,'es')),range=taskRange(anchor,view);const overdue=rows.filter(r=>r.scheduled_on<taskToday()&&!['done','cancelled'].includes(r.state)).length;
  host.innerHTML='<section class="tasks-module" tabindex="-1" aria-label="Organización de tareas"><div class="card card-pad"><div class="section-head"><div><h2>Tareas del equipo</h2><p>Qué hay que hacer, quién lo hace y para qué día.</p></div>'+btn('Nueva tarea','new','','primary')+'</div><div class="tasks-filters"><label>Tienda<select data-filter="store">'+opt('','Todas',filter.store)+data.stores.map(s=>opt(s.id,storeDisplayName(s.name),filter.store)).join('')+'</select></label><label>Responsable<select data-filter="person">'+opt('','Todos',filter.person)+data.people.map(p=>opt(p.email,p.name,filter.person)).join('')+'</select></label><label>Estado<select data-filter="status">'+opt('','Todos',filter.status)+Object.entries(TASK_STATES).map(([k,v])=>opt(k,v,filter.status)).join('')+'</select></label><label>Buscar<input data-filter="query" value="'+esc(filter.query)+'" placeholder="Título, descripción o persona" maxlength="200"></label>'+btn('Aplicar','filter','','primary')+btn('Mis tareas','mine')+btn('Limpiar','clear')+'</div><p data-error role="alert" hidden></p></div>'+
  '<div class="card card-pad"><div class="tasks-toolbar"><div class="inline-actions tasks-period-nav">'+btn('Anterior','prev')+btn('Hoy','today')+btn('Siguiente','next')+'</div><h3 class="tasks-period-title">'+esc(view==='day'?display(anchor):view==='week'?display(range.from)+' — '+display(range.to):capitalize(new Date(anchor+'T12:00Z').toLocaleDateString('es-ES',{month:'long',year:'numeric',timeZone:'UTC'})))+'</h3><div class="tasks-calendar-controls"><div class="inline-actions tasks-view-switch" role="group" aria-label="Vista del calendario">'+['month','week','day','list'].map((v,i)=>btn(['Mes','Semana','Día','Lista'][i],'view','data-view="'+v+'" '+(view===v?'aria-pressed="true"':''),view===v?'primary':'secondary')).join('')+'</div><label class="tasks-date-jump">Ir a fecha<input type="date" data-task-anchor value="'+anchor+'" data-draft-ignore></label>'+fieldHelp('Usar el calendario','Pulsa una fecha para ver su agenda. En Mes se muestran hasta tres tareas por día; Ver más abre todas. Atajos dentro del calendario: D día, W semana, M mes, A lista, T hoy y C crear. Alt + flechas cambia de periodo. No se activan al escribir en campos.')+'<div class="inline-actions tasks-file-actions" role="group" aria-label="Acciones de tareas">'+btn('Actualizar','refresh')+btn('Archivadas','archived')+btn('Eliminadas','deleted')+'</div></div></div><p class="muted small">'+rows.length+' tareas en el periodo · '+rows.filter(r=>r.state==='done').length+' completadas · '+overdue+' vencidas</p>'+
  (view==='list'?'<div class="tasks-list">'+([...new Set(rows.map(r=>r.scheduled_on))].map(date=>'<section class="task-agenda-group"><h4>'+esc(display(date))+'</h4>'+rows.filter(r=>r.scheduled_on===date).map(card).join('')+'</section>').join('')||'<div class="empty">No hay tareas con estos filtros.</div>')+'</div>':
  '<div class="tasks-calendar '+(view==='day'?'day':view==='week'?'week':'')+'" role="region" aria-label="Calendario de tareas"><div class="tasks-weekdays">'+['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map(x=>'<b><span class="task-weekday-full">'+x+'</span><abbr class="task-weekday-short" title="'+x+'">'+x.slice(0,3)+'</abbr></b>').join('')+'</div><div class="tasks-days">'+Array.from({length:Math.round((Date.parse(range.to)-Date.parse(range.from))/86400000)+1},(_,i)=>{const d=addTaskDays(range.from,i),items=rows.filter(r=>r.scheduled_on===d);return '<section class="task-day '+(d===taskToday()?'today ':'')+(d.slice(0,7)!==anchor.slice(0,7)?'outside':'')+'" aria-label="'+esc(display(d))+'"><header><button type="button" class="task-day-number" data-task="day-view" data-date="'+d+'" aria-label="Ver agenda del '+esc(display(d))+'"><time datetime="'+d+'">'+Number(d.slice(-2))+'</time></button>'+btn('+','day-new','data-date="'+d+'" aria-label="Crear tarea para '+esc(display(d))+'"')+'</header>'+(view==='month'?items.slice(0,3):items).map(card).join('')+(view==='month'&&items.length>3?btn('Ver '+(items.length-3)+' más','day-more','data-date="'+d+'"','secondary task-more'):'')+'</section>';}).join('')+'</div></div>')+'</div></section>';
 }
 async function refresh(){const token=++epoch,who=actor(),range=taskRange(anchor,view);const next=await fetchTasks(rpc,range);if(token!==epoch||who!==actor()||!host)return;data=next;paint();}
 function edit(r=null,source=null,date=null,assignedEmail=actor()){
  if(!can(r?'edit':'create'))throw new Error('No tienes permiso para crear o editar tareas.');
  const start=r?.scheduled_on||date||taskToday(),task=r||{},isNew=!r,client_id=crypto.randomUUID(),assigned=r?(r.assigned_email||''):assignedEmail;
  const curStyle=loadTaskStyles()[String(r?.task_id||'')]||{};
  const qDates=quickDateOptions(taskToday());
  const stylePickerHtml=`<fieldset class="tasks-style-picker"><legend>Toque visual de la tarea</legend>
   <div class="tasks-color-row" role="radiogroup" aria-label="Color de la tarea"><span>Color</span>${TASK_COLORS.map(([hex,label])=>`<label class="tasks-color-opt"><input type="radio" name="task_color" value="${esc(hex)}" ${(curStyle.color||'')===hex?'checked':''}><i style="background:${hex||'var(--accent,#2563eb)'}"></i><small>${esc(label)}</small></label>`).join('')}</div>
   <div class="tasks-robot-row" role="radiogroup" aria-label="Muñeco de la tarea"><span>Muñeco</span>${TASK_ROBOTS.map(([file,label])=>`<label class="tasks-robot-opt"><input type="radio" name="task_robot" value="${esc(file)}" ${(curStyle.robot||'')===file?'checked':''}>${file?`<img src="${esc(taskRobotUrl(file))}" alt="${esc(label)}">`:'<span class="tasks-robot-none">—</span>'}<small>${esc(label)}</small></label>`).join('')}</div>
  </fieldset>`;
  modal(isNew?'Nueva tarea':'Editar tarea','<div class="tasks-form"><label>Título<input name="title" maxlength="160" required value="'+esc(task.title||source?.body?.slice(0,160)||'')+'"></label><label>Descripción<textarea name="description" maxlength="12000" rows="4">'+esc(task.description||source?.body||'')+'</textarea></label>'+stylePickerHtml+
  (!isNew?'<label>Aplicar cambios<select name="scope"><option value="one">Solo esta ocasión (título y descripción)</option><option value="future">Esta y las siguientes</option></select></label>':'')+
  '<fieldset data-series><legend>Organización y repetición</legend><p class="small muted" data-scope-note'+(isNew?' hidden':'')+'>Para cambiar estos campos elige «Esta y las siguientes». El historial anterior se conserva.</p>'+(isNew?'<div class="tasks-quick-row"><span>Fecha rápida</span><div class="tasks-quick-chips">'+qDates.map(([val,lbl])=>`<button type="button" class="tasks-chip-btn ${val===start?'is-active':''}" data-quick-date="${val}">${esc(lbl)}</button>`).join('')+'</div></div>':'')+'<div class="tasks-quick-row"><span>Hora rápida</span><div class="tasks-quick-chips">'+QUICK_TIMES.map(([val,lbl])=>`<button type="button" class="tasks-chip-btn ${(task.starts_time||'')===val&&val!==''?'is-active':''}" data-quick-time="${val}">${esc(lbl)}</button>`).join('')+'</div></div><div class="form-grid"><label>Tienda<select name="store_id">'+opt('','General',task.store_id||source?.store_id)+data.stores.map(s=>opt(s.id,s.name,task.store_id||source?.store_id)).join('')+'</select></label><label>Responsable<select name="assigned_email">'+opt('','Sin asignar',assigned)+data.people.map(p=>opt(p.email,p.name,assigned)).join('')+'</select></label><label>Prioridad<select name="priority">'+Object.entries(TASK_PRIORITIES).map(([k,v])=>opt(k,v,task.priority||'normal')).join('')+'</select></label><label>Primera fecha<input name="starts_on" type="date" required '+(isNew?'':'readonly')+' value="'+start+'"></label><label>Hora (Madrid)<input name="starts_time" type="time" value="'+esc(task.starts_time||'')+'"></label><label>Repetir<select name="repeat_kind">'+[['once','Una sola vez'],['daily','Diaria'],['weekly','Semanal'],['monthly','Mensual']].map(([k,v])=>opt(k,v,task.repeat_kind||'once')).join('')+'</select></label><label>Cada cuántos días, semanas o meses<input name="repeat_every" type="number" min="1" max="365" value="'+(task.repeat_every||1)+'"></label><label>Último día (opcional)<input name="ends_on" type="date" value="'+esc(task.ends_on||'')+'"></label></div><div data-weekdays>'+['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map((d,i)=>'<label class="task-check"><input type="checkbox" name="weekday" value="'+i+'" '+((task.weekdays||[new Date(start+'T12:00Z').getUTCDay()]).includes(i)?'checked':'')+'>'+d+'</label>').join('')+'</div><p class="small muted">Si el día mensual no existe (por ejemplo, el 31), se usa el último día de ese mes.</p><label>Pasos de comprobación (uno por línea)<textarea name="checklist" rows="4">'+esc((task.checklist||[]).join('\n'))+'</textarea></label></fieldset></div>',
  async form=>{const v=Object.fromEntries(new FormData(form));v.weekdays=[...form.querySelectorAll('[name="weekday"]:checked')].map(x=>Number(x.value));const chosenStyle={color:v.task_color||'',robot:v.task_robot||''};if(r&&v.scope==='one'){Object.assign(v,{...r,title:v.title,description:v.description});}
   const input=taskInput(v);const res=await command('save',{client_id,task_id:r?.task_id||null,occurrence_version:r?.occurrence_version||null,task_version:r?.task_version||null,scheduled_on:r?.scheduled_on||null,scope:v.scope||'future',source_message_id:source?.id||null,task:input});
   const savedId=r?.task_id||res?.task_id||res?.id||client_id;saveTaskStyle(savedId,chosenStyle);
  });
  dialog.addEventListener('click',e=>{
   const db=e.target.closest('[data-quick-date]');
   if(db){const inp=dialog.querySelector('[name="starts_on"]');if(inp&&!inp.readOnly)inp.value=db.dataset.quickDate;dialog.querySelectorAll('[data-quick-date]').forEach(x=>x.classList.toggle('is-active',x===db));return;}
   const tb=e.target.closest('[data-quick-time]');
   if(tb){const inp=dialog.querySelector('[name="starts_time"]');if(inp)inp.value=tb.dataset.quickTime;dialog.querySelectorAll('[data-quick-time]').forEach(x=>x.classList.toggle('is-active',x===tb));}
  });
  const series=dialog.querySelector('[data-series]');
  const scheduleNote=document.createElement('p');scheduleNote.className='note';scheduleNote.textContent='Gemini IA consultará la tienda elegida a la hora indicada. Escribe «ventas de hoy» o «stock de [producto]» y deja vacíos los pasos.';
  series.querySelector('.form-grid').after(scheduleNote);
  const update=()=>{
   const disabled=dialog.querySelector('[name="scope"]')?.value==='one';
   series.querySelectorAll('input,select,textarea').forEach(field=>field.disabled=disabled);
   series.querySelector('[data-weekdays]').hidden=series.querySelector('[name="repeat_kind"]').value!=='weekly';
   scheduleNote.hidden=disabled||series.querySelector('[name="assigned_email"]').value!==GEMINI_TASK_ASSIGNEE;
  };
  dialog.addEventListener('change',update);update();
 }
 function detail(r){
  const canWork=can('edit')&&(r.can_manage||r.assigned_email===actor());
  modal(r.title,'<p>'+esc(display(r.scheduled_on))+(r.starts_time?' · '+esc(r.starts_time):'')+' · '+esc(store(r.store_id))+' · '+esc(person(r.assigned_email))+'</p><p class="tasks-description">'+esc(r.description)+'</p>'+
  '<div class="tasks-checklist">'+r.checklist.map((text,i)=>'<label class="task-check"><input type="checkbox" name="checked" value="'+i+'" '+(r.checked.includes(i)?'checked':'')+' '+(!canWork?'disabled':'')+'>'+esc(text)+'</label>').join('')+'</div><label>Estado<select name="state" '+(!canWork?'disabled':'')+'>'+Object.entries(TASK_STATES).map(([k,v])=>opt(k,v,r.state)).join('')+'</select></label><label>Resultado o notas<textarea name="result" maxlength="12000" rows="4" '+(!canWork?'readonly':'')+'>'+esc(r.result)+'</textarea></label><div class="inline-actions">'+(r.can_manage?btn('Editar configuración','edit')+btn('Archivar tarea','archive')+btn('Eliminar tarea','delete','','danger'):'')+(r.source?btn('Ver conversación y adjuntos','source'):'')+btn('Historial','history')+'</div>',
  canWork?async form=>{const v=Object.fromEntries(new FormData(form));await command('occurrence',{task_id:r.task_id,task_version:r.task_version,scheduled_on:r.scheduled_on,occurrence_version:r.occurrence_version,state:v.state,result:v.result,checked:[...form.querySelectorAll('[name="checked"]:checked')].map(x=>Number(x.value))});}:null);
  dialog.querySelector('[data-task="history"]')?.addEventListener('click',()=>transition(async()=>{const events=await rpc('totus_task_history',{p_task:r.task_id});modal('Historial de la tarea',events.length?events.map(e=>'<p><b>'+esc(({save:'Configuración guardada',occurrence:'Estado actualizado',archive:'Tarea archivada o recuperada',delete:'Tarea eliminada',restore_deleted:'Tarea recuperada'})[e.action]||e.action)+'</b> · '+esc(e.actor)+'<br><small>'+esc(new Date(e.created_at).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}))+(e.scheduled_on?' · '+esc(display(e.scheduled_on)):'')+(e.detail?.state?' · '+esc(TASK_STATES[e.detail.state]||e.detail.state):'')+'</small></p>').join(''):'<p>Sin cambios registrados.</p>',null);}).catch(error));
  dialog.querySelector('[data-task="edit"]')?.addEventListener('click',()=>transition(()=>edit(r)).catch(error));
  dialog.querySelector('[data-task="source"]')?.addEventListener('click',()=>transition(async()=>{close();await onSource(r.source);}).catch(error));
  dialog.querySelector('[data-task="delete"]')?.addEventListener('click',()=>removeTask(r));
  dialog.querySelector('[data-task="archive"]')?.addEventListener('click',async()=>{if(busy)return;if(!await ask('¿Archivar esta tarea y sus próximas ocasiones? El historial se conserva. Los campos de la ficha sin guardar no se conservarán.'))return;busy=true;try{await command('archive',{task_id:r.task_id,task_version:r.task_version});close();await refresh();}catch(e){error(e);}finally{busy=false;}});
 }
 async function removeTask(t,restore=false){
  if(busy||!can('delete')||!t?.can_manage)return;const who=owner,stamp=epoch;
  if(!await ask(restore?'¿Recuperar esta tarea eliminada?':'¿Eliminar esta tarea y sus próximas apariciones? No se borran la conversación, los documentos ni el historial. Puedes recuperarla en Eliminadas.'))return;
  if(who!==actor()||stamp!==epoch||!host)return;busy=true;
  try{await rpc('totus_task_remove',{p_task_id:t.task_id,p_task_version:t.task_version,p_restore:restore});if(who!==actor()||stamp!==epoch||!host)return;close();await refresh();}catch(e){if(who===actor())error(e);}finally{busy=false;}
 }
 function purgeTask(t){
  if(busy||!can('delete')||!t?.can_manage)return;
  const who=owner,stamp=epoch;
  modal('Eliminar tarea definitivamente','<p><b>'+esc(t.title)+'</b></p><div class="note warn">Se borrarán esta tarea, sus apariciones y su historial de tarea. No podrá recuperarse desde Eliminadas. Se conservarán la conversación, los documentos y un registro de la eliminación en Log.</div><label>Escribe ELIMINAR TAREA<input name="purge_confirmation" autocomplete="off"></label><p data-purge-error role="alert"></p><button type="button" class="btn danger" data-purge-confirm disabled>Eliminar definitivamente</button>',null);
  const form=dialog,input=form.querySelector('[name=purge_confirmation]'),button=form.querySelector('[data-purge-confirm]');
  input.oninput=()=>{button.disabled=input.value.trim()!=='ELIMINAR TAREA';};
  button.onclick=async()=>{
   if(busy||who!==actor()||stamp!==epoch||dialog!==form||input.value.trim()!=='ELIMINAR TAREA')return;
   busy=true;button.disabled=true;
   try{await rpc('totus_task_purge',{p_task_id:t.task_id,p_task_version:t.task_version,p_confirmation:input.value.trim()});if(who!==actor()||stamp!==epoch||dialog!==form)return;close();await refresh();}
   catch(e){if(who===actor()&&dialog===form){form.querySelector('[data-purge-error]').textContent=e.message||String(e);button.disabled=false;}}
   finally{busy=false;}
  };
 }
 async function click(e){
  const b=e.target.closest('[data-task]');if(!b||busy)return;
  try{const action=b.dataset.task;
   if(action==='deleted'){
    modal('Tareas eliminadas',(data.deleted_tasks||[]).length?data.deleted_tasks.map(t=>'<div class="summary-row"><span>'+esc(t.title)+'</span>'+(t.can_manage?btn('Recuperar tarea','recover-deleted','data-id="'+esc(t.task_id)+'"')+(can('delete')?taskButton('Eliminar definitivamente','purge-deleted','data-id="'+esc(t.task_id)+'"','danger'):''):'')+'</div>').join(''):'<p>No hay tareas eliminadas.</p>',null);
    dialog.querySelectorAll('[data-task=recover-deleted]').forEach(b=>b.onclick=()=>removeTask(data.deleted_tasks.find(t=>t.task_id===b.dataset.id),true));
    dialog.querySelectorAll('[data-task=purge-deleted]').forEach(b=>b.onclick=()=>purgeTask(data.deleted_tasks.find(t=>t.task_id===b.dataset.id)));return;
   }
   if(action==='archived'){
    modal('Tareas archivadas',(data.archived_tasks||[]).length?(data.archived_tasks||[]).map(t=>'<div class="summary-row"><span>'+esc(t.title)+'</span>'+(t.can_manage?btn('Recuperar','restore','data-id="'+esc(t.task_id)+'"')+btn('Eliminar','delete-archived','data-id="'+esc(t.task_id)+'"','danger'):'')+'</div>').join(''):'<p>No hay tareas archivadas.</p>',null);
    dialog.querySelectorAll('[data-task=delete-archived]').forEach(b=>b.onclick=()=>removeTask(data.archived_tasks.find(t=>t.task_id===b.dataset.id)));
    dialog.querySelectorAll('[data-task="restore"]').forEach(b=>b.onclick=async()=>{if(busy)return;busy=true;try{const t=data.archived_tasks.find(t=>t.task_id===b.dataset.id);await command('archive',{task_id:t.task_id,task_version:t.task_version,archived:false});close();await refresh();}catch(e){error(e);}finally{busy=false;}});return;
   }
   if(action==='day-more'){const items=visible().filter(r=>r.scheduled_on===b.dataset.date);modal('Agenda · '+display(b.dataset.date),'<div class="task-day-agenda">'+items.map(card).join('')+'</div>'+btn('Nueva tarea este día','day-new','data-date="'+b.dataset.date+'"'),null);dialog.querySelectorAll('[data-task="detail"]').forEach(el=>el.onclick=()=>detail(row(el.dataset.id,el.dataset.date)));dialog.querySelector('[data-task="day-new"]')?.addEventListener('click',()=>edit(null,null,b.dataset.date));return;}
   if(action==='day-view'){anchor=taskDate(b.dataset.date);view='day';}
   else if(action==='new'||action==='day-new'){edit(null,null,b.dataset.date);return;}
   if(action==='detail'){const r=row(b.dataset.id,b.dataset.date);if(r)detail(r);return;}
   if(action==='view'){if(!['month','week','day','list'].includes(b.dataset.view))return;view=b.dataset.view;}
   else if(action==='today')anchor=taskToday();
   else if(action==='prev'||action==='next'){const n=action==='prev'?-1:1;if(view==='day'||view==='week')anchor=addTaskDays(anchor,n*(view==='day'?1:7));else{const d=new Date(anchor.slice(0,7)+'-01T12:00Z');d.setUTCMonth(d.getUTCMonth()+n);anchor=d.toISOString().slice(0,10);}}
   else if(action==='mine')filter.person=actor();
   else if(action==='clear')filter={store:'',person:'',status:'',query:''};
   else if(action==='filter'){host.querySelectorAll('[data-filter]').forEach(x=>filter[x.dataset.filter]=x.value);paint();return;}
   busy=true;await refresh();
  }catch(e){error(e);}finally{busy=false;}
 }
 const changeDate=e=>{if(!e.target.matches('[data-task-anchor]')||busy)return;try{anchor=taskDate(e.target.value);busy=true;void refresh().catch(error).finally(()=>busy=false);}catch(err){error(err);}};
 const shortcuts=e=>{if(busy||dialog||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;let action,attrs={};if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key))action=e.key==='ArrowLeft'?'prev':'next';else if(!e.altKey){const key=e.key.toLowerCase();if({d:'day',w:'week',m:'month',a:'list'}[key]){action='view';attrs.view={d:'day',w:'week',m:'month',a:'list'}[key];}else action={t:'today',c:'new'}[key];}if(!action)return;e.preventDefault();const button=document.createElement('button');button.dataset.task=action;Object.assign(button.dataset,attrs);void click({target:button}).then(()=>host?.querySelector('.tasks-module')?.focus({preventScroll:true}));};
 return {async mount(el){if(owner!==actor()){owner=actor();data={rows:[],stores:[],people:[]};anchor=taskToday();view='month';filter={store:'',person:'',status:'',query:''};}host=el;host.addEventListener('click',click);host.addEventListener('change',changeDate);host.addEventListener('keydown',shortcuts);try{await refresh();}catch(e){paint();error(e);}timer=setInterval(()=>{if(host&&!busy&&!dialog&&document.visibilityState==='visible'&&!host.contains(document.activeElement))refresh().catch(error);},30000);},
  dispose(){++epoch;clearInterval(timer);host?.removeEventListener('click',click);host?.removeEventListener('change',changeDate);host?.removeEventListener('keydown',shortcuts);host=null;close();},
  reset(){this.dispose();anchor=taskToday();view='month';filter={store:'',person:'',status:'',query:''};data={rows:[],stores:[],people:[]};},
  async fromMessage(message){const existing=await rpc('totus_task_from_message',{p_message:message.id});if(existing){anchor=existing.scheduled_on;await refresh();const r=row(existing.task_id,existing.scheduled_on);if(r)detail(r);}else{if(!data.people.length)await refresh();edit(null,message);}},
  async openDate(date){anchor=date;view='week';await refresh();},
  async createOnDate(date,assignedEmail){if(!host?.isConnected||!can('create'))return;anchor=taskToday()===date?taskToday():date;await refresh();edit(null,null,anchor,assignedEmail);},
  hasDraft(){return dialog?.dataset.dirty==='true';}
 };
}
