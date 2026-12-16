# 06 · Pruebas existentes

## Resultado

- Bloqueado por entorno — 257
- Pasa — 307
- Falla — 40
- Omitida por alcance — 48

Node v26.13.1 en Windows. Selección de 652 entradas de la matriz de estabilidad, CI y pruebas JavaScript reconocibles de primer nivel. Ejecución individual con el intérprete local, seis procesos en paralelo y límite de 22 segundos por archivo. El proceso de cada prueba recibió un entorno mínimo y permisos de solo lectura, con red, escritura, procesos hijos y trabajadores bloqueados. Los tests podían usar simulaciones en memoria. Las pruebas que requerían navegador, red local, temporales o subprocesos quedan identificadas por el resultado; un bloqueo de entorno requiere una nueva ejecución aislada con los permisos pertinentes. Se excluyeron los corredores detectados de SQL/migraciones y laboratorio/empaquetado. También se dejaron fuera 109 .sql, 1 .py, 15 .php de primer nivel, además de fixtures y laboratorios anidados. No se instaló software ni se ejecutaron scripts de migración. Los archivos del PR #3 aparecieron durante la auditoría en el directorio fuente. Se contrastaron los 11 blobs normalizados con GitHub y se ejecutaron después dos pruebas disponibles de JavaScript. Véase la ampliación de esta sección.

## Controles adicionales

- El control oficial de empaquetado falló con código 1. Primera dependencia sin declarar al inicio: totus-assistant → totus-product-vision/index.ts → src/application-cors.js. Al repetir tras aparecer los archivos del PR #3, el primer fallo fue el nuevo import ./ai-contract.js en el mismo paquete. El barrido completo figura en el anexo 03.
- No se ejecutó el CLI del control de estabilidad: su código deposita resultados en qa-artifacts fuera de la carpeta autorizada y por defecto compara con origin/totus-central. Sí se incluyeron sus pruebas existentes en la selección.
- Ejemplos entre las 40 salidas fallidas: fixtures de tiendas que devuelven «Tienda PrestaShop no admitida», mensaje 429 nuevo frente a una prueba que exige «Cuota», carga de imports relativos desde un módulo data: en dos pruebas antiguas, Stock vacío en el humo simulado y comprobaciones de TPV. published-browser-qa.mjs falla antes de abrir el navegador por su artefacto de publicación ausente. Investigar cada causa antes de atribuirla al producto activo.
- El acceso de red denegado se comprobó antes de lanzar la selección. Los resultados «Pasa» solo reflejan las aserciones del archivo; los cuatro estados cuentan archivos o entradas seleccionadas, no casos internos de test.

## Circuitos prioritarios

- tests/catalogue-inactive-language-qa.mjs — Pasa · PASS catalogue poll: "&gt;" filter one second before the cursor, ASC paging, cursor advance, empty-list delete guard. · PASS catalogue inactive language: Hortimatic-style 500 on inactive English retried once with active languages (delta + shared); NewOl
- tests/productos-catalog-invalidation-qa.mjs — Pasa · ℹ tests 1 · ℹ pass 1
- tests/totus-assistant-sim-qa.mjs — Pasa · ℹ tests 13 · ℹ pass 13
- tests/ai-zone-bubble-qa.mjs — Pasa · ℹ tests 6 · ℹ pass 6
- tests/assistant-product-vision.mjs — Bloqueado por entorno · Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess',
- tests/assistant-operations.mjs — Pasa · ℹ tests 20 · ℹ pass 20
- tests/session-startup-browser-qa.mjs — Bloqueado por entorno · browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error'
- tests/totustpv-transport-qa.mjs — Pasa · ℹ tests 22 · ℹ pass 22
- tests/stock-workflow-qa.mjs — Pasa
- tests/module-navigation-qa.mjs — Falla · AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: → + actual - expected →   code: 'ERR_ASSERTION',

## Segunda pasada · PR #3 y pruebas adicionales

Se ejecutaron diez archivos adicionales bajo el mismo límite de permisos de Node. **Cuatro pasaron y seis se bloquearon** por red local o escritura de navegador. Total combinado con la selección inicial: **662 entradas, 311 pasaron, 40 fallaron, 263 quedaron bloqueadas y 48 se omitieron por alcance**.

| Archivo | Estado |
|---|---|
| tests/product-import-rules-qa.mjs | Pasa, 18 casos. |
| tests/product-import-review-browser-qa.mjs | Bloqueado al abrir el servidor local de prueba. |
| tests/home-native-browser.mjs | Bloqueado al lanzar el navegador. |
| tests/home-production-board-browser.mjs | Bloqueado al lanzar el navegador. |
| tests/totustpv-closed-drawer-navigation-browser.mjs | Bloqueado al abrir el servidor local. |
| tests/totustpv-measured-quantities.mjs | Pasa. |
| tests/totustpv-order-notices.mjs | Pasa. |
| tests/totustpv-settings-navigation-browser.mjs | Bloqueado al abrir el servidor local. |
| tests/totustpv-workstation-discovery-browser.mjs | Bloqueado al abrir el servidor local. |
| tests/ui-navigation.mjs | Pasa. |

