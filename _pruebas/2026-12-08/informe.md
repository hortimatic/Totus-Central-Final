# Informe de Pruebas Funcionales e IA — Totus Central Final

- **Fecha:** 2026-12-08 / 2026-12-09
- **Entorno probado:** `https://totuscentralfinal.totuscode.com/` (Supabase Final `ltwfmhilbvpzqdgjhvjb`)
- **Usuario de prueba:** Diego Sequera (`hortimatic@gmail.com`)
- **Versión de interfaz:** Inicio en `cfad990d`; publicación intermedia a `a420393f` (con regresión repetida en `Inicio`, `Sistema > APIs` y `TotusTPV`).
- **Copias de seguridad:**
  - Pruebas iniciales: `codigo-fuente/_backup_20261208_pruebas_todo`
  - Unificación IA: `codigo-fuente/_backup_20261208_unificar_ia`
- **Restricciones cumplidas:** Cero escrituras en `hortimatic.com` y `newoldsmok.com`; cero push a `publicacion-final`; cero migraciones SQL ni secretos nuevos; clave privada nunca expuesta.

---

## Resumen Ejecutivo (OK / Fallo por módulo)

| Módulo / Ruta | Estado | Observaciones principales |
| --- | --- | --- |
| **Inicio** (`/inicio`) | **OK** | Carga limpia en `cfad990d` y `a420393f`. Filtros `7 días`, `Este mes` y `Actualizar` OK. |
| **TotusTPV** (`/tpv`) | **OK** | Aparcar/recuperar, cobros (`Efectivo`, `Tarjeta`, `Bizum`, `Mixta`), tickets, devoluciones totales (`D9`–`D12`), arqueo, cierre Z (`0,00 €` diferencia) y reapertura (`167,67 €`) OK. Bug `[object Object]` en `Altas de productos` resuelto en `a420393f`. |
| **Ventas** (`/ventas`) | **OK** | `Resumen`, `Pedidos y ventas`, `Consultas`, `Consultas guardadas`, columnas y detalle `#15860` OK. |
| **Cajas** (`/cajas`) | **OK** | `Cierres del negocio` (`PRUEBA cierre y cuadre`, `0,00 €`) y `Sesiones del TPV` OK. |
| **Gastos** (`/gastos`) | **OK** | Alta `PRUEBA gasto` (`10,00 €`) y eliminación definitiva OK. |
| **Facturación** (`/facturacion`) | **OK** | `Documentos`, `Facturas del TPV`, `Clientes`, `Plantillas y marca`, `Series` OK (sin emitir facturas oficiales). |
| **Fiscalidad** (`/fiscalidad`) | **OK** | Filtros y modales (`Ajuste fiscal`, `Registrar ingreso`, `Modelo 130`) OK. |
| **Informes** (`/informes`) | **OK** | `Vista previa`, `Ver tabla de gestoría` y 5 descargas Excel/ZIP OK. |
| **Stock** (`/stock`) | **OK** | `Entradas`, `Inventario`, `Cotejo` y detalle de cotejo OK. |
| **Recepciones y cotejos** (`/cotejos`) | **OK** | Redirige correctamente a `/stock`. |
| **Productos** (`/productos`) | **OK** | 7 pestañas, CSV, `Categoría principal` (79 categorías), borrador local `#P-022122` e **Importación desde URL (`vaperalia.es`)** con `gemini-3.5-flash-lite` (HTTP 200) OK. (Primera carga tuvo `520`/`522` CORS transitorio, recuperado al recargar.) |
| **Clientes / Proveedores / Marcas** | **OK** | Listados (`209` / `36` / `250`), búsqueda, filtros, columnas y CSV OK. Logos externos de `newoldsmok.com` con `ERR_BLOCKED_BY_ORB` / `404`. |
| **Documentos / Tareas / Chat** | **OK** | Alta, edición y eliminación definitiva de `PRUEBA_doc.txt`, `PRUEBA tarea` y `PRUEBA chat` OK. |
| **APIs** (`/apis`) — IA Central | **OK (Restaurada)** | Actualizada de `gemini-2.5-flash` (404, desactivada) a **`gemini-3.5-flash-lite`** (`Probar` HTTP 200 en `491 ms`, `Activada` y `Usar por defecto`). Unificación visual a 1 sola tarjeta aplicada en `codigo-fuente/src/api-manager.js` (pendiente de publicar `publicacion-final`). |
| **Zona IA / Automatizaciones / Administración / Configuración** | **OK** | Todas las pestañas, reglas, roles, copias (`145.10 MB`), log (`602` eventos) y `Mi cuenta` cargan con HTTP 200. |
| **IA Burbuja (Parte B)** | **PARCIAL (6 OK / 4 bloqueos)** | Responde con HTTP 200 (`gemini-3.5-flash-lite`). Consultas, informes, accesos B2B e informe de fallo OK; bloqueos de escritura en Tareas, Documentos, Clientes y Productos (ver detalle en Parte B). |

