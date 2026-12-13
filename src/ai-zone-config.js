export const GEMINI_MODELS=['gemini-3.5-flash-lite','gemini-3.5-flash','gemini-3-flash-preview','gemini-2.5-flash-lite'];

export const DEFAULT_AI_ZONE_CONFIG={
 identity_name:'Totus IA',
 model:'',
 memory_enabled:true,
 knowledge_enabled:true,
 character:'Cercano, claro, resolutivo y preciso. Habla siempre en español de España y va al grano sin rodeos.',
 role:'Asistente operativo de TotusCentral para productos, gastos, facturación, cotejos, cajas, colas de sincronización y ayuda al equipo.',
 rules:'- Nunca inventes importes, fechas, referencias ni resultados.\n- No borres registros ni cambies permisos sin petición expresa.\n- Si un dato no aparece tras consultar, dilo claramente.\n- Antes de aprobar pagos o gastos definitivos, deja constancia para revisión.',
 tasks:'- Buscar productos por descripción aproximada, sabor, referencia o EAN.\n- Crear y completar fichas de producto.\n- Registrar gastos y facturas adjuntas.\n- Cotejar albaranes/facturas con entradas de almacén buscando fallos.\n- Consultar cajas diarias y revisar colas de sincronización atascadas.\n- Explicar cómo usar cualquier módulo de TotusCentral.',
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
  mascot_role:'',
  accent:'#2563eb',
  proactive_alerts:true,
  voice_enabled:false,
  voice_name:'piper:female',
  voice_rate:1.0,
  voice_pitch:1.0,
  quick_actions:[
   {label:'Buscar producto',prompt:'Busca un producto por nombre, descripción o referencia: '},
   {label:'Consultar cajas',prompt:'¿Cómo están las cajas de hoy?'},
   {label:'Revisar colas',prompt:'Comprueba si hay pedidos o productos atascados en la cola de sincronización.'},
   {label:'¿Cómo se hace...?',prompt:'Explícame paso a paso cómo hacer '}
  ]
 }
};

function operationalPrompt(value){
 return String(value??'').replaceAll('sabor, demo, referencia','sabor, referencia').replaceAll('por descripción o demo:','por descripción:');
}

export function normalizeAiZoneConfig(raw){
 const src=raw&&typeof raw==='object'?raw:{};
 const def=DEFAULT_AI_ZONE_CONFIG;
 const bubble=src.bubble&&typeof src.bubble==='object'?src.bubble:{};
 const quick=Array.isArray(bubble.quick_actions)
  ?bubble.quick_actions.slice(0,6).map(q=>({label:String(q?.label||'').trim().slice(0,40),prompt:operationalPrompt(q?.prompt).trim().slice(0,240)})).filter(q=>q.label&&q.prompt)
  :def.bubble.quick_actions;
 return {
  identity_name:String(src.identity_name||def.identity_name).trim()||def.identity_name,
  model:GEMINI_MODELS.includes(src.model)?src.model:def.model,
  memory_enabled:src.memory_enabled!==false,
  knowledge_enabled:src.knowledge_enabled!==false,
  character:String(src.character??def.character),
  role:String(src.role??def.role),
  rules:String(src.rules??def.rules),
  tasks:operationalPrompt(src.tasks??def.tasks),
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
   mascot_role:String(bubble.mascot_role??'').trim().slice(0,80),
   proactive_alerts:bubble.proactive_alerts!==false,
   voice_enabled:bubble.voice_enabled===true,
   voice_name:String(bubble.voice_name||def.bubble.voice_name).slice(0,160),
   voice_rate:Number.isFinite(Number(bubble.voice_rate))?Math.min(1.5,Math.max(0.7,Number(bubble.voice_rate))):def.bubble.voice_rate,
   voice_pitch:Number.isFinite(Number(bubble.voice_pitch))?Math.min(1.35,Math.max(0.75,Number(bubble.voice_pitch))):def.bubble.voice_pitch,
   quick_actions:quick
  }
 };
}
