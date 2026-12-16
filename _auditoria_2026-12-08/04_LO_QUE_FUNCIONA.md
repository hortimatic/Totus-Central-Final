# 04 · Circuitos que conservar y pruebas de humo

## Evidencia directa de esta auditoría

- **Publicación y rutas básicas.** El dominio Final sirve el mismo contenido normalizado que la copia de publicación para la portada, Inicio, Productos, Zona IA y sus archivos principales. Humo: abrir con caché anterior, actualizar y comprobar una sola versión coherente de interfaz, scripts y estilos en las tres rutas.
- **Catálogo v22.** Despliegue confirmado y fixture de idiomas inactivos aprobado. El test también acredita paginación incremental, cursor y bloqueo de borrados por lista vacía. Humo: con datos aislados de ambas tiendas, un 500 en idioma inactivo recupera solo idiomas activos; cubrir lista remota vacía, dos páginas con la misma fecha, fallo del cursor y reintentos. Comprobar aparte reducción de cola y edad del ítem más antiguo por tienda.
- **IA v53.** Despliegue confirmado. Coincidieron 31 archivos en la lectura inicial y 29 en la final, cuando aparecieron los dos archivos del PR compartidos con este paquete. Pasan 13 casos de simulación del asistente, seis de burbuja y 20 de operaciones. Humo: una petición contextual en tres turnos, cambio de modelo, cuota 429 diferenciada, recuperación de hilo con la misma cuenta y denegación al cambiar de cuenta. Verificar propiedad de recuerdos y que el identificador de hilo compatibilice Chat y Burbuja. Cualquier prueba de memoria usa datos sintéticos.
- **Cron y despacho.** Los siete trabajos programados estaban activos y el historial de 24 horas no contenía fallos para ellos. Humo: verificar confirmación aguas abajo en cada caso. Comprobar proyección de catálogo, resultado de salidas, muestra de almacenamiento, entrega del espejo, copia recuperable y antigüedad de colas.
- **Protecciones con evidencia simulada.** La matriz completa del puente convencional pasa. Hay resultados favorables en Stock/recepción, transporte de TPV, firmas, códigos, cálculo de cobro y devolución. Cada prueba sigue siendo específica de su fixture.

## Matriz de los 30 circuitos protegidos

Los números corresponden a archivos de la matriz por circuito en orden **pasan / fallan / bloqueados / omitidos**. Un mismo archivo puede aparecer en varios circuitos. Un circuito solo con bloqueos u omisiones queda pendiente de prueba funcional. Los humos que crean o cambian datos se proponen exclusivamente para el laboratorio autorizado de la fase de arreglos.