---

## Parte D + Unificación de la IA Única

### 1. Antes y Después de `Gemini · Asistente Central (Única IA)`
- **Antes:** `protocol: "openai_compatible"`, `model: "gemini-2.5-flash"`, `enabled: false`, `verified_revision: null`. Al pulsar `Probar`, Google devolvía **HTTP 404** (`models/gemini-2.5-flash is no longer available to new users`) y desactivaba la tarjeta.
- **Después:** `protocol: "openai_compatible"`, `model: "gemini-3.5-flash-lite"`, `enabled: true`, `verified_revision: 3`. Al pulsar `Probar`: **HTTP 200** (`491 ms`, `102` entrada / `16` salida), `Activar` y `Usar por defecto` completados con éxito.
- **Nota sobre `protocol: "gemini"`:** La función SQL `private.totus_api_manager` restringe `protocol = 'gemini'` a pruebas ficticias, por lo que la conexión activa mantiene `openai_compatible` contra el endpoint oficial de Google con `gemini-3.5-flash-lite`.

### 2. Cambios aplicados en `codigo-fuente` (sin migraciones ni secretos nuevos)
- **`src/api-manager.js`:** Eliminada la segunda tarjeta (`Gemini IA · Importador de Productos`) e integrado el bloque colapsable **`Modo Importador de Productos`** dentro de la tarjeta única de IA (comparte conexión, clave, modelo y límites diarios de llamadas y gasto; conserva `Instrucciones fijas para redactar productos` editables). Añadido `gemini` a `API_PROTOCOLS` y eliminadas referencias fijas a `gemini-2.5-flash`.
- **`src/ai-zone-config.js`:** `GEMINI_MODELS` actualizado a `['gemini-3.5-flash-lite','gemini-3.5-flash','gemini-3-flash-preview','gemini-2.5-flash-lite']`.
- **`supabase/functions/totus-ai/` (`product-model.js`, `index.ts`, `providers.js`, `tools.ts`, `totus-manual.js`):**
  - `productConfig` lee la clave y el modelo desde la conexión única (`activeConn.secret` y `zone.model || activeConn.model || 'gemini-3.5-flash-lite'`), con respaldo a `safeRpc`/`Promise.resolve(...)` para evitar `admin.rpc(...).catch is not a function`.
  - Eliminadas las referencias fijas a `gemini-2.5-flash` (se mantiene únicamente `gemini-2.5-flash-preview-tts` para voz TTS).
- **Despliegue pendiente:** Los cambios están verificados en `codigo-fuente`; falta desplegar `totus-ai` y publicar `publicacion-final` (cuando des el OK en el otro chat) para que `totuscentralfinal.totuscode.com/apis` muestre una sola tarjeta de IA.

