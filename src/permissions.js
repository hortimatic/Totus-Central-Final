// Única definición de permisos de interfaz. El servidor (RLS/RPC) siempre decide.
export const PERMISSION_MODULES=[
 ['inicio','Inicio'],
 ['equipo','Chat'],
 ['tareas','Tareas'],
 ['ventas','Ventas'],
 ['totustpv','TotusTPV'],
 ['stock','Stock'],
 ['productos','Productos'],
 ['clientes','Clientes'],
 ['proveedores','Proveedores'],
 ['marcas','Marcas'],
 ['cajas','Cajas'],
 ['gastos','Gastos'],
 ['facturacion','Facturación'],
 ['cotejos','Recepciones'],
 ['documentos','Documentos'],
 ['fiscalidad','Fiscalidad'],
 ['informes','Informes'],
 ['administracion','Administración'],
 ['configuracion','Configuración'],
 ['automatizaciones','Automatizaciones']
];
export const PERMISSION_ACTIONS=[['view','Ver'],['create','Crear'],['edit','Editar'],['delete','Borrar'],['export','Exportar']];
export const PERMISSION_HELP={
 inicio:'Consultar el resumen de tiendas, actividad y accesos de trabajo. Las operaciones iniciadas aquí requieren también permiso en su módulo de destino.',
 equipo:'Leer conversaciones propias, participar, adjuntar archivos y gestionar mensajes o canales según los permisos y la pertenencia al canal.',
 tareas:'Consultar, crear y actualizar tareas, responsables, fechas y documentos vinculados; archivar o eliminar requiere su acción correspondiente.',
 ventas:'Consultar pedidos, clientes de cada pedido, productos vendidos, medios de pago y márgenes por tienda y periodo.',
 totustpv:'Acceso al mostrador TotusTPV. Ver y Crear permiten vender; Editar permite modificar precios/líneas; Borrar junto con Editar autoriza descuentos del 100 %.',
 stock:'Consultar y ajustar existencias en tiendas y entradas de mercancía.',
 productos:'Consultar fichas, crear altas de productos y combinaciones, editar precios/impuestos/imágenes y exportar el catálogo.',
 clientes:'Consultar y gestionar fichas y direcciones de clientes.',
 proveedores:'Consultar y gestionar proveedores y sus condiciones.',
 marcas:'Consultar y gestionar marcas del catálogo.',
 cajas:'Consultar cierres, registrar cifras y movimientos de caja, corregir datos autorizados y descargar sus informes.',
 gastos:'Consultar y registrar gastos y justificantes, y actualizar los datos fiscales y de pago autorizados.',
 facturacion:'Consultar y gestionar borradores, facturas, series y plantillas. Emitir o corregir documentos conserva sus validaciones contables.',
 cotejos:'Consultar y gestionar recepciones y cotejos de mercancía.',
 documentos:'Biblioteca de documentos y archivos compartidos.',
 fiscalidad:'Consultar y gestionar la clasificación fiscal y los periodos; descargar los informes y documentos permitidos.',
 informes:'Consultar resultados por tienda y periodo, preparar informes y exportar los datos autorizados de los módulos de origen.',
 administracion:'Gestionar usuarios, roles, negocio, almacenamiento, copias y registros. Las operaciones críticas conservan sus requisitos de administrador.',
 configuracion:'La apariencia personal se guarda por usuario. La sección APIs y las claves de conexión quedan reservadas a Administración.',
 automatizaciones:'Consultar, crear, editar o retirar reglas programadas. Cada ejecución comprueba también los permisos del responsable.'
};
// Una única tabla compartida aunque el navegador cargue permissions.js con y sin ?v= (misma técnica que state.js).
const roleStore=(globalThis.__totusRolePermissions??={rows:[]});
export function setRolePermissions(rows=[]){roleStore.rows=Array.isArray(rows)?rows:[]}
export function defaultRolePermissions(role,module){
 if(!role||!PERMISSION_MODULES.some(([code])=>code===module))return {view:false,create:false,edit:false,delete:false,export:false};
 if(role==='admin')return {view:true,create:true,edit:true,delete:true,export:true};
 if(['prestashop','automatizaciones','productos','ventas'].includes(module))return {view:false,create:false,edit:false,delete:false,export:false};
 if(module==='configuracion')return {view:true,create:false,edit:false,delete:false,export:false};
 if(['equipo','tareas'].includes(module))return {view:true,create:true,edit:true,delete:true,export:true};
 if(role==='gerente')return module==='fiscalidad'
  ?{view:true,create:true,edit:true,delete:false,export:true}
  :module==='administracion'
  ?{view:true,create:false,edit:false,delete:false,export:false}
  :{view:true,create:true,edit:true,delete:true,export:true};
 if(role==='encargado')return {
  view:module!=='administracion',
  create:module==='documentos',
  edit:module==='documentos',
  delete:false,
  export:false
 };
 return {view:false,create:false,edit:false,delete:false,export:false};
}
export function rolePermissions(role,module){
 const base=defaultRolePermissions(role,module);
 if(role==='admin')return base;
 const saved=roleStore.rows.find(row=>row.role===role&&row.module===module);
 if(!saved)return base;
 return Object.fromEntries(PERMISSION_ACTIONS.map(([action])=>[action,saved['can_'+action]===true]));
}
export const CONTACT_PERMISSION_SOURCE={clientes:'facturacion',proveedores:'gastos',marcas:'productos',stock:'productos',cotejos:'documentos'};
export const permissionModule=module=>module==='pricing'?'productos':module;
const zoneCapabilities={productos:'products',stock:'products',marcas:'products',gastos:'expenses',proveedores:'expenses',cotejos:'receipts',cajas:'cash_closing',informes:'reports'};
export const permissionCapability=module=>zoneCapabilities[permissionModule(module)]||null;
export function permissionsFor(user,module,entries=[]){
 if(!user||user.active===false)return {view:false,create:false,edit:false,delete:false,export:false};
 module=permissionModule(module);
 if(user.role==='admin')return {view:true,create:true,edit:true,delete:true,export:true};
 const email=String(user?.email||'').toLowerCase();
 const explicitRow=entries.find(p=>p.module===module&&String(p.email||'').toLowerCase()===email);
 if(explicitRow)return Object.fromEntries(PERMISSION_ACTIONS.map(([action])=>[action,explicitRow['can_'+action]===true]));
 const explicitRole=roleStore.rows.find(row=>row.role===user?.role&&row.module===module);
 if(explicitRole)return Object.fromEntries(PERMISSION_ACTIONS.map(([action])=>[action,explicitRole['can_'+action]===true]));
 if(module==='totustpv'){
  const sales=permissionsFor(user,'ventas',entries),cash=permissionsFor(user,'cajas',entries);
  return Object.fromEntries(PERMISSION_ACTIONS.map(([action])=>[action,sales.view===true&&cash.view===true&&sales[action]===true&&cash[action]===true]));
 }
 module=CONTACT_PERMISSION_SOURCE[module]||module;
 const original=rolePermissions(user?.role,module);
 const row=entries.find(p=>p.module===module&&String(p.email||'').toLowerCase()===email);
 if(!row)return original;
 return Object.fromEntries(PERMISSION_ACTIONS.map(([action])=>[action,row['can_'+action]===true]));
}
export const canUser=(user,module,action,entries=[])=>{const p=permissionsFor(user,module,entries);return p.view===true&&p[action]===true};
export function canModuleAction(user,module,action='view',entries=[],zone=null){
 if(!user||user.active===false)return false;
 const capability=permissionCapability(module);
 if(capability&&zone?.capabilities?.[capability]===false)return false;
 if(module==='apis'||module==='zona_ia')return user.role==='admin'&&canUser(user,'configuracion','edit',entries);
 if(module==='stock'){
  const specified=entries.some(row=>row.module==='stock'&&String(row.email||'').toLowerCase()===String(user.email||'').toLowerCase())||roleStore.rows.some(row=>row.module==='stock'&&row.role===user.role);
  return canUser(user,'productos',action==='view'?'view':'edit',entries)&&(!specified||canUser(user,'stock',action,entries));
 }
 if(module==='prestashop')return canUser(user,module,action,entries)||(action==='view'&&canUser(user,'documentos','view',entries));
 return canUser(user,module==='cotejos'?'documentos':module,action,entries);
}