| Circuito | Resultado de sus archivos | Humo propuesto |
|---|---|---|
| `totustpv-barcodes` | 12 / 0 / 6 / 4 | Preparar selección de varias páginas con códigos existentes y nuevos. Repetir una respuesta perdida. Debe conservar códigos previos y devolver un solo intento por objetivo; la etiqueta debe poder leerse a tamaño real en laboratorio. |
| `totustpv-disabled-stock` | 10 / 0 / 6 / 3 | Reponer en laboratorio un artículo deshabilitado. Sigue excluido de ventas, su stock sube una vez y el permiso de Productos limita el acceso correctamente. |
| `totustpv-central-cash` | 3 / 0 / 4 / 1 | Leer una caja autorizada, un pago, una devolución y una operación dudosa. Cuadrar movimientos y exportación, excluir el dudoso de lo liquidado y comprobar denegación de otra caja. |
| `totustpv-billing-bridge` | 2 / 0 / 3 / 1 | Abrir una factura y abono existentes desde Facturación. Verificar importes, permisos propios y bytes del PDF firmado. La lectura no genera documento ni ingreso. |
| `access` | 1 / 1 / 6 / 0 | Entrar con dos roles y cambiar de cuenta con una petición pendiente. Verificar restauración de ruta, cierre de sesión, denegación y ausencia de datos cruzados. |
| `products` | 4 / 2 / 9 / 0 | Con productos sintéticos, crear, editar y copiar con fotos y variantes. Simular pérdida de confirmación y recuperar con el mismo ID. Verificar relectura y ausencia de aviso de cambios tras la confirmación. |
| `sales` | 0 / 0 / 2 / 0 | Cargar pedidos simulados de ambas tiendas, filtrar fecha y pago, comparar margen y preferencias de columnas. Cambiar de tienda con una respuesta pendiente y descartar la respuesta vieja. |
| `receipts` | 1 / 0 / 1 / 0 | Abrir un original sintético, aplicar conversión de unidades y cotejar cantidades con una propuesta IA incorrecta. Verificar corrección determinista y un solo movimiento tras reintento. |
| `directories` | 0 / 0 / 4 / 0 | Leer y editar un contacto de prueba por tienda, verificar datos releídos, orden y búsqueda con un identificador repetido en otra tienda. Comprobar permiso denegado. |
| `finance` | 0 / 0 / 4 / 0 | Crear en laboratorio gasto y cierre con diferencia firmada, repartir por caja, perder confirmación y recuperarla. Contrastar totales, relectura y una sola contabilización. |
| `chat` | 0 / 0 / 1 / 0 | Crear conversación entre identidades de prueba, enviar adjunto y respuesta IA. Validar membresía, autor, duplicados por reintento y cambio de cuenta. |
| `automation` | 0 / 0 / 1 / 0 | Evento de pedido sintético, cambios de filtros y reintento de entrega. Verificar una sola alerta, separación de tiendas y exclusión de pedidos de mostrador según regla existente. |
| `home` | 1 / 2 / 6 / 0 | Abrir Inicio móvil y escritorio con dos tiendas, datos largos y respuesta parcial. Verificar widgets, totales por fechas, paneles y preferencias persistidas. |
| `appearance` | 0 / 0 / 2 / 0 | Probar dos fuentes, tamaño y tema guardados. Recargar en móvil y escritorio con caché previa y confirmar ausencia de desbordamiento y errores de contraste. |
| `storage` | 1 / 0 / 4 / 0 | En laboratorio conservar un original firmado, copiar, leer inventario y restaurar muestra a destino aislado. Comparar hash y tamaños; simular un archivo ausente y una copia incompleta. |
| `application-origin` | 1 / 0 / 0 / 0 | Comparar origen Final, origen inválido y preflight aislado. Final conserva acceso, el origen ajeno queda rechazado y no se cambia el proyecto de conexión. |
| `shared-interface-controls` | 1 / 0 / 25 / 0 | En Productos, Ventas y Directorios abrir panel de columnas, guardar preferencias, buscar en todo el catálogo y recargar. Verificar orden, altura y ausencia de controles duplicados. |
| `assistant-product-vision` | 0 / 0 / 1 / 0 | Importar dos URL de prueba con fichas distintas y fotos originales. Verificar redirecciones permitidas, límite de tamaño, rechazo de contenido inválido y aprobación explícita antes de enviar el alta. |
| `conventional-assistant` | 11 / 0 / 0 / 0 | Probar identidad delegada, catálogo de operaciones, copia/etapas de producto, anexar gasto y cotejos con originales sintéticos. Confirmar autorización por operación e idempotencia. |
| `totustpv-foundation` | 61 / 5 / 45 / 2 | Abrir caja, vender, simular pérdida de respuesta, recuperar ticket y devolver en laboratorio. Comprobar única operación, stock, total, cajón, operador, relectura de pago y separación de práctica y negocio. |
| `totustpv-native-boundary` | 0 / 0 / 0 / 1 | Ejecutar en laboratorio disponible el transporte nativo con perfiles sintéticos. Comprobar rechazo fuera del alcance, no redispatch al reiniciar y restauración del carrito de contexto. Mantener la decisión del usuario sobre módulos de tienda. |
| `stability-tooling` | 1 / 0 / 1 / 0 | Comparar contra referencia Git reproducible. Una retirada de ruta o import debe fallar. El servidor fixture debe cerrar al pasar o fallar y el manifiesto debe incluir cada dependencia. |
| `totustpv-offline-new-basket` | 3 / 1 / 3 / 0 | Guardar cesta sin red dentro de tienda/caja. Al volver, bloquear diferencias de importe y entregar una sola vez cuando coincide. Una cesta caducada o una cuenta distinta quedan separadas. |
| `totustpv-menu-links` | 1 / 0 / 3 / 1 | Crear enlace de prueba permitido por caja y otro inválido. Abrir el válido en otra pestaña sin perder ticket y comprobar que el cambio de operador descarta la respuesta pendiente. |
| `totustpv-return-policy` | 1 / 0 / 2 / 2 | Con devoluciones parciales desactivadas, una línea queda rechazada y el conjunto correcto avanza. Releer una devolución de respuesta dudosa sin segundo reintegro. |
| `totustpv-tender-summary` | 2 / 0 / 1 / 1 | Cobro mixto de prueba con efectivo recibido, cambio, importe externo y descuentos. La suma coincide con la cotización y se muestra la cifra pagadera exacta. |
| `totustpv-document-signatures` | 5 / 0 / 2 / 1 | Firmar copia aislada de factura y comparar hash de original. La firma añade su comprobante, conserva importes y se recupera con el mismo identificador. |
| `totustpv-original-refund-payments` | 3 / 0 / 2 / 1 | Devolver un pago mixto parcialmente consumido. Cuadrar céntimos y evitar superar saldo por método; repetir el intento de recuperar y obtener el mismo resultado. |
| `totustpv-profile-appearance` | 0 / 0 / 2 / 0 | Cambiar tema de perfil, recargar Mostrador en móvil y escritorio y revisar pestañas y objetivos táctiles antes y después de abrir caja. |
| `totustpv-shared-online-orders` | 1 / 0 / 4 / 0 | Desde TPV abrir la campana existente con pedido web y venta física de fixture. Mostrar solo el aviso web y conservar la cesta y el estado de pantalla completa. |

**Puertas de aceptación.** Conservar permisos de menor privilegio, separación por usuario/tienda/caja, originales, relectura de resultados y el mismo identificador al recuperar una confirmación incierta. Presentar resultados de simulación, laboratorio y Final de forma explícita por circuito. La [lista de resultados](06_TESTS.md) identifica la evidencia disponible.

