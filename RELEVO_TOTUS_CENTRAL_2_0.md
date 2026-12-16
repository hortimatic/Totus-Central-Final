# Relevo Técnico, Arquitectura y Protocolos — Totus Central 2.0

> **Documento maestro de continuidad para futuros chats y mantenimiento técnico.**  
> **Última actualización:** 30 de noviembre de 2026  
> **Aplicación en producción:** `https://totuscentralfinal.totuscode.com` (Totus Central 2.0)  
> **Entorno antiguo (respaldo temporal):** `https://totuscentral.totuscode.com`

---

## 1. Arquitectura General, Lenguajes y Orden de Construcción

Totus Central 2.0 está construido en **4 capas desacopladas** sin bundler en el navegador:

1. **Capa 1 — Frontend estático (HTML5 + CSS3 + JavaScript ES Modules nativo):**
   - Sin Webpack/Vite/React; cada módulo carga directamente con `import ... from './archivo.js?v=<sha>'`.
   - 22 rutas físicas (`inicio/`, `tpv/`, `productos/`, `ventas/`, `cajas/`, `gastos/`, `facturacion/`, `documentos/`, `fiscalidad/`, `informes/`, `cotejos/`, `prestashop/`, `clientes/`, `proveedores/`, `marcas/`, `precio/`, `tareas/`, `chat/`, `automatizaciones/`, `apis/`, `configuracion/`, `administracion/`) regeneradas por `codigo-fuente/tools/build-module-routes.mjs`.
   - Librerías en navegador: `xlsx-js-style 1.2.0` (Excel gestoría), `jszip 3.10.1` / `fflate 0.8.3` (ZIPs), `pdf-lib 1.17.1` (PDFs), `zxing-wasm 3.1.7` (escáner EAN).
2. **Capa 2 — Backend de datos y seguridad (Supabase · PostgreSQL 17 + PL/pgSQL):**
   - `public.*` (tablas operativas y RPCs `SECURITY DEFINER` con verificación de sesión `auth.uid()` y permisos `private.totus_can` / `private.totus_module_can`).
   - `private.*` (conexiones API, `totus_websites`, `totus_tpv_targets`, `totus_tpv_native_profiles`, `totus_tpv_native_commands`, diarios y respaldos).
   - `vault.secrets` / `vault.decrypted_secrets` (claves Webservice de PrestaShop y secretos privados).
3. **Capa 3 — Edge Functions (Deno / TypeScript + JS en Supabase):**
   - 11 funciones activas: `totus-tpv` (v17), `totus-connections` (v15), `totus-web-sync` (v23), `totus-onedrive` (v8), `totus-backup-run` (v6), `totus-recovery` (v6), `totus-prestashop-alerts` (v5), `totus-catalogue-events` (v5), `totus-ai` (v6), `totus-assistant` (v5), `team-admin` (v5).
   - CORS controlado por `src/application-cors.js` (`APPLICATION_ORIGINS`).
4. **Capa 4 — Conector nativo PrestaShop (`totuscentralconnector` en PHP 8.1/8.2):**
   - Instalado en `hortimatic.com` (PS 8.2.8) y `newoldsmok.com` (PS 8.2.9).
   - Expone recursos Webservice propios (`totus_tpv_profile`, `totus_tpv_carts`, `totus_tpv_quotes`, `totus_tpv_sales`, `totus_tpv_returns`, `totus_tpv_stock`, `totus_tpv_barcodes`, `totus_tpv_catalogue`, `totus_tpv_documents`, `totus_tpv_customers`).

---

## 2. Ubicaciones Exactas en GitHub, Supabase, OneDrive/SharePoint y Servidores

### 2.1 GitHub y Workspace local
- **Workspace local:** `c:\Users\horti\OneDrive\Apps\totusAntigravity`
  - `codigo-fuente/` — Código fuente completo (`src/`, `supabase/migrations/` con 177 migraciones, `connectors/prestashop/`, `tests/`, `docs/`).
  - `publicacion-final/` — Copia publicada en GitHub (`hortimatic/Totus-Central-Final`, rama `main` → GitHub Pages `totuscentralfinal.totuscode.com`).
  - `herramientas/publicar-final.mjs` — Script de empaquetado sobre `publicacion-final/` (actualiza `build-info.json`, hashes `?v=<sha>` y las 22 rutas).
- **Repositorio antiguo (no tocar):** `hortimatic/Totus-Central` (rama `totus-central`).

### 2.2 Proyectos Supabase
| Proyecto | Ref / ID | Uso |
| :--- | :--- | :--- |
| **Totus Central final (Activo)** | `ltwfmhilbvpzqdgjhvjb` | Base de datos, Auth, Vault, Storage, Edge Functions y pg_cron de Totus Central 2.0. |
| **Totus Central (Antiguo)** | `awmojepsasikxocoeqtu` | Entorno legacy (`totuscentral.totuscode.com`), conectado a `antiguo.*` como respaldo temporal. |

### 2.3 Conexión OneDrive y SharePoint (Microsoft Graph)
- **Cómo se conectan:** la Edge Function `totus-onedrive` se comunica con Microsoft Graph API usando las credenciales de aplicación registradas en `public.ops_onedrive_config` (`client_id: 87547a00-e66f-40e5-92d1-b5cce165fb83`) y los tokens almacenados en Supabase Vault (nunca en el repositorio).
- **OneDrive personal vs SharePoint:** esta instalación usa **OneDrive personal** (`drive_id: 5F6E3002ABE1051C`, `app_folder_id: 5F6E3002ABE1051C!s48ba235c94264f55a0e82e0c6a4145bd`), accesible desde conectores SharePoint/OneDrive de asistentes leyendo directamente el `drive_id` y `app_folder_id`.
- **Qué guarda OneDrive:** originales de documentos (facturas, albaranes), copias completas diarias programadas a las `00:35 Europe/Madrid` (10 juegos ordinarios + puntos protegidos en ZIP) y archivos para cotejo en Recepciones.

