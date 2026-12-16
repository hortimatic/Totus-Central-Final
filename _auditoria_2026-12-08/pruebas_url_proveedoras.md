# Pruebas de importación desde URL de proveedoras (`totus-product-vision` v46)

- **Fecha:** 2026-12-08
- **Entorno:** `https://totuscentralfinal.totuscode.com` (build `d0f77b9c`, Edge `totus-product-vision` v46)
- **Estado:** Pruebas detenidas por indicación del usuario tras 9 fichas (la v46 tiene un fallo de sesión B2B ya corregido en la rama; se repetirán con la nueva versión). Todas las fichas probadas fueron descartadas sin guardar ni publicar en PrestaShop.
- **Nota técnica:** El sandbox del subagente de navegador omite el cuerpo de respuestas cross-origin (`ltwfmhilbvpzqdgjhvjb.supabase.co`), por lo que `product.b2b_logged_in` y `product.b2b_reason` figuran como no legibles desde el navegador; siguiendo la regla de seguridad, cuando no hubo confirmación de coste B2B (`proveedor B2B`) o el coste salió vacío, se anotó como `"coste sin login"`.

| # | Proveedora | URL | Error | `b2b_logged_in` / `b2b_reason` | Nº fotos | Nº variaciones | PVP y coste | Producto de referencia usado | Avisos ("Revisa antes de aplicar") |
|---|---|---|---|---|---:|---:|---|---|---|
| 1 | vaperalia.es | `https://vaperalia.es/bombo-bar-juice-nic-salts/lime-pineapple-lychee-10ml-bombo-bar-juice-15781.html` | Ninguno (`HTTP 200`) | No legible en sandbox | 1 | 2 | `10 mg`: PVP `5.70 €`, coste UI `3.00 €` (sin confirmar `b2b_logged_in`); `20 mg`: PVP `6.30 €`, coste UI `3.00 €` (sin confirmar `b2b_logged_in`) | `Lime Pineapple Lychee 10ml - Bombo Bar Juice` (`PVP 6.30 € · Coste 3.20 €`) | `Valores que tu familia de catálogo no usa y se han quitado: 5 mg, 15mg.` |
| 2 | 1001cachimbas.es | `https://www.1001cachimbas.es/1001-shishas/cazoleta-1001-world-champion-106-edicion-limitada` | Ninguno (`HTTP 200`) | No legible en sandbox | 5 | 2 | `Tipo: Phunnel`: PVP `39.95 €`, coste vacío (`coste sin login`); `Tipo: Tradi`: PVP `39.95 €`, coste vacío (`coste sin login`) | Ninguno | `El grupo "Tipo" no existe en los atributos de la tienda: créalo o elige uno existente antes de publicar.` / `El PVP sale del precio público del proveedor, no de tu catálogo: revísalo.` |
| 3 | 1001cachimbas.es | `https://www.1001cachimbas.es/bakkali-shisha/cazoleta-cornetto-40-tradi-fresa` | Ninguno (`HTTP 200`) | No legible en sandbox | 0 (3 omitidas) | 0 | PVP `19.95 €` (neto `16.49 €`), coste vacío (`coste sin login`) | `Cazoletas Cornetto 4.0 Tradi Fresa` (`PVP 19.95 €`) | `No hay coste neto: indícalo para controlar el margen.` |
| 4 | coldsmoke.es | `https://www.coldsmoke.es/producto/tapete-got-leon/` | Ninguno (`HTTP 200`) | No legible en sandbox | 1 | 0 | PVP `19.95 €` (neto `16.49 €`), coste vacío (`coste sin login`) | `Cazoletas Cornetto 4.0 Tradi Fresa` (`PVP 19.95 €`) | `No hay coste neto: indícalo para controlar el margen.` |
| 5 | fuzioncompany.com | `https://fuzioncompany.com/eu/scales/fuzion-pro-scale-300g-x-0-01g/` | Ninguno (`HTTP 200`, ~30 s) | No legible en sandbox | 0 (5 omitidas) | 0 | PVP `— €`, coste vacío (`coste sin login`) | Ninguno | `No hay PVP: indícalo o elige un producto de referencia de tu catálogo.` / `No hay coste neto: indícalo para controlar el margen.` |
| 6 | hemptrading.com | `https://new.hemptrading.com/Product/AGRPTB` | Ninguno (`HTTP 200`) | No legible en sandbox | 0 (1 omitida) | 0 | PVP `19.95 €` (neto `16.49 €`), coste vacío (`coste sin login`) | `Cazoletas Cornetto 4.0 Tradi Fresa` (`PVP 19.95 €`) | `No hay coste neto: indícalo para controlar el margen.` |
| 7 | hortitec.es | `https://hortitec.es/starter-kit-5` | Ninguno (`HTTP 200`) | No legible en sandbox | 1 | 0 | PVP `— €`, coste vacío (`coste sin login`) | Ninguno | `No hay PVP: indícalo o elige un producto de referencia de tu catálogo.` / `No hay coste neto: indícalo para controlar el margen.` / `El resumen es largo; PrestaShop recomienda menos de 800 caracteres.` |
| 8 | multi-i.es | `https://www.multi-i.es/es/bolsa-zip-mylar-girl-scout-cookies-pack-de-100` | Ninguno (`HTTP 200`) | No legible en sandbox | 2 | 0 | PVP `11.00 €` (neto `9.09 €`), coste vacío / `coste sin login` *(UI mostró `5.10 € (catálogo (referencia))`, no B2B)* | `E-Liquid Girl Scout Cookies 10ml` (`PVP 11.00 € · Coste 5.10 €`) | `Sin errores ni avisos.` |
| 9 | naturalsystems.es | `https://naturalsystems.es/p/EXTR0220` | Ninguno (`HTTP 200`) | No legible en sandbox | 3 | 0 | PVP `230.00 €` (neto `190.08 €`), coste vacío (`coste sin login`) | Ninguno | `El PVP sale del precio público del proveedor, no de tu catálogo: revísalo.` / `No hay coste neto: indícalo para controlar el margen.` |

