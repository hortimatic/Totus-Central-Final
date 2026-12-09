import {taskReadIntent} from './assistant-read-intent.js?v=be626ea0098089bc29a5b5b2c43aeeb2b84b1854';

// Dates are civil dates in Madrid; recurrence never depends on the device timezone.
export const TASK_STATES={pending:'Pendiente',working:'En curso',done:'Completada',cancelled:'Cancelada'};
export const GEMINI_TASK_ASSIGNEE='gemini@totuscentral.invalid';
export const TASK_PRIORITIES={normal:'Normal',high:'Alta',low:'Baja'};
export const runTaskCommand=(rpc,action,data)=>rpc('totus_task_command',{p_action:action,p_data:data});
export function taskToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());}
export function taskDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||'')||new Date(value+'T12:00:00Z').toISOString().slice(0,10)!==value)throw new Error('Fecha no válida.');return value;}
export function addTaskDays(date,n){const d=new Date(taskDate(date)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function taskMonth(month){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month||''))throw Error('Elige un mes válido.');
 const [year,index]=month.split('-').map(Number);
 if(year<2020||year>2100)throw Error('Elige un año entre 2020 y 2100.');
 return {from:month+'-01',to:new Date(Date.UTC(year,index,0)).toISOString().slice(0,10)};
}
export async function fetchTasks(rpc,{from,to,home=false,assignedEmail=null}){
 if(taskDate(from)>taskDate(to))throw Error('El periodo de tareas no es válido.');
 const result=await rpc(home?'totus_home_tasks_context':'totus_tasks_context',{p_from:from,p_to:to});
 if(!Array.isArray(result?.rows))throw Error('Respuesta de calendario incompleta.');
 const owner=String(assignedEmail||'').trim().toLowerCase();
 return owner?{...result,rows:result.rows.filter(row=>row.is_creator===true||String(row.assigned_email||'').toLowerCase()===owner)}:result;
}
export function taskRange(anchor,view='month'){
 taskDate(anchor);if(view==='day')return {from:anchor,to:anchor};const d=new Date(anchor+'T12:00:00Z');
 if(view==='week'){const from=addTaskDays(anchor,-((d.getUTCDay()+6)%7));return {from,to:addTaskDays(from,6)};}
 const first=anchor.slice(0,7)+'-01',from=addTaskDays(first,-((new Date(first+'T12:00:00Z').getUTCDay()+6)%7));
 d.setUTCMonth(d.getUTCMonth()+1,0);const last=d.toISOString().slice(0,10);
 return {from,to:addTaskDays(last,6-((d.getUTCDay()+6)%7))};
}
export function taskMatches(task,date){
 taskDate(date);if(date<task.starts_on||(task.ends_on&&date>task.ends_on))return false;
 const days=Math.round((Date.parse(date+'T12:00Z')-Date.parse(task.starts_on+'T12:00Z'))/86400000),every=Number(task.repeat_every)||1;
 if(task.repeat_kind==='once')return days===0;
 if(task.repeat_kind==='daily')return days%every===0;
 if(task.repeat_kind==='weekly')return Math.floor(days/7)%every===0&&(task.weekdays||[]).includes(new Date(date+'T12:00Z').getUTCDay());
 if(task.repeat_kind==='monthly'){const a=task.starts_on.split('-').map(Number),b=date.split('-').map(Number),months=(b[0]-a[0])*12+b[1]-a[1];return months%every===0&&b[2]===Math.min(task.month_day||a[2],new Date(Date.UTC(b[0],b[1],0)).getUTCDate());}
 return false;
}
export function taskInput(v){
 const title=String(v.title||'').trim(),description=String(v.description||'').trim(),starts_on=taskDate(v.starts_on),ends_on=v.ends_on?taskDate(v.ends_on):null;
 if(!title||title.length>160||description.length>12000)throw new Error('Revisa el título y la descripción.');
 if(ends_on&&ends_on<starts_on)throw new Error('La fecha de fin debe ser posterior al inicio.');
 const repeat_kind=v.repeat_kind||'once',repeat_every=Number(v.repeat_every||1);
 if(!['once','daily','weekly','monthly'].includes(repeat_kind)||!Number.isInteger(repeat_every)||repeat_every<1||repeat_every>365)throw new Error('Repetición no válida.');
 const weekdays=[...new Set((v.weekdays||[]).map(Number))].sort();
 if(repeat_kind==='weekly'&&(!weekdays.length||weekdays.some(x=>!Number.isInteger(x)||x<0||x>6)))throw new Error('Elige los días de la semana.');
 const checklist=Array.isArray(v.checklist)?v.checklist:String(v.checklist||'').split('\n').map(x=>x.trim()).filter(Boolean);
 if(checklist.length>30||checklist.some(x=>typeof x!=='string'||!x.trim()||x.length>300))throw new Error('Máximo 30 pasos de 300 caracteres.');
 if(repeat_kind==='weekly'&&ends_on&&!Array.from({length:7},(_,i)=>addTaskDays(starts_on,i)).some(d=>d<=ends_on&&weekdays.includes(new Date(d+'T12:00Z').getUTCDay())))throw new Error('No hay ningún día de tarea entre las fechas elegidas.');
 const starts_time=String(v.starts_time||'').trim();
 if(starts_time&&!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(starts_time))throw Error('Introduce una hora válida.');
 const assigned_email=String(v.assigned_email||'').trim().toLowerCase()||null;
 if(starts_time&&assigned_email===GEMINI_TASK_ASSIGNEE){
  if(!v.store_id)throw Error('Elige una tienda para que Gemini IA pueda ejecutar la tarea a la hora indicada.');
  if(checklist.length)throw Error('Para ejecutar la tarea automáticamente, deja vacíos los pasos de comprobación.');
  if(!taskReadIntent({title,description}))throw Error('Indica una consulta como «Ventas de hoy» o «Stock de [producto]» en la descripción o el título.');
 }
 return {title,description,starts_on,ends_on,repeat_kind,repeat_every,weekdays,checklist,priority:v.priority||'normal',store_id:v.store_id||null,assigned_email,
  ...(Object.hasOwn(v,'starts_time')?{starts_time:starts_time||null}:{})};
}
export function taskVisibleRows(rows,{store='',person='',status='',query=''}={}){
 const q=query.trim().toLocaleLowerCase('es');return rows.filter(r=>(!store||r.store_id===store)&&(!person||r.assigned_email===person)&&(!status||r.state===status)&&(!q||(r.title+' '+r.description+' '+(r.assigned_email||'')).toLocaleLowerCase('es').includes(q)));
}