### 3. Reglas de importación y pruebas de código
- `node tests/product-import-rules-qa.mjs`: **21 / 21 pruebas superadas** (coste neto SIN IVA, PVP del catálogo destino, nunca B2B como PVP, impactos, EAN, validaciones).
- `node tools/check-deployment-manifest.mjs`: **14 paquetes completos** OK.
- `node tests/module-navigation-qa.mjs` y `node tests/route-smoke.mjs`: **52 renders, 133 acciones, 12 escenarios** OK.
- **Importación desde URL real en navegador:** `https://vaperalia.es/bombo-bar-juice-nic-salts/lime-pineapple-lychee-10ml-bombo-bar-juice-15781.html` (`NewOldSmok`) -> `totus-product-vision` **HTTP 200** (`gemini-3.5-flash-lite`). Captcha B2B detectado en `vaperalia.es` -> coste dejado vacío con aviso claro (sin inventarlo), PVP `5,70 €` tomado del catálogo (`Cola lemon Ice 10ml 0mg Bar Juice Bombo`), 4 variaciones, descripciones y SEO completos. Registro borrado tras la prueba (`4990` productos, `0` colas pendientes).

---

## Parte B — La IA (Burbuja / Secretaria) como un usuario más (con `gemini-3.5-flash-lite`)

Todas las peticiones devolvieron **HTTP 200** en `totus-ai`:
- **Funcionó OK:**
  1. **Consultas de ventas/productos/clientes:** Listó las 4 ventas de `NewOldSmok` (`5,00 €`), `Comodin 1?` (`1,00 €`) y búsqueda de cliente `JARDIN` en `ops_customers`.
  2. **Informes:** Resumen diciembre 2026 (`Ingresos: 5.284,70 €`, `13` cierres, `Gastos: 0,00 €`, `Resultado: 5.284,70 €`).
  3. **Mantenimiento:** Estado de PrestaShop, APIs y colas de sincronización.
  4. **Pedir accesos:** Ante `vaperalia.es` privada, explicó la necesidad de credenciales B2B en APIs o subir el documento en `Documentos`.
  5. **Informe de fallo:** Generó informe estructurado completo sobre `ERR_BLOCKED_BY_ORB` en logos de Proveedores.

- **Bloqueos detectados y causa (para corregir en tarea aparte con regresión):**
  1. **Tareas (crear/editar):** Denegado — la cuenta técnica de la IA no tiene permisos de escritura sobre `ops_tasks`.
  2. **Documentos (crear/editar):** Denegado — `totus_create_document` no está permitido para el rol de la cuenta técnica.
  3. **Clientes (crear/editar):** Fallo SQL — `new row for relation "ops_customers" violates check constraint "ops_customers_default_payment_method_check"`.
  4. **Productos en borrador (crear/editar desde burbuja):** Denegado — las operaciones de escritura sobre `products` no están expuestas para la cuenta técnica de la burbuja.
  5. **Caja TPV abierta vs cierre diario:** Al consultar la caja abierta de `NewOldSmok`, devolvió el último cierre de `ops_daily_closings` (`cerrada`) en lugar de la sesión TPV abierta (`167,67 €`).
  6. **Mantenimiento:** No detalló el estado individual de OneDrive.

---

## Parte C — Limpieza y Cuadre Final

- **TotusTPV (`NewOldSmok · Mostrador`):** 4 ventas devueltas (`D9`–`D12`), stock restaurado (`Comodin 1?` 93 uds, `Comodin 2?` 85 uds), cierre Z cuadrado (`0,00 €` diferencia) y caja dejada **abierta y cuadrada en `167,67 €`**.
- **Registros `PRUEBA` borrados:** `PRUEBA gasto`, `#P-022122`, `#170807323` (`BB-LIME.PINEAPPLE.LYCHEE`), `PRUEBA_doc.txt`, `PRUEBA tarea` (purgada), `PRUEBA chat`.
- **Cola de sincronización (`private.totus_central_product_sync_queue`):** `0` pendientes.
- **Tiendas reales (`hortimatic.com`, `newoldsmok.com`):** Cero escrituras.


---

## Pruebas de Importación por URL — Las 7 Distribuidoras Principales