---

## Repetición tras arreglo de sesión B2B (`064cf73b1`, `totus-product-vision` v47)

- **Fecha:** 2026-12-08
- **Entorno:** `https://totuscentralfinal.totuscode.com` (frontend `0d0c7fb69` / revisión `064cf73b1`, Edge `totus-product-vision` v47 con `verify_jwt: true`)
- **Acción final en cada prueba:** Pulsado **Descartar** (`Importación descartada; el formulario no ha cambiado`). `0` productos guardados o publicados en tiendas.

| dominio | URL | loggedIn | reason | coste | PVP | fotos | variaciones | avisos |
|---|---|---|---|---|---|---:|---:|---|
| vaperalia.es | `https://vaperalia.es/bombo-bar-juice-nic-salts/lime-pineapple-lychee-10ml-bombo-bar-juice-15781.html` | `false` | `no_login_form` | Vacío (`—`; en aviso sugiere `3 €` del catálogo) | Base `3.88 €` (neto `3.21 €`, catálogo); `10 mg`: `5.70 €`, `20 mg`: `6.30 €` | 1 | 2 | `Sin sesión B2B: no se encontró el formulario de acceso. El coste queda vacío.` / `Valores que tu familia de catálogo no usa y se han quitado: 5 mg, 15mg.` / `Coste vacío: no se encontró el formulario de acceso en vaperalia.es. Indícalo a mano (en tu catálogo esta familia cuesta 3 €).` |
| 1001cachimbas.es | `https://www.1001cachimbas.es/1001-shishas/cazoleta-1001-world-champion-106-edicion-limitada` | `false` | `auth_failed` | Vacío (`—`) | Base `39.95 €` (neto `33.02 €`, precio público); `Phunnel`: `39.95 €`, `Tradi`: `39.95 €` | 5 | 2 | `Sin sesión B2B: el usuario o la contraseña de APIs no entran. El coste queda vacío.` / `El grupo "Tipo" no existe en los atributos de la tienda: créalo o elige uno existente antes de publicar.` / `El PVP sale del precio público del proveedor, no de tu catálogo: revísalo.` / `Coste vacío: el usuario o la contraseña no entran en 1001cachimbas.es. Indícalo a mano.` |

---

