export const TOTUS_MANUAL={
 inicio:{
  title:'Inicio y Panel General',
  route:'Inicio (/inicio)',
  keywords:['inicio','panel','widgets','resumen','alertas','dashboard'],
  summary:'Panel principal con KPIs y widgets configurables en tiempo real según los permisos del usuario.',
  steps:[
   'Muestra tarjetas de ventas del día, estado de cajas, recepciones/cotejos pendientes y calidad de catálogo.',
   'Cada usuario solo ve tarjetas de los módulos a los que tiene permiso de lectura.',
   'Para reorganizar o activar/desactivar tarjetas de Inicio, usa las opciones de diseño en Inicio.'
  ]
 },
 equipo:{
  title:'Chat del Equipo',
  route:'Inicio y equipo → Chat (/chat)',
  keywords:['chat','equipo','canal','canales','mensajes','adjuntos','mencionar'],
  summary:'Mensajería interna por canales con envío de PDF, imágenes y Excel, e integración directa con la IA.',
  steps:[
   'Selecciona un canal en la columna izquierda y escribe o adjunta archivos (PDF, imágenes, CSV/Excel).',
   'Al invocar al asistente en un canal, Totus IA lee los adjuntos verificados, consulta datos reales y responde en el hilo (pudiendo adjuntar informes CSV o el Excel mensual).',
   'El contador rojo junto a Chat en el menú lateral indica mensajes sin leer.'
  ]
 },
 tareas:{
  title:'Tareas del Equipo',
  route:'Inicio y equipo → Tareas (/tareas)',
  keywords:['tareas','calendario','pendientes','recordatorio','agenda'],
  summary:'Calendario y seguimiento de tareas operativas del equipo por fecha y responsable.',
  steps:[
   'Abre Inicio y equipo → Tareas para ver las tareas por día o semana.',
   'Crea nuevas tareas asignando fecha, descripción y seguimiento, o consulta tus tareas de hoy desde la burbuja de Totus IA.'
  ]
 },
 tpv:{
  title:'TotusTPV (Caja de Mostrador)',
  route:'Comercio → TotusTPV (/tpv)',
  keywords:['tpv','totustpv','mostrador','cobro','ticket','devolucion','cambio','pistola','ean','arqueo'],
  summary:'Punto de venta físico en tienda conectado en tiempo real con PrestaShop (Hortimatic y NewOldSmok).',
  steps:[
   'Elige tu tienda y cajón para iniciar turno e introduce el efectivo inicial de apertura.',
   'Busca productos por nombre o escanea el código de barras EAN con la pistola para añadirlos al ticket.',
   'Cobra en efectivo, tarjeta, Bizum o pago mixto; también puedes emitir presupuestos o gestionar devoluciones/cambios.',
   'Al finalizar la jornada, realiza el cierre real de caja contando el efectivo físico.',
   'Nota técnica: si cambias la revisión de una conexión en Sistema → APIs, puede requerir actualizar la autorización del destino TPV.'
  ]
 },
 productos:{
  title:'Productos y Catálogo Maestro',
  route:'Comercio → Productos (/productos)',
  keywords:['producto','productos','ficha','seo','combinaciones','variantes','url','importar','fondo','png','imagen','ean','precio'],
  summary:'Catálogo centralizado sincronizado con Hortimatic y NewOldSmok, con importador inteligente por URL y editor de variantes.',
  steps:[
   'Pulsa + Nuevo producto o abre una ficha existente para editar título, referencia, EAN, peso, medidas, precios, descripción y categorías.',
   'Importador por URL (Gemini IA Productos): pega la URL de un proveedor (público o B2B guardado) para que Totus extraiga fotos, medidas y redacte título, descripción y SEO según tus instrucciones fijas.',
   'Imágenes: puedes quitar el fondo uniforme de fotos a PNG transparente directamente desde Productos o adjuntando una imagen en la burbuja de Totus IA.',
   'Usa el panel de combinaciones/variantes para gestionar sabores, nicotina, tamaños u ohmios, y envía los cambios a la cola de PrestaShop.'
  ]
 },
 ventas:{
  title:'Ventas Online',
  route:'Comercio → Ventas (/ventas)',
  keywords:['ventas','pedidos','pedido','clientes online','ecommerce'],
  summary:'Consulta unificada de pedidos sincronizados desde las tiendas PrestaShop conectadas.',
  steps:[
   'Entra en Comercio → Ventas y selecciona tienda, rango de fechas o buscador (número de pedido, cliente o producto).',
   'Haz clic en un pedido para ver sus líneas, importes, método de pago, estado y enlaces relacionados.'
  ]
 },
 stock:{
  title:'Stock (Entradas, Inventario y Cotejo)',
  route:'Comercio → Stock (/stock)',
  keywords:['stock','entradas','inventario','reponer','pistola','recuento','existencias'],
  summary:'Módulo unificado con 3 pestañas superiores: Entradas, Inventario y Cotejo.',
  steps:[
   'Pestaña Entradas: selecciona la tienda destino, busca o escanea productos para reponer y registra entradas rápidas de mercancía.',
   'Pestaña Inventario: elige Modo Lista completa o Modo Pistola (escaneo) para hacer recuento físico real y aplicar ajustes de inventario.',
   'Pestaña Cotejo: accede al espacio completo de cotejo de albaranes/facturas frente a entradas de tienda.'
  ]
 },
 cotejo:{
  title:'Cotejo de Entradas y Albaranes (en Stock)',
  route:'Comercio → Stock → pestaña Cotejo (/stock)',
  keywords:['cotejo','cotejos','recepcion','recepciones','albaran','albaranes','equivalencia','equivalencias','pack','unit_factor','biblioteca'],
  summary:'Comparación documental guiada en 3 pasos entre la factura/albarán del proveedor y la entrada de mercancía de la tienda, integrada dentro de Stock.',
  steps:[
   'En la vista principal ves 4 tarjetas KPI (Total cotejos, Pendientes/Revisar, Cuadrados/Revisados y Equivalencias), filtros y el botón + Nuevo cotejo.',
   'Paso 1 (Documentos): adjunta o selecciona en la columna izquierda la factura/albarán del proveedor y en la columna derecha la entrada de mercancía de la tienda (no modifica existencias ni crea gastos).',
   'Paso 2 (Comparar): pulsa ✨ Cotejar con Totus IA para que la IA lea los originales, consulte ops_stock_equivalences (equivalencias de nombres distintos y factores de pack unit_factor) y busque productos aproximados; o pulsa 🔍 Cotejar sin IA (reglas).',
   'Paso 3 (Resultado y revisión): revisa diferencias de unidades esperadas vs recibidas, guarda nuevas equivalencias para la Biblioteca de productos, corrige unidades con motivo si procede, descarga Excel/Informe o pulsa Marcar como revisado.'
  ]
 },
 prestashop:{
  title:'Conexión y Herramientas PrestaShop (integradas por módulo)',
  route:'Comercio → Ventas / Productos / Stock / TotusTPV y Sistema → APIs',
  keywords:['prestashop','conector','webservice','rotacion','calidad catalogo'],
  summary:'Las funciones de PrestaShop están integradas directamente en cada módulo operativo (no hay un módulo PrestaShop separado en el menú).',
  steps:[
   'Pedidos de tiendas online: en Comercio → Ventas (/ventas).',
   'Catálogo, fichas, precios y colas de subida: en Comercio → Productos (/productos) y Sistema → Automatizaciones (/automatizaciones).',
   'Entradas, inventario y cotejos: en Comercio → Stock (/stock) y caja física en Comercio → TotusTPV (/tpv).',
   'Claves Webservice, Conector PrestaShop, Establecimiento/cajas y Modo Producción/Pruebas: en Sistema → APIs (/apis).'
  ]
 },
 precio:{
  title:'Calculadora de Precios y Márgenes',
  route:'Comercio → Precio (/pricing)',
  keywords:['precio','precios','margen','margenes','rentabilidad','competencia','coste'],
  summary:'Estudio de costes de proveedor, precios de competencia y cálculo de márgenes antes de publicar.',
  steps:[
   'Entra en Comercio → Precio para comparar tarifas de proveedores y precios objetivo.',
   'Ajusta coste, IVA y margen deseado para calcular el PVP recomendado.'
  ]
 },
 clientes:{
  title:'Clientes, Proveedores y Marcas',
  route:'Contactos → Clientes / Proveedores / Marcas',
  keywords:['cliente','clientes','proveedor','proveedores','marca','marcas','familia','familias','nif','cif'],
  summary:'Directorios compartidos para facturación, gastos, productos y recepciones.',
  steps:[
   'Contactos → Clientes: ficha fiscal (NIF/CIF, dirección, email) para facturas.',
   'Contactos → Proveedores: alta rápida de proveedores reutilizable en Gastos y Cotejos.',
   'Contactos → Marcas: marcas y familias de productos.'
  ]
 },
 cajas:{
  title:'Cajas Diarias',
  route:'Gestión y análisis → Cajas (/cajas)',
  keywords:['caja','cajas','cierre','cierres','efectivo','tarjeta','bizum','retirada','borrador'],
  summary:'Control de cierres diarios por tienda y cajón (efectivo inicial, cierre, tarjeta, Bizum, online, retiradas y gastos de caja).',
  steps:[
   'Selecciona tienda y fecha para revisar o crear un cierre.',
   'Puedes abrir una caja en estado borrador indicando el efectivo inicial (también pidiéndoselo a Totus IA), pero nunca debes cerrarla hasta hacer el conteo real.',
   'Cada cambio de efectivo o tarjeta queda registrado con trazabilidad.'
  ]
 },
 gastos:{
  title:'Gastos y Facturas de Proveedor',
  route:'Gestión y análisis → Gastos (/gastos)',
  keywords:['gasto','gastos','factura proveedor','iva','irpf','re','recargo equivalencia','pagado'],
  summary:'Registro contable y fiscal de facturas y tickets de compra con desglose de impuestos y PDF original adjunto.',
  steps:[
   'Pulsa Nuevo gasto, elige tienda, proveedor, fecha, número de factura, líneas (base, IVA, RE, IRPF) y estado de pago.',
   'Adjunta siempre el PDF original (se archiva en OneDrive).',
   'También puedes adjuntar una factura PDF en el Chat o en la burbuja de Totus IA para que la valide (simular) o la prepare para registro.'
  ]
 },
 facturacion:{
  title:'Facturación Emitida',
  route:'Gestión y análisis → Facturación (/facturacion)',
  keywords:['facturacion','factura emitida','proforma','rectificativa','serie','cobro'],
  summary:'Emisión de facturas completas, proformas y rectificativas por serie fiscal y seguimiento de cobros.',
  steps:[
   'Elige cliente, serie y líneas con sus impuestos para emitir borrador o factura definitiva.',
   'Registra cobros o convierte proformas en facturas definitivas desde la ficha.'
  ]
 },
 documentos:{
  title:'Documentos (Archivo OneDrive)',
  route:'Gestión y análisis → Documentos (/documentos)',
  keywords:['documento','documentos','onedrive','pdf','archivo','original'],
  summary:'Repositorio centralizado en OneDrive para facturas, albaranes y justificantes.',
  steps:[
   'Consulta, previsualiza o descarga cualquier original PDF o imagen.',
   'Un documento vinculado a un gasto o a una recepción de cotejo está protegido frente a borrado accidental.'
  ]
 },
 fiscalidad:{
  title:'Fiscalidad e Impuestos',
  route:'Gestión y análisis → Fiscalidad (/fiscalidad)',
  keywords:['fiscalidad','impuestos','trimestre','modelo','303','130','liquidacion'],
  summary:'Resumen de IVA soportado/repercutido, IRPF, ajustes y registro de pagos fiscales.',
  steps:[
   'Selecciona ejercicio y trimestre para revisar el balance fiscal de las tiendas activas en modo producción.',
   'Registra pagos de modelos fiscales y ajustes autorizados.'
  ]
 },
 informes:{
  title:'Informes y Diario Mensual Excel',
  route:'Gestión y análisis → Informes (/informes)',
  keywords:['informe','informes','excel','diario mensual','gestoria','csv','exportar'],
  summary:'Generación de informes por periodo y descarga del Diario Mensual en Excel con colores y fórmulas para gestoría.',
  steps:[
   'Elige año, mes y tienda para descargar el Diario Mensual Excel o el paquete completo para gestoría.',
   'También puedes pedirle a Totus IA "sácame el diario mensual de [mes] de [tienda]" para recibirlo al momento.'
  ]
 },
 automatizaciones:{
  title:'Automatizaciones y Colas',
  route:'Sistema → Automatizaciones (/automatizaciones)',
  keywords:['automatizacion','automatizaciones','cola','colas','sincronizacion','atascado','cron'],
  summary:'Supervisión de colas de sincronización hacia PrestaShop y tareas automáticas programadas.',
  steps:[
   'Revisa envíos pendientes, en conflicto o inciertos hacia Hortimatic y NewOldSmok.',
   'Puedes reintentar o cancelar trabajos atascados aquí o pidiéndoselo a Totus IA (consultar_colas / controlar_cola).'
  ]
 },
 apis:{
  title:'APIs y Conexiones Externas',
  route:'Sistema → APIs (/apis)',
  keywords:['api','apis','gemini','clave','b2b','vaperalia','modo produccion','pruebas','prestashop connector'],
  summary:'Panel organizado en 3 bloques: Inteligencia Artificial (Gemini), Tiendas online (PrestaShop) y Proveedores B2B.',
  steps:[
   'Bloque Inteligencia Artificial: contiene Gemini · Asistente Central (chat, Zona IA y burbuja con gemini-2.5-flash) y Gemini IA · Importador de Productos (fichas desde URL con gemini-3.5-flash-lite e instrucciones fijas).',
   'Bloque Tiendas online: muestra el selector de Tiendas en modo real (Producción ENCENDIDA/apagada), las tarjetas de Hortimatic y NewOldSmok, el botón Conector PrestaShop y Establecimiento y cajas.',
   'Bloque Proveedores B2B: guarda usuarios/contraseñas de mayoristas (como Vaperalia) cifrados en Vault o impórtalos por CSV.'
  ]
 },
 zona_ia:{
  title:'Zona IA y Asistenta de Voz',
  route:'Sistema → Zona IA (/zona-ia)',
  keywords:['zona ia','ia','burbuja','mascota','kitty','davinia','diegito','kinki','voz','microfono','piper','memoria','modelo'],
  summary:'Centro de configuración del cerebro, personalidad, reglas, presupuesto, voz y mascota flotante de Totus IA.',
  steps:[
   'Configura identidad, carácter, rol, reglas, tareas y motor Gemini (gemini-2.5-flash recomendado) y pulsa Guardar configuración.',
   'Activa/desactiva capacidades concretas (productos, cajas, facturas, cotejos, colas, informes, ayuda) y límites de gasto diario/mensual.',
   'Burbuja flotante: elige mascota (Kitty, Davinia, Diegito, Kinki…), tamaño, botones rápidos, voz neuronal Piper en español y micrófono 🎙️ para dictar órdenes con auto-envío y respuesta hablada (🔊 Voz).'
  ]
 },
 configuracion:{
  title:'Configuración Personal y Apariencia',
  route:'Sistema → Configuración (/configuracion)',
  keywords:['configuracion','apariencia','tema','oscuro','claro','orden menu','modulo inicial'],
  summary:'Personalización visual de la interfaz, módulo de inicio y orden del menú lateral por usuario.',
  steps:[
   'Elige tema, colores, módulo que se abre al iniciar sesión y orden de los módulos en el menú lateral.',
   'Los cambios personales se aplican solo a tu usuario.'
  ]
 },
 administracion:{
  title:'Administración, Permisos y Copias',
  route:'Sistema → Administración (/administracion)',
  keywords:['administracion','admin','usuarios','permisos','rol','roles','log','auditoria','backup','copia seguridad','almacenamiento'],
  summary:'Gestión de equipo, roles y permisos granulares, registro de actividad y copias de seguridad diarias en OneDrive.',
  steps:[
   'Usuarios y Roles: crea cuentas de equipo o cuentas técnicas y define permisos exactos (ver, crear, editar, eliminar) por módulo.',
   'Registro de actividad (Log): audita acciones y permite limpieza autorizada.',
   'Almacenamiento y Copias: revisa el estado de OneDrive y los respaldos automáticos diarios (00:35 Europe/Madrid).'
  ]
 }
};

export function lookupTotusManual(topic=''){
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const q=norm(topic);
 if(!q)return Object.fromEntries(Object.entries(TOTUS_MANUAL).map(([k,v])=>[k,{title:v.title,route:v.route,summary:v.summary,steps:v.steps}]));
 const words=q.split(/\s+/).filter(w=>w.length>=3);
 const scored=Object.entries(TOTUS_MANUAL).map(([k,v])=>{
  const hay=norm([k,v.title,v.route,v.summary,...v.keywords,...v.steps].join(' '));
  let score=0;
  if(k===q||norm(v.title).includes(q))score+=10;
  if(v.keywords.some(kw=>q.includes(norm(kw))||norm(kw).includes(q)))score+=6;
  for(const w of words)if(hay.includes(w))score+=2;
  return {k,v,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
 if(!scored.length)return Object.fromEntries(Object.entries(TOTUS_MANUAL).map(([k,v])=>[k,{title:v.title,route:v.route,summary:v.summary}]));
 return Object.fromEntries(scored.map(({k,v})=>[k,{title:v.title,route:v.route,summary:v.summary,steps:v.steps}]));
}
