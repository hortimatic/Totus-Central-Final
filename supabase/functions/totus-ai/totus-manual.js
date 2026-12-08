export const TOTUS_MANUAL={
 inicio:{
  title:'Inicio y Panel General',
  route:'Inicio (/inicio)',
  keywords:['inicio','panel','widgets','resumen','alertas','dashboard'],
  summary:'Panel principal con KPIs y widgets configurables en tiempo real segÃºn los permisos del usuario.',
  steps:[
   'Muestra tarjetas de ventas del dÃ­a, estado de cajas, recepciones/cotejos pendientes y calidad de catÃ¡logo PrestaShop.',
   'Cada usuario solo ve tarjetas de los mÃ³dulos a los que tiene permiso de lectura.',
   'Para reorganizar o activar/desactivar tarjetas de Inicio, usa las opciones de diseÃ±o en Inicio.'
  ]
 },
 equipo:{
  title:'Chat del Equipo',
  route:'Inicio y equipo â†’ Chat (/chat)',
  keywords:['chat','equipo','canal','canales','mensajes','adjuntos','mencionar'],
  summary:'MensajerÃ­a interna por canales con envÃ­o de PDF, imÃ¡genes y Excel, e integraciÃ³n directa con la IA.',
  steps:[
   'Selecciona un canal en la columna izquierda y escribe o adjunta archivos (PDF, imÃ¡genes, CSV/Excel).',
   'Al invocar al asistente en un canal, Totus IA lee los adjuntos verificados, consulta datos reales y responde en el hilo (pudiendo adjuntar informes CSV o el Excel mensual).',
   'El contador rojo junto a Chat en el menÃº lateral indica mensajes sin leer.'
  ]
 },
 tareas:{
  title:'Tareas del Equipo',
  route:'Inicio y equipo â†’ Tareas (/tareas)',
  keywords:['tareas','calendario','pendientes','recordatorio','agenda'],
  summary:'Calendario y seguimiento de tareas operativas del equipo por fecha y responsable.',
  steps:[
   'Abre Inicio y equipo â†’ Tareas para ver las tareas por dÃ­a o semana.',
   'Crea nuevas tareas asignando fecha, descripciÃ³n y seguimiento, o consulta tus tareas de hoy desde la burbuja de Totus IA.'
  ]
 },
 tpv:{
  title:'TotusTPV (Caja de Mostrador)',
  route:'Comercio â†’ TotusTPV (/tpv)',
  keywords:['tpv','totustpv','mostrador','cobro','ticket','devolucion','cambio','pistola','ean','arqueo'],
  summary:'Punto de venta fÃ­sico en tienda conectado en tiempo real con PrestaShop (Hortimatic y NewOldSmok).',
  steps:[
   'Elige tu tienda y cajÃ³n para iniciar turno e introduce el efectivo inicial de apertura.',
   'Busca productos por nombre o escanea el cÃ³digo de barras EAN con la pistola para aÃ±adirlos al ticket.',
   'Cobra en efectivo, tarjeta, Bizum o pago mixto; tambiÃ©n puedes emitir presupuestos o gestionar devoluciones/cambios.',
   'Al finalizar la jornada, realiza el cierre real de caja contando el efectivo fÃ­sico.',
   'Nota tÃ©cnica: si cambias la revisiÃ³n de una conexiÃ³n en Sistema â†’ APIs, puede requerir actualizar la autorizaciÃ³n del destino TPV.'
  ]
 },
 productos:{
  title:'Productos y CatÃ¡logo Maestro',
  route:'Comercio â†’ Productos (/productos)',
  keywords:['producto','productos','ficha','seo','combinaciones','variantes','url','importar','fondo','png','imagen','ean','precio'],
  summary:'CatÃ¡logo centralizado sincronizado con Hortimatic y NewOldSmok, con importador inteligente por URL y editor de variantes.',
  steps:[
   'Pulsa + Nuevo producto o abre una ficha existente para editar tÃ­tulo, referencia, EAN, peso, medidas, precios, descripciÃ³n y categorÃ­as.',
   'Importador por URL (Gemini IA Productos): pega la URL de un proveedor (pÃºblico o B2B guardado) para que Totus extraiga fotos, medidas y redacte tÃ­tulo, descripciÃ³n y SEO segÃºn tus instrucciones fijas.',
   'ImÃ¡genes: puedes quitar el fondo uniforme de fotos a PNG transparente directamente desde Productos o adjuntando una imagen en la burbuja de Totus IA.',
   'Usa el panel de combinaciones/variantes para gestionar sabores, nicotina, tamaÃ±os u ohmios, y envÃ­a los cambios a la cola de PrestaShop.'
  ]
 },
 ventas:{
  title:'Ventas Online',
  route:'Comercio â†’ Ventas (/ventas)',
  keywords:['ventas','pedidos','pedido','clientes online','ecommerce'],
  summary:'Consulta unificada de pedidos sincronizados desde las tiendas PrestaShop conectadas.',
  steps:[
   'Entra en Comercio â†’ Ventas y selecciona tienda, rango de fechas o buscador (nÃºmero de pedido, cliente o producto).',
   'Haz clic en un pedido para ver sus lÃ­neas, importes, mÃ©todo de pago, estado y enlaces relacionados.'
  ]
 },
 stock:{
  title:'Stock (Entradas, Inventario y Cotejo)',
  route:'Comercio â†’ Stock (/stock)',
  keywords:['stock','entradas','inventario','reponer','pistola','recuento','existencias'],
  summary:'MÃ³dulo unificado con 3 pestaÃ±as superiores: Entradas, Inventario y Cotejo.',
  steps:[
   'PestaÃ±a Entradas: selecciona la tienda destino, busca o escanea productos para reponer y registra entradas rÃ¡pidas de mercancÃ­a.',
   'PestaÃ±a Inventario: elige Modo Lista completa o Modo Pistola (escaneo) para hacer recuento fÃ­sico real y aplicar ajustes de inventario.',
   'PestaÃ±a Cotejo: accede al espacio completo de cotejo de albaranes/facturas frente a entradas de PrestaShop.'
  ]
 },
 cotejo:{
  title:'Cotejo de Entradas y Albaranes (Recepciones)',
  route:'Comercio â†’ Stock â†’ pestaÃ±a Cotejo (tambiÃ©n accesible en /cotejos)',
  keywords:['cotejo','cotejos','recepcion','recepciones','albaran','albaranes','equivalencia','equivalencias','pack','unit_factor','biblioteca'],
  summary:'ComparaciÃ³n documental guiada en 3 pasos entre la factura/albarÃ¡n del proveedor y la entrada de mercancÃ­a de PrestaShop.',
  steps:[
   'En la vista principal ves 4 tarjetas KPI (Total cotejos, Pendientes/Revisar, Cuadrados/Revisados y Equivalencias), filtros y el botÃ³n + Nuevo cotejo.',
   'Paso 1 (Documentos): adjunta o selecciona en la columna izquierda la factura/albarÃ¡n del proveedor y en la columna derecha la entrada de mercancÃ­a de PrestaShop (no modifica existencias ni crea gastos).',
   'Paso 2 (Comparar): pulsa âœ¨ Cotejar con Totus IA para que la IA lea los originales, consulte ops_stock_equivalences (equivalencias de nombres distintos y factores de pack unit_factor) y busque productos aproximados; o pulsa ðŸ” Cotejar sin IA (reglas).',
   'Paso 3 (Resultado y revisiÃ³n): revisa diferencias de unidades esperadas vs recibidas, guarda nuevas equivalencias para la Biblioteca de productos, corrige unidades con motivo si procede, descarga Excel/Informe o pulsa Marcar como revisado.'
  ]
 },
 prestashop:{
  title:'Centro PrestaShop',
  route:'Comercio â†’ PrestaShop (/prestashop)',
  keywords:['prestashop','conector','webservice','rotacion','calidad catalogo'],
  summary:'Panel tÃ©cnico directo por tienda PrestaShop (Hortimatic y NewOldSmok).',
  steps:[
   'Incluye pestaÃ±as de Resumen, Pedidos y ventas, CatÃ¡logo (calidad y avisos de EAN/peso/fotos), Consultas guardadas, Cajas y facturas, Recepciones y ConexiÃ³n.',
   'Desde ConexiÃ³n puedes comprobar los permisos reales de la clave Webservice y lanzar lecturas manuales.'
  ]
 },
 precio:{
  title:'Calculadora de Precios y MÃ¡rgenes',
  route:'Comercio â†’ Precio (/pricing)',
  keywords:['precio','precios','margen','margenes','rentabilidad','competencia','coste'],
  summary:'Estudio de costes de proveedor, precios de competencia y cÃ¡lculo de mÃ¡rgenes antes de publicar.',
  steps:[
   'Entra en Comercio â†’ Precio para comparar tarifas de proveedores y precios objetivo.',
   'Ajusta coste, IVA y margen deseado para calcular el PVP recomendado.'
  ]
 },
 clientes:{
  title:'Clientes, Proveedores y Marcas',
  route:'Contactos â†’ Clientes / Proveedores / Marcas',
  keywords:['cliente','clientes','proveedor','proveedores','marca','marcas','familia','familias','nif','cif'],
  summary:'Directorios compartidos para facturaciÃ³n, gastos, productos y recepciones.',
  steps:[
   'Contactos â†’ Clientes: ficha fiscal (NIF/CIF, direcciÃ³n, email) para facturas.',
   'Contactos â†’ Proveedores: alta rÃ¡pida de proveedores reutilizable en Gastos y Cotejos.',
   'Contactos â†’ Marcas: marcas y familias de productos.'
  ]
 },
 cajas:{
  title:'Cajas Diarias',
  route:'GestiÃ³n y anÃ¡lisis â†’ Cajas (/cajas)',
  keywords:['caja','cajas','cierre','cierres','efectivo','tarjeta','bizum','retirada','borrador'],
  summary:'Control de cierres diarios por tienda y cajÃ³n (efectivo inicial, cierre, tarjeta, Bizum, online, retiradas y gastos de caja).',
  steps:[
   'Selecciona tienda y fecha para revisar o crear un cierre.',
   'Puedes abrir una caja en estado borrador indicando el efectivo inicial (tambiÃ©n pidiÃ©ndoselo a Totus IA), pero nunca debes cerrarla hasta hacer el conteo real.',
   'Cada cambio de efectivo o tarjeta queda registrado con trazabilidad.'
  ]
 },
 gastos:{
  title:'Gastos y Facturas de Proveedor',
  route:'GestiÃ³n y anÃ¡lisis â†’ Gastos (/gastos)',
  keywords:['gasto','gastos','factura proveedor','iva','irpf','re','recargo equivalencia','pagado'],
  summary:'Registro contable y fiscal de facturas y tickets de compra con desglose de impuestos y PDF original adjunto.',
  steps:[
   'Pulsa Nuevo gasto, elige tienda, proveedor, fecha, nÃºmero de factura, lÃ­neas (base, IVA, RE, IRPF) y estado de pago.',
   'Adjunta siempre el PDF original (se archiva en OneDrive).',
   'TambiÃ©n puedes adjuntar una factura PDF en el Chat o en la burbuja de Totus IA para que la valide (simular) o la prepare para registro.'
  ]
 },
 facturacion:{
  title:'FacturaciÃ³n Emitida',
  route:'GestiÃ³n y anÃ¡lisis â†’ FacturaciÃ³n (/facturacion)',
  keywords:['facturacion','factura emitida','proforma','rectificativa','serie','cobro'],
  summary:'EmisiÃ³n de facturas completas, proformas y rectificativas por serie fiscal y seguimiento de cobros.',
  steps:[
   'Elige cliente, serie y lÃ­neas con sus impuestos para emitir borrador o factura definitiva.',
   'Registra cobros o convierte proformas en facturas definitivas desde la ficha.'
  ]
 },
 documentos:{
  title:'Documentos (Archivo OneDrive)',
  route:'GestiÃ³n y anÃ¡lisis â†’ Documentos (/documentos)',
  keywords:['documento','documentos','onedrive','pdf','archivo','original'],
  summary:'Repositorio centralizado en OneDrive para facturas, albaranes y justificantes.',
  steps:[
   'Consulta, previsualiza o descarga cualquier original PDF o imagen.',
   'Un documento vinculado a un gasto o a una recepciÃ³n de cotejo estÃ¡ protegido frente a borrado accidental.'
  ]
 },
 fiscalidad:{
  title:'Fiscalidad e Impuestos',
  route:'GestiÃ³n y anÃ¡lisis â†’ Fiscalidad (/fiscalidad)',
  keywords:['fiscalidad','impuestos','trimestre','modelo','303','130','liquidacion'],
  summary:'Resumen de IVA soportado/repercutido, IRPF, ajustes y registro de pagos fiscales.',
  steps:[
   'Selecciona ejercicio y trimestre para revisar el balance fiscal de las tiendas activas en modo producciÃ³n.',
   'Registra pagos de modelos fiscales y ajustes autorizados.'
  ]
 },
 informes:{
  title:'Informes y Diario Mensual Excel',
  route:'GestiÃ³n y anÃ¡lisis â†’ Informes (/informes)',
  keywords:['informe','informes','excel','diario mensual','gestoria','csv','exportar'],
  summary:'GeneraciÃ³n de informes por periodo y descarga del Diario Mensual en Excel con colores y fÃ³rmulas para gestorÃ­a.',
  steps:[
   'Elige aÃ±o, mes y tienda para descargar el Diario Mensual Excel o el paquete completo para gestorÃ­a.',
   'TambiÃ©n puedes pedirle a Totus IA "sÃ¡came el diario mensual de [mes] de [tienda]" para recibirlo al momento.'
  ]
 },
 automatizaciones:{
  title:'Automatizaciones y Colas',
  route:'Sistema â†’ Automatizaciones (/automatizaciones)',
  keywords:['automatizacion','automatizaciones','cola','colas','sincronizacion','atascado','cron'],
  summary:'SupervisiÃ³n de colas de sincronizaciÃ³n hacia PrestaShop y tareas automÃ¡ticas programadas.',
  steps:[
   'Revisa envÃ­os pendientes, en conflicto o inciertos hacia Hortimatic y NewOldSmok.',
   'Puedes reintentar o cancelar trabajos atascados aquÃ­ o pidiÃ©ndoselo a Totus IA (consultar_colas / controlar_cola).'
  ]
 },
 apis:{
  title:'APIs y Conexiones Externas',
  route:'Sistema â†’ APIs (/apis)',
  keywords:['api','apis','gemini','clave','b2b','vaperalia','modo produccion','pruebas','prestashop connector'],
  summary:'Panel organizado en 3 bloques: Inteligencia Artificial (Gemini), Tiendas online (PrestaShop) y Proveedores B2B.',
  steps:[
   'Bloque Inteligencia Artificial: contiene Gemini Â· Asistente Central (chat, Zona IA y burbuja con gemini-2.5-flash) y Gemini IA Â· Importador de Productos (fichas desde URL con gemini-3.5-flash-lite e instrucciones fijas).',
   'Bloque Tiendas online: muestra el selector de Tiendas en modo real (ProducciÃ³n ENCENDIDA/apagada), las tarjetas de Hortimatic y NewOldSmok, el botÃ³n Conector PrestaShop y Establecimiento y cajas.',
   'Bloque Proveedores B2B: guarda usuarios/contraseÃ±as de mayoristas (como Vaperalia) cifrados en Vault o impÃ³rtalos por CSV.'
  ]
 },
 zona_ia:{
  title:'Zona IA y Asistenta de Voz',
  route:'Sistema â†’ Zona IA (/zona-ia)',
  keywords:['zona ia','ia','burbuja','mascota','kitty','davinia','diegito','kinki','voz','microfono','piper','memoria','modelo'],
  summary:'Centro de configuraciÃ³n del cerebro, personalidad, reglas, presupuesto, voz y mascota flotante de Totus IA.',
  steps:[
   'Configura identidad, carÃ¡cter, rol, reglas, tareas y motor Gemini (gemini-2.5-flash recomendado) y pulsa Guardar configuraciÃ³n.',
   'Activa/desactiva capacidades concretas (productos, cajas, facturas, cotejos, colas, informes, ayuda) y lÃ­mites de gasto diario/mensual.',
   'Burbuja flotante: elige mascota (Kitty, Davinia, Diegito, Kinkiâ€¦), tamaÃ±o, botones rÃ¡pidos, voz neuronal Piper en espaÃ±ol y micrÃ³fono ðŸŽ™ï¸ para dictar Ã³rdenes con auto-envÃ­o y respuesta hablada (ðŸ”Š Voz).'
  ]
 },
 configuracion:{
  title:'ConfiguraciÃ³n Personal y Apariencia',
  route:'Sistema â†’ ConfiguraciÃ³n (/configuracion)',
  keywords:['configuracion','apariencia','tema','oscuro','claro','orden menu','modulo inicial'],
  summary:'PersonalizaciÃ³n visual de la interfaz, mÃ³dulo de inicio y orden del menÃº lateral por usuario.',
  steps:[
   'Elige tema, colores, mÃ³dulo que se abre al iniciar sesiÃ³n y orden de los mÃ³dulos en el menÃº lateral.',
   'Los cambios personales se aplican solo a tu usuario.'
  ]
 },
 administracion:{
  title:'AdministraciÃ³n, Permisos y Copias',
  route:'Sistema â†’ AdministraciÃ³n (/administracion)',
  keywords:['administracion','admin','usuarios','permisos','rol','roles','log','auditoria','backup','copia seguridad','almacenamiento'],
  summary:'GestiÃ³n de equipo, roles y permisos granulares, registro de actividad y copias de seguridad diarias en OneDrive.',
  steps:[
   'Usuarios y Roles: crea cuentas de equipo o cuentas tÃ©cnicas y define permisos exactos (ver, crear, editar, eliminar) por mÃ³dulo.',
   'Registro de actividad (Log): audita acciones y permite limpieza autorizada.',
   'Almacenamiento y Copias: revisa el estado de OneDrive y los respaldos automÃ¡ticos diarios (00:35 Europe/Madrid).'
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