## Repetición tras arreglo de login B2B (`d4dbbc612`, `totus-product-vision` v48)

- **Fecha:** 2026-12-08
- **Entorno:** `https://totuscentralfinal.totuscode.com` (frontend `3bd0029e` / commit `40f59e6e4`, Edge `totus-product-vision` v48 con `verify_jwt: true`, sin aplicar migración)
- **Acción final en cada prueba:** Pulsado **Descartar** (`0` productos guardados o publicados en tiendas).
- **Diagnósticos y HTML de login guardados:** `diagnostico_b2b_vaperalia.es.txt`, `login_html_vaperalia.es.txt`, `diagnostico_b2b_1001cachimbas.es.txt`, `login_html_1001cachimbas.es.txt`.

| dominio | URL | loggedIn | reason | coste | IVA | PVP | fotos | variaciones | diagnóstico / avisos |
|---|---|---|---|---|---|---|---:|---:|---|
| vaperalia.es | `https://vaperalia.es/bombo-bar-juice-nic-salts/lime-pineapple-lychee-10ml-bombo-bar-juice-15781.html` | `false` | `no_login_form` | Vacío (`—`; sugiere `3 €` del catálogo) | `IVA 21 %` | Base `3.88 €` (neto `3.21 €`, catálogo); `10 mg`: `5.70 €`, `20 mg`: `6.30 €` | 1 | 2 | `GET /iniciar-sesion` devolvió **HTTP 404** (la URL real de acceso en la web es `https://vaperalia.es/mi-cuenta`). Avisos: `Sin sesión B2B: no se encontró el formulario de acceso` / `Valores que tu familia de catálogo no usa y se han quitado: 5 mg, 15mg.` / `Coste vacío: no se encontró el formulario de acceso en vaperalia.es.` |
| 1001cachimbas.es | `https://www.1001cachimbas.es/1001-shishas/cazoleta-1001-world-champion-106-edicion-limitada` | `false` | `auth_failed` | Vacío (`—`; sugiere `22 €` del catálogo) | `IVA 21 %` | Base `36.95 €` (neto `30.54 €`, catálogo `Cazoleta Kong Trukish Lava Orange`); `Phunnel`: `36.95 €`, `Tradi`: `36.95 €` | 5 | 2 | `GET /inicio-sesion` 200 -> `POST /inicio-sesion` 200 con `email`, `passwd`, `back`, `SubmitLogin` (sin captcha). La web devolvió `«Error 1»`. Avisos: `Sin sesión B2B: el usuario o la contraseña de APIs no entran` / `El grupo "Tipo" no existe en los atributos de la tienda` / `Coste vacío: el usuario o la contraseña no entran en 1001cachimbas.es.` |

| vaperalia.es (Parte 1 · sin cookie manual) | `https://vaperalia.es/bombo-bar-juice-nic-salts/triple-cherry-ice-10ml-bar-juice-by-bombo-13384.html` | `false` | `captcha` | Vacío (`—`; sugiere `3 €` del catálogo; precio logueado visto en web: `3,20 € IVA no incl.`) | `IVA 21 %` | Revisión generada HTTP 200 | 2 | 2 | `Error al procesar el captcha.` — pendiente que Diego pegue manualmente la cookie `PrestaShop-*` en «Sesión B2B manual» (el entorno de pruebas no lee cookies de `vaperalia.es`). |
| vaperalia.es (PASO 1 · sesión manual) | `https://vaperalia.es/bombo-bar-juice-nic-salts/triple-cherry-ice-10ml-bar-juice-by-bombo-13384.html` | Bloqueado en sandbox | `COOKIE_ACCESS_UNSUPPORTED` | No probado | — | — | — | — | Sesión abierta verificada en `vaperalia.es` (`Cerrar sesión \| Diego Sequera Barea`) y diálogo `Importar IA / URL` → `Sesión B2B manual` abierto en Totus (`Hortimatic`), pero el subagente de navegador (`webview_browser`) bloquea por seguridad la lectura de `document.cookie`, `context.cookies()` y cabeceras `Cookie`/`Set-Cookie`. Pendiente que el usuario pegue la cookie manualmente en el navegador para completar la comprobación. |