### 2.4 Servidores Hosting (cPanel) y Tiendas PrestaShop
| Tienda | URL | Servidor / cPanel | Carpeta en disco | Base MySQL (prefijo) | PHP |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hortimatic 8.2.8** | `https://hortimatic.com` | `eservidor148.factoriadigitalcloud.com:2083` (`ambcxxnu`, `153.92.42.148`) | `/home/ambcxxnu/public_html` | `ambcxxnu_preshorti821` (`psmo_`) | `8.1` |
| **Hortimatic 1.7** | `https://antiguo.hortimatic.com` | `eservidor148` (`ambcxxnu`) | `/home/ambcxxnu/antiguo.hortimatic.com` | `ambcxxnu_produccion` (`psog_`) | `7.3` |
| **NewOldSmok 8.2.9** | `https://newoldsmok.com` | Web en `eservidor148`; DNS/MX en `eservidor42` | `/home/ambcxxnu/newoldsmok.com/public_html` | `ambcxxnu_newoldsmok82` (`nos_source17_ps0d_`) | `8.1` |
| **NewOldSmok 1.7** | `https://antiguo.newoldsmok.com` | `eservidor42.factoriadigitalcloud.com:2083` (`krgfhqhq`, `153.92.42.42`) | `/home/krgfhqhq/public_html` | `krgfhqhq_newold` (`ps0d_`) | `7.4` |

- **Ajustes críticos en `.htaccess`:** tanto `hortimatic.com` como `newoldsmok.com` (al no tener PHP-FPM activo en cPanel 148) llevan en las dos primeras líneas `CGIPassAuth On` y `SetEnvIf Host "." HTTPS=on` para que PHP reciba la cabecera `Authorization` y detecte HTTPS.
- **DNS y correo de `newoldsmok.com`:** en Zone Editor del servidor 42, `A` apunta a `153.92.42.148` y `MX` apunta a `mail.newoldsmok.com` (`153.92.42.42`) para mantener el correo en el servidor 42.

---

## 3. APIs y Credenciales (Dónde están sin exponer secretos)

- **Claves Webservice PrestaShop:** guardadas cifradas en Supabase Vault (`ltwfmhilbvpzqdgjhvjb`):
  - Hortimatic: `vault.decrypted_secrets` → `totus_api_b6b1d9c8-1c64-4a78-8b9a-bcdd73835fb7`
  - NewOldSmok: `vault.decrypted_secrets` → `totus_api_c7b84b82-1d3b-4538-9e16-5d7492bb57dd`
- **Credenciales MySQL PrestaShop:** en `app/config/parameters.php` de cada carpeta en cPanel.
- **Tokens de despliegue Supabase:** se generan temporalmente en `https://supabase.com/dashboard/account/tokens` (con permiso `edge_functions_write`) y se revocan inmediatamente después de usarlos.

---

## 4. Sistemas de Trabajo, Publicación y Protocolos

### 4.1 Cómo publicar cambios de interfaz
1. Editar los archivos en `codigo-fuente/src/...` y copiarlos a `publicacion-final/src/...`.
2. Ejecutar `node herramientas/publicar-final.mjs`.
3. Hacer `git -C publicacion-final add -A`, `commit` y `push origin main`.
4. Verificar en `https://totuscentralfinal.totuscode.com/build-info.json` el nuevo `commit`.

### 4.2 Cómo desplegar la Edge Function `totus-tpv`
```powershell
$env:SUPABASE_ACCESS_TOKEN="<TOKEN_TEMPORAL>"
npx.cmd -y supabase@latest functions deploy totus-tpv --remote=ltwfmhilbvpzqdgjhvjb --use-api --yes
$env:SUPABASE_ACCESS_TOKEN=$null
```
La política de seguridad actual (`src/totustpv/server/deployment-qa-policy.js` y `totus_tpv_target_policy`) permite `https://hortimatic.com` y `https://newoldsmok.com`, y bloquea `https://antiguo.hortimatic.com` y `https://antiguo.newoldsmok.com`.

### 4.3 Cómo resetear caché, restaurar backups o recuperar Supabase
- **Vaciar caché de PrestaShop:** borrar `var/cache/prod` en `/public_html`, `/newoldsmok.hortimatic.com` o `/antiguo.*`.
- **Tablas de respaldo del corte (29–30/11/2026):**
  - Supabase Final (`ltwfmhilbvpzqdgjhvjb`): `private.zbak20261129_domain_rows`, `private.zbak20261129_domain_products`.
  - MySQL: `zbak20261129_psog_*` (`ambcxxnu_produccion`), `zbak20261129_*` (`ambcxxnu_preshorti821`), `zbak20261130_*` (`ambcxxnu_newoldsmok82` y `krgfhqhq_newold`), y `.htaccess.bak20261129*` / `.htaccess.bak20261130`.
- **Si una conexión en `/apis` cambia de revisión y bloquea el TPV:**
  ```sql
  update private.totus_tpv_targets t
  set connection_revision = c.revision, revision = t.revision + 1
  from private.totus_api_connections c
  where c.id = t.connection_id and t.connection_revision <> c.revision;
  ```
  Y comprobar siempre `SELECT private.totus_tpv_target_allowed(<connection_id>, null, null);` (debe devolver `true`).
- **Reset completo de Supabase / recuperación desde OneDrive:** en emergencias graves se utiliza `totus-recovery` junto con los paquetes ZIP diarios almacenados en la carpeta de aplicación de OneDrive y las 177 migraciones SQL de `codigo-fuente/supabase/migrations/`.
