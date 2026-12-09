import {PARALLEL_SUPABASE_URL,PARALLEL_SUPABASE_KEY} from './parallel-backend.js?v=767319d99276c2b3115fc432d5429e1745556622';
export const SUPABASE_URL=PARALLEL_SUPABASE_URL;
export const SUPABASE_KEY=PARALLEL_SUPABASE_KEY;
export const APP_NAME='Totus Central 2.0';
export const STORAGE_LIMIT_BYTES=500*1024*1024;
export const PAGE_SIZE=50;
export const ROUTES=[
 {id:'inicio',label:'Inicio',icon:'⌂',group:'Inicio y equipo'},
 {id:'cajas',label:'Cajas',icon:'▣',group:'Gestión y análisis'},
 {id:'gastos',label:'Gastos',icon:'↘',group:'Gestión y análisis'},
 {id:'facturacion',label:'Facturación',icon:'▤',group:'Gestión y análisis'},
 {id:'cotejos',label:'Recepciones y cotejos',icon:'⇄',group:'Gestión y análisis'},
 {id:'tareas',label:'Tareas',icon:'✓',group:'Inicio y equipo'},
 {id:'ventas',label:'Ventas',icon:'▦',group:'Comercio'},
 {id:'totustpv',label:'TotusTPV',icon:'▣',group:'Comercio'},
 {id:'stock',label:'Stock',icon:'▤',group:'Comercio'},
 {id:'productos',label:'Productos',icon:'▧',group:'Comercio'},
 {id:'pricing',label:'Precio',icon:'◇',group:'Comercio'},
 {id:'documentos',label:'Documentos',icon:'▥',group:'Gestión y análisis'},
 {id:'equipo',label:'Chat',icon:'☏',group:'Inicio y equipo'},
 {id:'clientes',label:'Clientes',icon:'♙',group:'Contactos'},
 {id:'proveedores',label:'Proveedores',icon:'▤',group:'Contactos'},
 {id:'marcas',label:'Marcas',icon:'◇',group:'Contactos'},
 {id:'fiscalidad',label:'Fiscalidad',icon:'%',group:'Gestión y análisis'},
 {id:'informes',label:'Informes',icon:'▦',group:'Gestión y análisis'},
 {id:'administracion',label:'Administración',icon:'⚙',group:'Sistema',manager:true},
 {id:'configuracion',label:'Configuración',icon:'◈',group:'Sistema',manager:true},
 {id:'automatizaciones',label:'Automatizaciones',icon:'↻',group:'Sistema'},
 {id:'apis',label:'APIs',icon:'⇆',group:'Sistema',manager:true},
 {id:'zona_ia',label:'Zona IA',icon:'✦',group:'Sistema',manager:true}
];