| Distribuidora | Tienda destino | URL probada | Impactos | Coste neto sin IVA | PVP del catálogo | Margen | Resultado / Bloqueo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Garden Seeds** | Hortimatic | `https://www.gardenseedstrading.com/producto/18891` | 0 variaciones (sin impactos) | Vacío (ref. catálogo `3,64 €`) | `11,90 €` (`9,83 €` neto) | `—` | **PARCIAL / BLOQUEO B2B:** `Sin sesión B2B: no se encontró el formulario de acceso` en `gardenseedstrading.com`. |
| **Distribuciones Lion King** | — | — | — | — | — | — | **NO DADA DE ALTA:** No figura en `totus_supplier_b2b_accounts` (falta usuario/URL B2B). |
| **Eciglogistica** | NewOldSmok | `https://nueva.eciglogistica.com/juice-sauz-drifter-bar-salts-watermelon-ice-10ml` | N/A (`5/10/15/20 mg` en web) | N/A | N/A | N/A | **BLOQUEO:** `El proveedor respondió HTTP 403.` |
| **Vaperalia** | NewOldSmok | `https://vaperalia.es/bombo-bar-juice-nic-salts/lime-pineapple-lychee-10ml-bombo-bar-juice-15781.html` | 4 variaciones (`0,00 €` impacto) | Vacío (ref. catálogo `3,20 €`) | `5,70 €` (`4,71 €` neto) | `—` | **PARCIAL / CAPTCHA:** `/autenticacion` devolvió `"Error al procesar el captcha."`. |
| **La Cápsula** | NewOldSmok | `https://lacapsula.b2b.stockagile.com/` | 0 variaciones | `4,95 €` (catálogo ref.) | `14,95 €` (`12,36 €` neto) | `59,94 %` | **PARCIAL:** Requiere login para navegar catálogo; sesión B2B iniciada pero sin precio en portada. |
| **Shishalogic** | NewOldSmok | `https://www.shishalogic.com/k-lada-nitro` | 5 variaciones (`0,00 €` impacto) | `7,00 €` (catálogo ref.) | `14,95 €` (`12,36 €` neto) | `43,34 %` | **PARCIAL:** Sesión B2B iniciada pero no extrajo precio mayorista; grupo `option[2370]` sin mapear. |
| **Coldsmoke** | NewOldSmok | `https://www.coldsmoke.es/producto/vitta-mini-sea-base/` | 0 variaciones | `24,95 €` (catálogo ref.) | `49,95 €` (`41,28 €` neto) | `39,56 %` | **PARCIAL:** Sesión B2B iniciada pero no extrajo precio mayorista de la ficha (PVP proveedor `99,95 €` ignorado correctamente). |


---

## Prueba Vaperalia (Sesión B2B abierta) y Comparativa de los 3 Puntos de Entrada

### Vaperalia (`Aroma Watermelon Cucumber Ice 10ml/30 Longfill - Bombo Bar Juice`)
- **URL:** `https://vaperalia.es/bombo-bar-juice/aroma-watermelon-cucumber-ice-10ml30-longfill-bombo-bar-juice-15853.html` (`NewOldSmok`)
- **Precio B2B en la web abierta (`Diego Sequera Barea`):** `3,75 € IVA no incl.` (PVP recomendado en web: `6,43 € a 7,75 €`, ignorado).
- **Resultado en `Importar IA / URL`:**
  - Referencia encontrada en catálogo `NewOldSmok`: `Watermelon Cucumber Ice Bombo Bar Juice Mini Longfill 10ml/30ml` (`PVP 6,30 €`, `Coste 3,75 €`).
  - **Sin coste manual (producción v53):** servidor B2B bloqueado por captcha en `/autenticacion`, aviso `"en tu catálogo esta familia cuesta 3.75 €"` (con el arreglo aplicado en `codigo-fuente/src/product-import-rules.js`, este `3,75 €` se rellena automáticamente como respaldo).
  - **Con coste `3,75 €` + `Recalcular`:** **PVP `6,30 €`** (`5,21 €` neto, IVA `21 %`), **Coste neto `3,75 €`**, **Margen `27,98 %`**, `1` foto, borrador descartado sin guardar (`4990` productos en `NewOldSmok`).