`tests/product-import-edge-qa.ts` requiere Deno y permisos de red para su fixture. El control de prepush queda fuera por sus llamadas a otros ejecutables. Los demás módulos auxiliares de primer nivel se usan como fixtures y se excluyen del recuento individual.

## Resultado por archivo

| Ruta | Estado | Evidencia breve |
|---|---|---|
| tests/access-recovery-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/account-document-page-qa.mjs | Pasa | ACCOUNT DOCUMENT PAGE: bounded 21-row metadata, owner filter, stable ordering, literal search, errors and empty results PASS |
| tests/account-profile-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/account-profile-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/account-workspace-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/action-inventory-qa.mjs | Pasa |  |
| tests/admin-submenus-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/agent-access-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/agent-access-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/agent-conversation-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/agent-delivery-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/agent-workbooks-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/ai-file-response-qa.mjs | Falla |       const error = new ERR_UNSUPPORTED_RESOLVE_REQUEST(specifier, base); → TypeError [ERR_UNSUPPORTED_RESOLVE_REQUEST]: Failed to resolve module specifier "./totus-manual.js" from "[módulo temporal data: omitido] |
| tests/ai-zone-bubble-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/ambiguous-write-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/annual-package-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/annual-package-consistency-qa.mjs | Pasa |  |
| tests/annual-stress-qa.mjs | Pasa |  |
| tests/api-integrity-qa.mjs | Pasa |  |
| tests/api-manager-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/api-provider-qa.mjs | Falla | ✔ provider diagnostics cannot echo credentials or failed generations (0.7943ms) → ✔ 422 diagnostics expose only public validation paths, never error input or private text (0.5413ms) →   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Cuota/. Input: →   'Error: Google ha limitado temporalmente las peticiones de la clave de Gemini (429). Revisa la facturación de la clave en AI Studio.' |
| tests/api-service-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/api-settings-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/api-transport-qa.mjs | Pasa | ℹ tests 15 · ℹ pass 15 |
| tests/appearance-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/appearance-element-colors-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/appearance-panels-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/appearance-pending-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/appearance-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →   code: 'ERR_ASSERTION', →   expected: 15, |
| tests/appearance-style-share-qa.mjs | Pasa | Shared visual styles: data minimisation, compatible export/import, validation, sender/receiver isolation PASS |
| tests/appearance-tools-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/appearance-tools-qa.mjs | Pasa |  |
| tests/application-cors-qa.mjs | Pasa |  |
| tests/archive-documents-qa.mjs | Pasa |  |
| tests/assistant-attachments.mjs | Pasa | ℹ tests 13 · ℹ pass 13 |
| tests/assistant-chat.mjs | Pasa | ℹ tests 9 · ℹ pass 9 |
| tests/assistant-expense-view.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/assistant-operations.mjs | Pasa | ℹ tests 20 · ℹ pass 20 |
| tests/assistant-own-auth.mjs | Pasa | ℹ tests 11 · ℹ pass 11 |
| tests/assistant-product-vision.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/attachment-integrity-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/audit-lazy-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/audit-loading-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →   code: 'ERR_ASSERTION', →   expected: 1106, |
| tests/audit-register-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/audit-register-qa.mjs | Pasa |  |
| tests/backup-bootstrap-qa.mjs | Pasa |  |
| tests/backup-manual-sync-qa.mjs | Pasa |  |
| tests/backup-part-retirement-qa.mjs | Pasa |  |
| tests/backup-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/backup-rate-limit-qa.mjs | Pasa |  |
| tests/backup-retention-qa.mjs | Pasa |  |
| tests/backup-schedule-layout-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/backup-source-links-qa.mjs | Pasa |  |
| tests/backup-transport-qa.mjs | Pasa |  |
| tests/billing-submenus-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/bootstrap-preload-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/business-write-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/business-write-qa.mjs | Pasa |  |
| tests/cash-discrepancy-qa.mjs | Pasa |  |
| tests/catalog-offer-batch-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/catalog-offer-batch-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/catalog-price-batch-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/catalog-price-batch-qa.mjs | Falla |   Error: El lote contiene un origen o identificador inválido o repetido. →   Error: El lote contiene un origen o identificador inválido o repetido. |
| tests/catalog-quality-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/catalogue-inactive-language-qa.mjs | Pasa | PASS catalogue poll: "&gt;" filter one second before the cursor, ASC paging, cursor advance, empty-list delete guard. · PASS catalogue inactive language: Hortimatic-style 500 on inactive English retried once with active languages (delta + shared); NewOl |
| tests/catalogue-workspaces-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/catalogue-workspaces-resilience-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/central-attribute-session-qa.mjs | Pasa |  |
| tests/central-attributes-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/central-directories-workspace-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/central-pricing-workspace-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/central-product-adapter-qa.mjs | Pasa |  |
| tests/central-product-copy-plan-qa.mjs | Pasa |  |
| tests/central-product-copy-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/central-product-copy-ui-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/central-product-edit-qa.mjs | Pasa |  |
| tests/central-product-editor-session-qa.mjs | Pasa |  |
| tests/central-product-resources-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/central-product-sync-client-qa.mjs | Pasa |  |
| tests/central-product-sync-controls-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/central-product-sync-plan-qa.mjs | Pasa |  |
| tests/central-product-sync-queue-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/central-product-variant-prices-qa.mjs | Pasa |  |
| tests/central-products-workspace-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/central-sales-margin-qa.mjs | Pasa |  |
| tests/central-sales-workspace-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/central-specific-prices-qa.mjs | Pasa | PASS QA specific_prices: crear, editar (misma clave), borrar (id real, sin tocar carritos), cambio de clave sin duplicar, ambiguos ignorados, borrado seguro en servidor, impactos con default!=0, ecotax y ofertas por variante/precio fijo verificados. |
| tests/central-store-data-qa.mjs | Pasa |  |
| tests/central-store-product-view-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/chat-ai-target-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/chat-alerts-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/chat-alerts-qa.mjs | Pasa |  |
| tests/chat-auto-read-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/chat-buzz-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/chat-file-reader-qa.mjs | Pasa |  |
| tests/chat-files-edge-qa.mjs | Pasa |  |
| tests/chat-files-qa.mjs | Pasa |  |
| tests/chat-integral-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/chat-mobile-reading-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/chat-navigation-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/chat-personalization-qa.mjs | Pasa |  |
| tests/chat-recovery-qa.mjs | Pasa |  |
| tests/chat-reference-layout-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/chat-shell-fit-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/chat-space-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/chat-usability-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/chat-workspace-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/closed-closing-qa.mjs | Pasa |  |
| tests/closing-integral-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/closing-readings-qa.mjs | Pasa |  |
| tests/closing-workflow-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/closing-workflow-qa.mjs | Pasa |  |
| tests/cloud-backup-reader-qa.mjs | Pasa |  |
| tests/cloud-backup-retention-qa.mjs | Pasa |  |
| tests/cloudflare-chat-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/cloudflare-engine-qa.mjs | Pasa | 14 controls passed |
| tests/cloudflare-tools-qa.mjs | Falla |       const error = new ERR_UNSUPPORTED_RESOLVE_REQUEST(specifier, base); → TypeError [ERR_UNSUPPORTED_RESOLVE_REQUEST]: Failed to resolve module specifier "./totus-manual.js" from "[módulo temporal data: omitido] |
| tests/code-integrity.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/codex-chat.mjs | Pasa | ℹ tests 9 · ℹ pass 9 |
| tests/codex-own-auth.mjs | Pasa | ℹ tests 14 · ℹ pass 14 |
| tests/combined-customers-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/configuration-journeys-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/connection-maintenance-qa.mjs | Pasa |  |
| tests/contact-address-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/contact-directory-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/contact-directory-contract-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/contact-directory-core-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/contact-directory-create-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/contact-directory-delete-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/contact-directory-handler-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/contact-directory-sales-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/contact-directory-session-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/contact-directory-speed-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/contact-directory-transport-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/contact-directory-write-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/contact-directory-xml-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/contacts-settings-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/credential-renewal-qa.mjs | Pasa |  |
| tests/cross-view-integrity-qa.mjs | Pasa |  |
| tests/csv-cell-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/dashboard-report-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/dashboard-report-qa.mjs | Pasa |  |
| tests/deep-editing-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/deletion-flows-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/direct-backup-transfer-qa.mjs | Pasa |  |
| tests/directories-selected-website-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/directory-logo-rail-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/document-archive-qa.mjs | Pasa |  |
| tests/document-filter-size-qa.mjs | Pasa |  |
| tests/document-removal-protocol-qa.mjs | Pasa |  |
| tests/document-removal-worker-qa.mjs | Pasa |  |
| tests/document-retirement-qa.mjs | Pasa |  |
| tests/document-upload-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/draft-income-qa.mjs | Pasa |  |
| tests/drawer-sales-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/drawer-sales-qa.mjs | Pasa |  |
| tests/entry-assets-cache-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/excel-invariants.mjs | Pasa |  |
| tests/excel-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/expense-archive-qa.mjs | Pasa |  |
| tests/expense-colors-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/expense-colors-qa.mjs | Pasa |  |
| tests/expense-credit-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/expense-integral-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/expense-layout-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/expense-payment-color-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/expense-reconciliation-qa.mjs | Pasa |  |
| tests/expense-rounding-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/expense-totals-qa.mjs | Pasa |  |
| tests/field-help-interaction-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/field-sweep-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/filters-qa.mjs | Pasa |  |
| tests/fiscal-forecast-qa.mjs | Pasa |  |
| tests/fiscal-submenus-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/form-boundaries-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/form-drafts-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/form-numbers-qa.mjs | Pasa |  |
| tests/full-flow-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/functional-regression.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/gestor-print-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/gestor-source-qa.mjs | Pasa |  |
| tests/gestor-workbook-qa.mjs | Pasa |  |
| tests/github-connection-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/header-online-orders-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/header-tools-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/historical-acceptance-qa.mjs | Pasa |  |
| tests/historical-payment-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/home-commercial-calendar-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/home-commercial-calendar-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /200 pedidos leídos/. Input: →     code: 'ERR_ASSERTION', →     expected: /200 pedidos leídos/, |
| tests/home-navigation-draft-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/home-order-enrichment-qa.mjs | Falla | export function prestashopStore(key,registry=null){if(registry)return registry.get(key);const store=PRESTASHOP_STORES.find(s=&gt;s.key===key);if(!store)throw Error('Tienda PrestaShop no admitida.');return store;} → Error: Tienda PrestaShop no admitida. |
| tests/home-period-qa.mjs | Pasa | Home periods: Madrid midnight, saved relative/manual dates, week, leap year and year rollover PASS |
| tests/home-product-media-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/home-tpv-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/home-widget-height-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/home-widgets-actions-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/home-widgets-appearance-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/home-widgets-core-qa.mjs | Pasa | PASS Cuadrícula densa con 120 instancias mantiene geometría y velocidad razonable · PASS El editor rechaza añadir o duplicar por encima del límite de 120 instancias · PASS 22 tests |
| tests/home-widgets-integration-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/home-widgets-touch-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/income-breakdown-qa.mjs | Pasa |  |
| tests/information-layout-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/interface-consistency-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/interface-design-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/interface-design-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/interface-styles-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/interface-styles-qa.mjs | Falla |  if(!Object.hasOwn(APPEARANCE_PRESETS,id))throw Error('Estilo inicial no válido.'); → Error: Estilo inicial no válido. |
| tests/invoice-issuer-qa.mjs | Pasa |  |
| tests/invoice-logo-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/layout-audit.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/legacy-retention-qa.mjs | Pasa |  |
| tests/live-refresh-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/loaded-version-qa.mjs | Pasa |  |
| tests/local-static-server.mjs | Pasa |  |
| tests/local-store-read-page-ui-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/log-cleanup-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/log-cleanup-qa.mjs | Pasa |  |
| tests/mobile-navigation-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/mock-style-parity-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: Missing production stylesheet in simulation: src/styles.css?v=7029a095b010602e666eda933e95e65994dbcb63 →     code: 'ERR_ASSERTION', →     expected: true, |
| tests/modal-geometry-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/module-navigation-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/module-navigation-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: → + actual - expected →   code: 'ERR_ASSERTION', |
| tests/module-paths-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/monthly-workbook-qa.mjs | Pasa |  |
| tests/native-backup-zip-qa.mjs | Pasa |  |
| tests/navigation-layout-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/office-lazy-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/office-lazy-flows-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/office-lazy-qa.mjs | Pasa | Office lazy loading and retry QA passed |
| tests/office-lazy-resilience-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/onedrive-connection-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/onedrive-document-access-qa.mjs | Pasa |  |
| tests/onedrive-retired-documents-qa.mjs | Pasa |  |
| tests/operational-admin-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/operational-admin-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →   code: 'ERR_ASSERTION', →   expected: 16, |
| tests/order-returns-flow-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/parallel-environment-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/parallel-preview-cors-qa.mjs | Pasa | PASS final local preview: exact origin and backend only, production denied, alternate ports/hosts denied, preflight and 401 preserved. |
| tests/partial-balances-qa.mjs | Pasa |  |
| tests/partitioned-backup-qa.mjs | Pasa |  |
| tests/partitioned-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/partitioned-handler-qa.mjs | Pasa |  |
| tests/payment-information-qa.mjs | Pasa |  |
| tests/pdf-preview-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/permissions-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →     at file:///C:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/permissions-qa.mjs:4:8 →   code: 'ERR_ASSERTION', →   expected: 16, |
| tests/personal-interface-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/personal-interface-qa.mjs | Pasa |  |
| tests/personal-layout-sweep-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-alert-worker-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →     code: 'ERR_ASSERTION', →     expected: 200, →   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: |
| tests/prestashop-automation-qa.mjs | Pasa | ℹ tests 8 · ℹ pass 8 |
| tests/prestashop-automations-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-connector-bidirectional-qa.mjs | Pasa | PASS Bidirectional PrestaShop connector QA: outbox flush, incremental orders/customers, product_suppliers/specific_prices delta, derived snapshot normalization, supplier_price/remove_supplier_price and multi-step stock/parent updates verified. |
| tests/prestashop-flows-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/prestashop-invoice-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-list-page-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-list-page-qa.mjs | Pasa |  |
| tests/prestashop-margin-qa.mjs | Pasa |  |
| tests/prestashop-order-seller-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. |
| tests/prestashop-orders-table-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-payment-filter-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-payment-filter-qa.mjs | Pasa |  |
| tests/prestashop-permissions-qa.mjs | Falla | test at tests\prestashop-permissions-qa.mjs:43:1 →   Error: Tienda PrestaShop no admitida. →       at TestContext.&lt;anonymous&gt; (file:///C:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/prestashop-permissions-qa.mjs:46:23) |
| tests/prestashop-product-create-edge-qa.mjs | Pasa | ℹ tests 10 · ℹ pass 10 |
| tests/prestashop-readonly-qa.mjs | Pasa | ℹ tests 9 · ℹ pass 9 |
| tests/prestashop-service-qa.mjs | Pasa | ℹ tests 8 · ℹ pass 8 |
| tests/prestashop-tpv-contract-qa.mjs | Pasa | ℹ tests 7 · ℹ pass 7 |
| tests/prestashop-ui-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/prestashop-workspace-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. →   Error: Tienda PrestaShop no admitida. →   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /fuera del periodo/. Input: →   'Error: Tienda PrestaShop no admitida.' |
| tests/pricing-connected-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/pricing-directory-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/pricing-empty-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/pricing-integral-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/pricing-taxonomy-layout-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/pricing-variants-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/pricing-variants-qa.mjs | Pasa |  |
| tests/product-categories-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/product-categories-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/product-stock-summary-qa.mjs | Pasa |  |
| tests/product-store-layout-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/production-contract-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value: →   code: 'ERR_ASSERTION', →   expected: true, |
| tests/production-polish-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-attribute-editor-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-attributes-qa.mjs | Falla | ✖ duplicate names, missing languages, permissions and invalid colors are explicit before writing (0.754ms) →   Error: Tienda PrestaShop no admitida. → ✖ duplicate names, missing languages, permissions and invalid colors are explicit before writing (0.754ms) →   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Ya existe/. Input: |
| tests/productos-backoffice-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/productos-catalog-invalidation-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/productos-catalog-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/productos-connection-refresh-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-copy-circuit-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-copy-complete-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-copy-config-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. |
| tests/productos-copy-text-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/productos-copy-upload-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-core-qa.mjs | Pasa | ℹ tests 11 · ℹ pass 11 |
| tests/productos-create-qa.mjs | Pasa | ℹ tests 21 · ℹ pass 21 |
| tests/productos-create-ui-qa.mjs | Pasa | ℹ tests 12 · ℹ pass 12 |
| tests/productos-direct-save-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-dirty-state-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/productos-existing-actions-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-existing-workspace-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/productos-gallery-fit-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-gallery-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. |
| tests/productos-html-readback-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. |
| tests/productos-image-copy-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-image-copy-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. |
| tests/productos-masters-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-masters-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. →   Error: Tienda PrestaShop no admitida. |
| tests/productos-movements-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-movements-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /ajeno/. Input: →   'Error: Tienda PrestaShop no admitida.' →     code: 'ERR_ASSERTION', →     actual: Error: Tienda PrestaShop no admitida. |
| tests/productos-native-identifiers-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/productos-photo-preview-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-publication-ui-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/productos-relations-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-relations-qa.mjs | Falla |   Error: Tienda PrestaShop no admitida. |
| tests/productos-remove-product-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/productos-request-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/productos-shared-selection-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-stages-qa.mjs | Pasa | ℹ tests 23 · ℹ pass 23 |
| tests/productos-stitch-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-table-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-table-editor-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/productos-table-layout-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-tax-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/productos-ui-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/productos-usability-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/productos-write-qa.mjs | Pasa | ℹ tests 18 · ℹ pass 18 |
| tests/profile-directory-qa.mjs | Pasa |  |
| tests/projection-selected-100-args-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/published-browser-qa.mjs | Falla | Error: ENOENT: no such file or directory, open 'C:\Users\horti\OneDrive\Apps\totusAntigravity\codigo-fuente\artifacts\published-graph-location.json' →   code: 'ENOENT', |
| tests/published-module-graph-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/qa.mjs | Bloqueado por entorno | - Error de sintaxis en src/app.js: Access to this API has been restricted. Use --allow-child-process to manage permissions. → - Error de sintaxis en src/api.js: Access to this API has been restricted. Use --allow-child-process to manage permissions. → - Error de sintaxis en src/state.js: Access to this API has been restricted. Use --allow-child-process to manage permissions. → - Error de sintaxis en src/config.js: Access to this API has been restricted. Use --allow-child-process to manage permissions. |
| tests/quarter-fixture-qa.mjs | Pasa |  |
| tests/quick-price-validation-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/quick-price-validation-qa.mjs | Pasa |  |
| tests/read-pool-qa.mjs | Pasa |  |
| tests/receipt-layout-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/record-identifiers-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/recovery-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/recovery-capacity-qa.mjs | Pasa |  |
| tests/recovery-core-qa.mjs | Pasa |  |
| tests/recovery-handler-qa.mjs | Pasa |  |
| tests/rectifying-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/rectifying-refunds-qa.mjs | Pasa |  |
| tests/recurring-expenses-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/recurring-expenses-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/reference-options-qa.mjs | Pasa |  |
| tests/release-notice-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/report-period-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/responsive-controls-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/roles-and-help-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →   code: 'ERR_ASSERTION', →   expected: 16, |
| tests/route-smoke.mjs | Falla | AssertionError [ERR_ASSERTION]: stock list is empty →   code: 'ERR_ASSERTION', →   expected: true, |
| tests/sales-workspace-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/second-review-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/service-deployment-guard-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/session-startup-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/shared-controls-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/shared-selects-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/shared-table-controls-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/shell-geometry-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/source-closing-qa.mjs | Pasa |  |
| tests/source-reconciliation-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/source-workbook-qa.mjs | Pasa |  |
| tests/stability-gate-qa.mjs | Pasa | ℹ tests 8 · ℹ pass 8 |
| tests/stability-runner-server-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/stale-form-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/startup-scoped-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/startup-timing-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/startup-timing-qa.mjs | Pasa |  |
| tests/stitch-design-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/stock-async-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/stock-backup-qa.mjs | Pasa |  |
| tests/stock-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/stock-cloud-import-qa.mjs | Pasa |  |
| tests/stock-core-qa.mjs | Pasa |  |
| tests/stock-pdf-table-qa.mjs | Pasa |  |
| tests/stock-rules-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/stock-rules-qa.mjs | Pasa | ℹ tests 19 · ℹ pass 19 |
| tests/stock-workflow-qa.mjs | Pasa |  |
| tests/stock-workspace-qa.mjs | Pasa | ℹ tests 10 · ℹ pass 10 |
| tests/storage-lazy-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/storage-live-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/storage-organization-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/storage-planning-qa.mjs | Pasa |  |
| tests/store-drawers-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/store-reconciliation-qa.mjs | Pasa | Store reconciliation: cash conservation, source matching, inclusion and tamper rejection passed. |
| tests/subtab-walk-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/supplier-credit-qa.mjs | Pasa |  |
| tests/table-sort-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/table-view-profiles-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/table-view-profiles-qa.mjs | Pasa | Orders personal named profiles survive a new browser cache and remain isolated by account PASS |
| tests/tasks-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/tasks-core-qa.mjs | Pasa |  |
| tests/tasks-recovery-qa.mjs | Pasa |  |
| tests/tax-expense-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/tax-expense-qa.mjs | Pasa |  |
| tests/team-admin-qa.mjs | Pasa |  |
| tests/team-chat-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/team-chat-qa.mjs | Pasa |  |
| tests/template-copy-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/template-copy-qa.mjs | Pasa |  |
| tests/template-editor-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/template-render-qa.mjs | Pasa |  |
| tests/totus-assistant-sim-qa.mjs | Pasa | ℹ tests 13 · ℹ pass 13 |
| tests/totustpv-access-batch-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-access-batch-controller-qa.mjs | Pasa | ℹ tests 8 · ℹ pass 8 |
| tests/totustpv-action-approval-edge-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-appearance-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-barcode-capture-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-barcode-edge-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-barcode-label-print-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-barcode-labels-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-barcode-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-barcode-options-qa.mjs | Pasa | PASS barcode settings, internal RCN check digits, canonical aliases, bounds, reviewed plan projection |
| tests/totustpv-barcode-panel-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-barcode-panel-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-barcode-receipt-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-barcode-service-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-basket-preview-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-billing-app-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-billing-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-billing-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-billing-edge-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-billing-service-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-budget-adapter-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-budget-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-budget-contract-qa.mjs | Pasa | ℹ tests 7 · ℹ pass 7 |
| tests/totustpv-budget-document-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-budget-presentation-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-budget-presentation-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-budget-settings-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-budget-settings-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-cart-qa.mjs | Pasa | ℹ tests 8 · ℹ pass 8 |
| tests/totustpv-cash-counting-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-cash-counting-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-cash-setup-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-cash-setup-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-cash-visibility-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-cash-visibility-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-catalogue-background-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-catalogue-media-complete-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-catalogue-preferences-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-catalogue-reuse-qa.mjs | Falla | AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →   code: 'ERR_ASSERTION', →   expected: 3, |
| tests/totustpv-catalogue-table-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-catalogue-tax-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-catalogue-tax-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-category-contract-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-category-service-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-central-adapter-qa.mjs | Pasa | ℹ tests 17 · ℹ pass 17 |
| tests/totustpv-central-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-central-cash-app-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-central-cash-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-central-cash-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-central-catalogue-device-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-central-checkout-qa.mjs | Pasa | ℹ tests 9 · ℹ pass 9 |
| tests/totustpv-central-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/totustpv-central-settings-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-checkout-qa.mjs | Pasa | ℹ tests 13 · ℹ pass 13 |
| tests/totustpv-checkout-rules-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-checkout-rules-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-cheque-contract-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-cheque-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-commercial-quote-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-commercial-setup-qa.mjs | Pasa | PASS configuración comercial: ámbito, guardado y relectura, céntimos exactos y límites. |
| tests/totustpv-configuration-reader-qa.mjs | Pasa | ℹ tests 11 · ℹ pass 11 |
| tests/totustpv-credit-collections-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-credit-commercial-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-customer-display-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-customer-display-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-customer-settings-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-customer-settings-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-deployment-registry-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-disabled-stock-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-disabled-stock-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-edge-qa.mjs | Pasa | ℹ tests 15 · ℹ pass 15 |
| tests/totustpv-general-setup-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-general-setup-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-gift-discounts-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-gift-discounts-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-gift-discounts-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-http-client-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-inventory-adjustment-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-inventory-panel-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-inventory-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-journal-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-line-name-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-line-name-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-line-options-qa.mjs | Falla | ✔ editing the note category preserves the price and name permissions in hidden fields (0.2684ms) →   AssertionError [ERR_ASSERTION]: Missing expected exception. →     code: 'ERR_ASSERTION', →     expected: /TPV_LINE_ADJUSTMENT_INVALID/, |
| tests/totustpv-line-price-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-line-price-edge-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: [{"name":"Error","message":"TPV_QUOTE_STOCK_MAPPING_REQUIRED"}] →   + actual - expected →     code: 'ERR_ASSERTION', →     expected: 'TPV_LINE_ADJUSTMENT_INVALID', |
| tests/totustpv-local-categories-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: Product totals distinguish parents from variant entries →     code: 'ERR_ASSERTION', →     expected: 1, |
| tests/totustpv-local-category-navigation-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-local-commerce-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-local-history-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-local-price-proof-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-local-receipts-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Ticket emitido y conservado en Central/. Input: →     code: 'ERR_ASSERTION', →     expected: /Ticket emitido y conservado en Central/, →   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /factura nativa está disponible/. Input: |
| tests/totustpv-local-stock-policy-qa.mjs | Pasa |  |
| tests/totustpv-loyalty-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-loyalty-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-menu-links-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-menu-links-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-model-qa.mjs | Pasa | PASS TotusTPV: original integrated contracts, cash/mixed/credit arithmetic, drawer isolation, no blind resubmission, strict readback and return limits. No HTTP, database writes or POSTPV installation used. |
| tests/totustpv-native-adapter-qa.mjs | Pasa | ℹ tests 8 · ℹ pass 8 |
| tests/totustpv-native-capability-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-native-concurrency-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/totustpv-native-http-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-native-lab-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-native-line-rounding-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-native-subtotal-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-native-total-rounding-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/totustpv-offline-basket-commercial-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-offline-basket-prices-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-offline-catalogue-adapter-qa.mjs | Pasa | ℹ tests 7 · ℹ pass 7 |
| tests/totustpv-offline-catalogue-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-offline-edge-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-offline-journal-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-offline-new-basket-adapter-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: Missing expected exception. →     code: 'ERR_ASSERTION', →     expected: /caducado/, |
| tests/totustpv-offline-panel-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-offline-prepared-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-offline-price-comparison-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-offline-rounding-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-offline-sync-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-offline-workstation-cache-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-online-orders-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-checkout-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-checkout-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-operator-handoff-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-login-proof-qa.mjs | Pasa | ℹ tests 10 · ℹ pass 10 |
| tests/totustpv-operator-login-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-operator-login-races-qa.mjs | Pasa | ℹ tests 7 · ℹ pass 7 |
| tests/totustpv-operator-login-sdk-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-payments-qa.mjs | Pasa | ℹ tests 9 · ℹ pass 9 |
| tests/totustpv-operator-picker-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-picker-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-operator-settings-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-settings-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-operator-switch-adapter-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-operator-switch-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-operator-switch-edge-qa.mjs | Pasa | ℹ tests 12 · ℹ pass 12 |
| tests/totustpv-operator-switch-save-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-original-refund-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-owned-configuration-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-package-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-parking-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-parking-expiry-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-parking-options-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-password-client-qa.mjs | Pasa | ℹ tests 7 · ℹ pass 7 |
| tests/totustpv-password-proof-qa.mjs | Pasa | ℹ tests 17 · ℹ pass 17 |
| tests/totustpv-payment-options-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-payment-readback-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-payment-reference-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-payment-settings-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-payment-settings-edge-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-php-boundary-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-practice-qa.mjs | Pasa | ℹ tests 9 · ℹ pass 9 |
| tests/totustpv-price-display-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-printed-documents-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-product-information-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-product-information-qa.mjs | Pasa | Product information: costs, missing data, zero prices and losses passed. |
| tests/totustpv-product-intake-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-product-intake-contract-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-product-intake-edge-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-product-intake-service-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-promotions-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-promotions-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-qa-policy-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-quantity-picker-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-quantity-picker-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-quote-contract-qa.mjs | Falla | ✔ insufficient stock requires explicit workstation policy and sealed native counter permission, including negative-stock bounds (3.7149ms) → ✔ inactive-product permission requires a native quote sealed for this preparation (1.5382ms) →   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →   + actual - expected |
| tests/totustpv-receipt-barcode-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-receipt-customer-extra-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-receipt-delivery-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-receipt-delivery-qa.mjs | Pasa | ℹ tests 7 · ℹ pass 7 |
| tests/totustpv-receipt-discount-display-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-receipt-discount-display-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-receipt-discount-display-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-receipt-group-rates-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-receipt-line-discounts-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /data-item-discounts/. Input: →     code: 'ERR_ASSERTION', →     expected: /data-item-discounts/, |
| tests/totustpv-receipt-series-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-receipt-series-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Ticket V-41/. Input: →     code: 'ERR_ASSERTION', →     expected: /Ticket V-41/, |
| tests/totustpv-receipt-unit-measure-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-receipt-variants-qa.mjs | Falla |   AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Variante: Color: Rojo/. Input: →     code: 'ERR_ASSERTION', →     expected: /Variante: Color: Rojo/, |
| tests/totustpv-receipt-vouchers-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-received-labels-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-reference-policy-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-reference-preferences-qa.mjs | Falla | ✖ configuration exposes actual values, safe text and connected save without enabling permission controls (1.8119ms) → ✖ configuration exposes actual values, safe text and connected save without enabling permission controls (1.8119ms) →   AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: →     code: 'ERR_ASSERTION', |
| tests/totustpv-refund-intent-qa.mjs | Pasa | ℹ tests 6 · ℹ pass 6 |
| tests/totustpv-refund-payments-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-registered-scope-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-rounding-setting-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-sale-note-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-search-preferences-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-sensitive-actions-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-sensitive-actions-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-sensitive-offline-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-sensitive-setup-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-setup-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-setup-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-signature-capture-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-signature-capture-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-signature-edge-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-signature-options-qa.mjs | Pasa | ℹ tests 1 · ℹ pass 1 |
| tests/totustpv-signature-panel-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-signature-pdf-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-signature-service-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-stock-intake-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-stock-policy-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-store-receipt-series-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-target-registration-edge-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-target-registry-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-tender-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-tender-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-tender-summary-qa.mjs | Pasa | ℹ tests 2 · ℹ pass 2 |
| tests/totustpv-ticket-branding-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-ticket-branding-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-ticket-setup-db-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/totustpv-ticket-setup-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/totustpv-transport-qa.mjs | Pasa | ℹ tests 22 · ℹ pass 22 |
| tests/totustpv-variant-selector-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-web-order-receipt-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/totustpv-web-order-tickets-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-web-order-tickets-native-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-child-process to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'ChildProcess', |
| tests/totustpv-workspace-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-workstation-access-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/totustpv-workstation-access-edge-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/totustpv-workstation-discovery-qa.mjs | Pasa |  |
| tests/totustpv-workstation-rights-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-net to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'Net', |
| tests/treasury-source-qa.mjs | Pasa |  |
| tests/user-permissions-browser-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →     at file:///C:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/user-permissions-browser-qa.mjs:3:45 { →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/user-purge-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/user-purge-qa.mjs | Pasa | ℹ tests 5 · ℹ pass 5 |
| tests/user-retirement-qa.mjs | Pasa | ℹ tests 3 · ℹ pass 3 |
| tests/user-screenshot-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/verified-extraction-qa.mjs | Pasa | ℹ tests 4 · ℹ pass 4 |
| tests/visual-geometry-qa.mjs | Bloqueado por entorno | Error: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   code: 'ERR_ACCESS_DENIED', →   permission: 'FileSystemWrite', |
| tests/website-cleanup-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-directory-projection-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-directory-ui-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/website-disconnect-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-import-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-import-transport-qa.mjs | Pasa |  |
| tests/website-import-ui-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/website-localization-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-native-catalogue-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-native-catalogue-ui-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/website-product-adoption-ui-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/website-product-projection-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-source-content-revisions-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/website-source-identity-qa.mjs | Omitida por alcance | SQL/migraciones, empaquetado o laboratorio nativo |
| tests/workbook-preview-qa.mjs | Pasa |  |
| tests/write-lock-browser-qa.mjs | Bloqueado por entorno | browserType.launch: Access to this API has been restricted. Use --allow-fs-write to manage permissions. →   name: 'Error' |
| tests/write-safety-qa.mjs | Pasa |  |
| tests/write-version-qa.mjs | Pasa |  |
