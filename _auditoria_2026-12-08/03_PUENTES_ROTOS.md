# 03 · Puentes rotos y diferencias verificadas

**Final · 8 de diciembre de 2026.** Confirmado significa que existe evidencia en archivos servidos, paquetes activos, metadatos de PostgreSQL o resultados de pruebas. Un problema estático de permisos o contrato se puede confirmar sin invocar la operación.

## P0 · Permisos de memoria e historial

Cinco RPC públicas de Final tienen `SECURITY DEFINER` y conceden ejecución efectiva a `anon` y `authenticated`:

| Rutina | Efecto según su definición |
|---|---|
| `totus_ai_memory_list` | Lee recuerdos de empresa y del correo indicado. |
| `totus_ai_memory_save` | Guarda o modifica memoria personal o de empresa. |
| `totus_ai_memory_delete` | Elimina un recuerdo de empresa o asociado al correo indicado. |
| `totus_ai_thread_get` | Lee el historial de la burbuja asociado al correo indicado. |
| `totus_ai_thread_save` | Inserta o reemplaza el historial de la burbuja para ese correo. |

**Evidencia.** `pg_proc.prosecdef=true`, `has_function_privilege(...,'EXECUTE')` para ambos roles y lectura de las cinco definiciones. Ninguna deriva el correo de `auth.uid()`, valida la sesión o exige rol del servidor en su cuerpo. `totus-ai/index.ts:114–149, 201` verifica la identidad en su vía normal y llama a estas rutinas con cliente de servicio. Los permisos efectivos de las RPC dejan una vía paralela a ese control. RLS de las tablas está activa. El hallazgo acredita la configuración y el alcance potencial. Esta auditoría no determinó si hubo accesos previos.

**Referencia de código.** `supabase/migrations/20261208031500_ai_memory.sql`; registro aplicado con ID `20261208020530`. Corrección prioritaria y pruebas en [05](05_PLAN_LIMPIEZA.md).

## P1 · Catálogo: el cron y el procesamiento muestran estados distintos

- Supabase confirma v22 activa. El paquete activo incluye la consulta ascendente por `date_upd,id`, reintento con idiomas activos en lecturas localizadas y freno de reconciliación si la lista remota está vacía. `tests/catalogue-inactive-language-qa.mjs` pasa en simulación.
- Dos lecturas vieron 3.945 y 3.934 entradas en `private.totus_catalogue_pending`. En la segunda, 3.922 tenían cero intentos y 12 tenían un intento. Las 3.934 correspondían al mismo vínculo; 3.933 estaban disponibles para procesar al tomar la muestra. La más antigua del grupo sin intentos se actualizó a las 18:07 de Madrid. La primera lectura tuvo actividad de cola a las 19:15. Hay movimiento observado, pero el pendiente sigue elevado.
- Los dos vínculos estaban habilitados. Sus cursores de origen mostraban `2026-12-08 18:06:26` y `2026-12-07 14:01:50`, con la zona de origen sin confirmar. Ambas recepciones más recientes rondaban las 19:15 de Madrid. El último registro en la tabla de recibos era de las 19:04. La cola saliente mostraba 70 completadas y 11 canceladas en total.
- El cron de catálogo registraba 1.440 ejecuciones correctas y cero fallos en las últimas 24 horas. El procedimiento programa una llamada HTTP. Correlacionar respuesta del worker, reservados, completados, reintentos y antigüedad por tienda para valorar el atasco. La muestra no permite atribuir causa.
- `supabase/functions/totus-catalogue-events/event-handler.js:58` espera la llamada de cursor pero maneja excepciones sin comprobar el campo `error` de la respuesta de Supabase. Si falla con el formato normal del SDK, el cursor puede quedarse atrás sin que ese bloque lo registre. Revisar también el error de cada despacho y diferenciar intento de confirmación.

## P1 · Dependencias y empaquetado