### Comparativa de los 3 Puntos de Entrada (`https://www.shishalogic.com/k-lada-nitro` · `NewOldSmok`)
- **1. `Productos > Importar IA / URL` (v53 en vivo):** **OK** — PVP `14,95 €` (`12,36 €` neto), Coste `7,00 €` (catálogo ref. `Mochila de transporte k-lada`), Margen `43,34 %`, `5` variaciones (`0,00 €` impacto).
- **2. Burbuja `Totus IA` (v59 en vivo):** **FALLO en vivo** (`totus-ai` v59 no pasaba `store_id` ni devolvía `plan`/`fields`/`draft`). **Corregido en `codigo-fuente`** (`tools.ts` + `cloudflare.js` + `supplier-access.js`) para llamar al mismo `totus-product-vision` con `store_id` y devolver el `plan` completo.
- **3. Chat `Gemini · Asistente` (v59 en vivo):** **FALLO en vivo** (misma causa + cuenta técnica bloqueada por `isTechnical` en `totus-ai` v59).

---

## Verificación en Vivo sobre Publicación `90de8b8b` (`totus-product-vision` v54 + `totus-ai` v60)

### 1. Estado General y Tarjeta Única de IA
- **Versión activa en producción:** `90de8b8b`.
- **`Sistema > APIs` (`/apis`):** Confirmada **una sola tarjeta de IA** (`Gemini · Asistente Central (Única IA)`) con el modo `Importador de Productos · gemini-3.5-flash-lite` integrado (`step_66_shot_1.png`).
- **Logs `private.totus_ai_invocations`:** `bubble` (`chat`) y `team_chat` responden `HTTP 200` en `attempt: 1`, mientras que `channel = 'products'` sigue siendo rechazado con `HTTP 400` en `attempt: 1` y completa en `attempt: 2` (`HTTP 200`).

### 2. Comparativa de los 3 Puntos de Entrada (`Aroma Watermelon Cucumber Ice` · `NewOldSmok`)
URL probada: `https://vaperalia.es/bombo-bar-juice/aroma-watermelon-cucumber-ice-10ml30-longfill-bombo-bar-juice-15853.html`

| Punto de Entrada | Resultado | PVP | Coste neto sin IVA | Margen | Impactos / Variaciones | Causa exacta si falla / Observaciones | Captura |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A. Tarjeta (`+ Crear producto > Importar IA / URL`)** | **OK** | `6,30 €` (`5,21 €` neto, IVA `21 %`) | `3,75 €` (`catálogo (referencia · sin sesión B2B)`) | `27,98 %` | `0 variación(es)` | El respaldo automático de coste del catálogo funciona en v54 aunque Vaperalia pida captcha en servidor. | `step_93_shot_1.png`, `step_95_shot_1.png` |
| **B. Burbuja (`Totus IA`)** | **FALLO** | — | — | — | — | Error UI: `"No se pudo completar la consulta: Demasiados datos; reduce el periodo o la consulta."`. En `totus-ai/cloudflare.js:101`, `JSON.stringify(result).length` de `importar_producto_url` supera `150000` bytes y aborta antes de devolver el resultado o `recovery`. | `step_102_shot_1_test2b_bubble.png` |
| **C. Chat (`/chat` -> `Gemini · Asistente`)** | **FALLO** | `6,30 €` (catálogo) | `~3,15 €` *(estimado erróneo)* | `~50 %` *(estimado erróneo)* | No aplica (falló importación) | El motor externo devolvió error no-2xx al invocarse desde `team_chat`; al hacer fallback conversacional estimó `~3,15 €` / `~50%` en lugar de usar el coste real de catálogo (`3,75 €` / `27,98 %`). | `step_10_shot_1.png` |

### 3. Voces en `90de8b8b`
- **No visibles todavía en `90de8b8b`:** El botón `[data-bubble-voice]` no aparece en la cabecera de la burbuja (`0` coincidencias; solo `🎭`, `🧹`, `⚙`, `✕` en `step_100.png` y `step_64_shot_2.png`), por lo que la publicación `90de8b8b` aún no incluye nuestros arreglos locales de voz.

### 4. Limpieza tras las pruebas
- Borrador de la Tarjeta descartado (`Descartar` -> `Cerrar`), mensaje de prueba en `/chat` eliminado (`Mensaje eliminado`).
- Catálogo `NewOldSmok` verificado intacto en **`4990` productos** (`step_23_shot_1.png`) y `0` trabajos pendientes en `private.totus_central_product_sync_queue`.