- La comprobación de imports relativos con destino estático, quitando `?v=` de navegador, halló **cero destinos ausentes en fuente** en 445 archivos de la última lectura de `src` y `supabase/functions` fuera de vendor. En publicación (411 archivos equivalentes), `supabase/functions/totus-ai/tools.ts:6–7` importa `assistant-attachments.ts` y `assistant-operations.ts`, ausentes allí. Faltan además directorios enteros de Edge en la copia publicada.
- El control oficial `node tools/check-deployment-manifest.mjs` falló inicialmente por la dependencia `totus-assistant` → Visión → `src/application-cors.js`. Tras aparecer el PR en la fuente se repitió y falla primero al resolver `ai-contract.js` para ese mismo paquete. El barrido final encontró **16 omisiones de dependencias entre cuatro servicios**. `totus-assistant`, `totus-product-vision`, `totus-product-vision-web` y `totus-ai` omiten cada uno `ai-contract.js`, `src/product-import-rules.js` y `src/product-import-validate.js` a través de Visión. Los paquetes Assistant y Visión web omiten además `src/application-cors.js`. IA omite también `totus-manual.js` y `doc-templates.js`. Los archivos existen en la fuente.
- Los 16 paquetes activos descargados contienen todos sus imports relativos literales detectados. La v53 sí trae sus dependencias. El fallo local afecta reproducibilidad y próximos empaquetados; por presencia de archivos, el paquete activo supera ese control estático.
- `stability/live-services.json` empieza en una captura del 16/11 y consigna `totus-connections` v60. Final está en v65. El fichero histórico no certifica el estado actual.

## P1 · Datos y RPC

| Estado | Hallazgo verificable |
|---|---|
| Esquema equivocado en código activo | `totus-ai/tools.ts:407` consulta `totus_central_product_sync_queue` sin esquema. La tabla existe exclusivamente en `private` y `service_role` no tiene SELECT directo. Al ignorar `syncRes.error`, el historial del producto puede aparecer vacío sin explicación. Usar un contrato autorizado por producto y tienda. |
| Esquema equivocado en código activo | `totus-ai/tools.ts:423` busca `totus_websites` como tabla pública para componer la foto alternativa. Existe `private.totus_websites` y hay una RPC pública homónima, dos objetos distintos. Se ignora el error de la consulta. |
| Permiso insuficiente en código activo | `totus-connections/central-product-sync.js:54` ya fija `private` para `totus_web_native_catalogue_jobs`, pero PostgreSQL confirma ausencia de SELECT directo para `service_role`. Se descarta el error y se pierde la fuente alternativa del perfil si esa rama se usa. |
| Contrato del PR ausente en Final | `public.product_ai_imports` y `public.totus_product_ai_import_saved` no existen en Final. Son dependencias nuevas del PR #3, no faltas de la v45 actualmente publicada. |
| RPC existentes por nombre | Al comienzo, los 113 nombres literales detectados en fuente y los 53 detectados en publicación para las formas de llamada analizadas aparecían en `pg_proc` público. La llamada nueva `rpc('totus_product_ai_import_saved', …)` del modal se cotejó aparte y la RPC está ausente. No se hallaron ausencias de nombre entre llamadas equivalentes de los 16 paquetes. La comprobación no abarca todos los destinos montados dinámicamente, sobrecargas, argumentos, privilegios o caché de PostgREST. |

## P1 · Cuatro referencias de versión

| Plano | Evidencia |
|---|---|
| Código fuente | Directorio rastreado en el repositorio padre `totusAntigravity`; rama `master`, HEAD `476f5d2c383632d2584392e9718d3a225ded740e`, con cambios previos en IA, catálogo, Stock e interfaz y sin remoto listado. En la lectura final se añadieron sobre ese mismo HEAD los archivos locales del PR #3. `publicacion-final` figura como enlace Git a un commit previo en ese padre. |
| Publicación local | Repo propio `main`, HEAD `70293445593441b70bc2b1a8bd8f3e3bc22db7dd`, coincide con GitHub `refs/heads/main`. `build-info.json` identifica interfaz `aec999f0f7b7b230a04e8de82166c0656c2c1d5b`; `.app-build` contiene `edb5ec4656d938952fb0f37b84a223002637c23a`. Los dos identificadores de artefacto no resuelven como objetos Git en el repositorio local de publicación. |
| Web pública | GET 200 de entrada, `inicio`, `productos`, `zona-ia`, `app.js`, `config.js`, modal, burbuja, Zona IA y `sw.js`. Esas respuestas coinciden con la publicación local al normalizar finales de línea. El HTML activo referencia `v=aec999…`. También se verificaron los dos marcadores de compilación. |
| Supabase Final | Metadatos de 16 Edge Functions y paquetes activos. `totus-ai` v53 tiene 29/31 archivos equivalentes a la lectura final de fuente. Las otras dos piezas son Visión y el recolector de fotos, que cambiaron al aparecer el PR local. Los 31 archivos coincidían en la lectura inicial. Catálogo v22 tiene 9/12: difieren `totus-ai/cloudflare.js`, `totus-catalogue-events/processor.js` y `totus-web-sync/native-catalogue.js`. `event-handler.js`, `delta-reader.js` y `shared-reader.js` coinciden con la fuente bajo esa normalización. |
| GitHub PR #3 | Abierto, `merged=false`, `mergeable=false` en la consulta. Rama `claude/project-thread-ti6ab6`, HEAD `762a8366ee12cce6faeb297628f7e6375e1a8fda`, 11 archivos. Su base listada en el PR es `da80a543…`. La razón exacta de `mergeable=false` quedó sin resolver. [PR #3](https://github.com/hortimatic/Totus-Central-Final/pull/3) |

### Paquetes activos frente a disco

Cada celda de comparación indica **equivalentes / diferentes / ausentes** sobre el conjunto devuelto por la API del paquete activo. Se compararon longitud y dos huellas de contenido tras normalizar LF, BOM inicial y saltos finales. La detección no incluye igualdad binaria ni archivos locales adicionales. Los conteos de publicación incluyen diferencias esperables en archivos compartidos con sufijo de caché y omisiones porque el artefacto web contiene solo cinco directorios de Edge.

| Edge Function | Versión | Archivos activos | Fuente | Publicación |
|---|---:|---:|---:|---:|
| `team-admin` | 7 | 4 | 0 / 0 / 4 | 0 / 0 / 4 |
| `totus-ai` | 53 | 31 | 29 / 2 / 0 | 13 / 13 / 5 |
| `totus-assistant` | 22 | 13 | 11 / 2 / 0 | 4 / 0 / 9 |
| `totus-backup-run` | 11 | 11 | 3 / 8 / 0 | 1 / 6 / 4 |
| `totus-catalogue-events` | 22 | 12 | 9 / 3 / 0 | 5 / 7 / 0 |
| `totus-catalogue-events-pilot` | 7 | 8 | 1 / 7 / 0 | 5 / 3 / 0 |
| `totus-central-product-removal-pilot` | 5 | 33 | 5 / 25 / 3 | 13 / 17 / 3 |
| `totus-connections` | 65 | 34 | 31 / 3 / 0 | 10 / 24 / 0 |
| `totus-onedrive` | 13 | 14 | 3 / 11 / 0 | 1 / 6 / 7 |
| `totus-prestashop-alerts` | 7 | 12 | 5 / 7 / 0 | 4 / 7 / 1 |
| `totus-product-vision` | 45 | 4 | 2 / 2 / 0 | 2 / 0 / 2 |
| `totus-product-vision-web` | 10 | 9 | 5 / 4 / 0 | 3 / 0 / 6 |
| `totus-recovery` | 8 | 10 | 7 / 3 / 0 | 3 / 4 / 3 |
| `totus-stock` | 15 | 6 | 5 / 1 / 0 | 3 / 3 / 0 |
| `totus-tpv` | 31 | 77 | 68 / 9 / 0 | 35 / 40 / 2 |
| `totus-web-sync` | 28 | 12 | 9 / 3 / 0 | 6 / 6 / 0 |

La versión web/MCP lleva su propia revisión de `totus-product-vision/index.ts`, con diferencias frente al archivo incluido en v45 y v53. `cloudflare.js` también difiere entre paquetes, incluido catálogo. Verificar por servicio antes de extraer dependencias comunes.

## P1 · Integración del PR #3

Los 11 archivos estaban ausentes como conjunto en la primera lectura. En la lectura final, los 11 blobs locales coincidieron individualmente con el SHA de GitHub al normalizar CRLF a LF. Tres son archivos rastreados modificados y ocho son nuevos sin seguimiento, con HEAD todavía en `476f5d2`. El benchmark de reglas ejecutado desde esa copia pasó 18 casos. La prueba de navegador quedó bloqueada por la restricción de red local y la prueba Deno/Edge quedó pendiente. La propuesta calcula precio/coste/margen mediante reglas, separa extracción y redacción, aporta revisión en el modal y añade registro y prueba de validación. Los 11 archivos cambian el modal, los tres módulos de importación en `src/`, el recolector de fotos, la entrada y el contrato IA de Visión, una migración y tres pruebas. El contraste con la web demuestra que el modal servido sigue siendo el de la copia local publicada. El paquete v45 activo carece del nuevo archivo `ai-contract.js`.

La migración propuesta permite registrar guardado mediante una función privilegiada cuando `created_by` es nulo. Revisar la asociación del comprobante con el autor y el producto exacto, y la validación del alta desde el servidor. El modal usa una llamada asíncrona de registro separada del alta. Exigir prueba de coherencia cuando tienda confirma y la anotación falla. Son observaciones del PR abierto, no hallazgos de exposición de la versión activa. [PR #3](https://github.com/hortimatic/Totus-Central-Final/pull/3)

## P2 · Rutas de IA y manejo de cuota

En la v53 activa, el selector incluye Gemini 3 Flash y se conserva `context_note` dentro del hilo de la burbuja. La ruta de respuesta prueba modelos alternativos y, si no recupera, devuelve un mensaje explícito de error construido a partir del fallo. En el control de presupuesto de burbuja y voz solo se rechaza si se obtiene una denegación explícita. Si la comprobación devuelve `data: null` o lanza, el código puede continuar sin un resultado de cupo válido. Comparar esa política con la de trabajos de chat y la de importación de productos. Pruebas existentes: el contrato antiguo de interfaz espera el literal «Cuota» y el proveedor devuelve ahora diagnóstico explícito de 429 (ver anexo 06).

## Endpoints, pilotos y compatibilidad histórica

- `/precio/index.html` y `/prestashop/index.html` devuelven 404. El mapa actual `src/module-navigation.js:3` no los registra como entradas públicas; revisar enlaces históricos y preservar las rutas vigentes de Ventas, Productos y Precio dentro de la pantalla correspondiente. Los 404 no demuestran una avería de esas pantallas.
- `totus-catalogue-events-pilot` y `totus-central-product-removal-pilot` están ACTIVE sin carpeta propia en la fuente ni cron programado visible. Su uso por integraciones externas o manuales queda pendiente de confirmar antes de deprecar.
- `supabase/migrations/20261106170000_prestashop_product_create_journal.sql:258` contiene una URL histórica del proyecto excluido. En las definiciones activas de Final con URL embebida de Edge se detectaron ocho rutinas referidas a Final y ninguna referida al proyecto excluido. Los scripts históricos siguen siendo peligrosos como mecanismo de reproducción sin revisión.
- El historial de Final tiene 274 IDs de migración, `codigo-fuente/supabase/migrations` 225 nombres con ID en la lectura final (224 al comienzo, antes de la migración del PR #3) y publicación tres. La coincidencia literal fuente–Final es de 7 IDs. Quedan 218 IDs locales y 267 aplicados sin par literal. Ejemplos con nombre equivalente: `ai_memory` local 20261208031500 ↔ aplicado 20261208020530 y `clean_sync_queue_and_harden_bind` local 20261208111100 ↔ aplicado 20261208101100. Una fecha distinta no basta para decidir qué SQL falta.

## Evidencia y límites de validación

Se revisaron las reglas y la matriz de estabilidad, la referencia histórica privada de continuidad, código y manifiestos locales, Git remoto de Final, GET de contenido público, paquetes de gestión y metadatos SQL de Final. Se excluyeron escrituras, invocaciones operativas y solicitudes a las tiendas. El muestreo de rutas, imports y RPC es verificable pero no certifica todos los recorridos. Véanse [04](04_LO_QUE_FUNCIONA.md) y [06](06_TESTS.md).

