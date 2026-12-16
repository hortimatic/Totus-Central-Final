# 02 · Mapa técnico de Totus Central Final

## De la pantalla a los datos

`index.html` → `src/app.js` → sesión Supabase Auth y permisos → `src/config.js` / `src/module-navigation.js` / `src/pages/main.js` → módulos → REST/RPC o Edge Functions → PostgreSQL, PrestaShop, Gemini y OneDrive según el módulo. `sw.js` y los parámetros `v=` de los archivos intervienen en la actualización en el navegador. La copia de publicación contiene entradas HTML por módulo.

| Área | Qué conecta con qué |
|---|---|
| Inicio | Widgets, ventas, cajas y alertas de pedidos → resúmenes comerciales y catálogo. |
| Productos y precio | `productos-ui.js`, `product-create-modal.js`, adaptadores y lotes → datos centrales, `totus-connections`, `totus-web-sync` y `totus-product-vision`. Onboarding/importación y las escrituras verificadas son contratos distintos. |
| Ventas y campana | `prestashop-ui.js`, `header-online-orders.js` → lectura oficial por tienda, pedidos, fechas y medios de pago. La campana también sirve al TPV. |
| Stock y Recepciones/cotejos | `stock-workspace.js`, `stock-*` → `totus-stock`, OneDrive para originales y tablas de recepciones, equivalencias y revisiones. |
| TotusTPV | `src/totustpv/workspace.js` → `http-client.js` y adaptadores nativo/local → `totus-tpv`, RPC y diarios de venta/caja. Los recorridos nativo, propio, práctica y offline tienen restricciones diferentes. |
| Clientes, Proveedores y Marcas | Controles de directorio y registro de webs → `totus-connections`, entidades centrales y proyección por tienda. |
| Cajas, Gastos, Facturación y Fiscalidad | Pantallas centrales → RPC contables y tablas `ops_*`. Hay puentes desde diarios TPV hacia Cajas y Facturación con permisos propios. |
| Documentos e Informes | Tablas de documentos y plantillas, exportaciones y cálculos; `totus-onedrive` / `totus-recovery` para originales y recuperación. |
| Chat, Zona IA y Tareas | `chat-api.js` / chat de equipo → RPC de canales, mensajes y archivos; trabajos de agente hacia `totus-ai` o puente convencional según integración. `ai-bubble.js` → acciones directas de `totus-ai`; Tareas dispone de diario propio. |
| Administración, Configuración, APIs y Automatizaciones | `team-admin`, permisos, `api-manager.js`, registro de webs, `totus-connections`, proveedores IA, backups y cola de avisos. |

## Edge Functions activas verificadas

El ajuste JWT es el del gateway. Las funciones con «interno» pueden exigir sesión, ticket o secreto dentro del código. El método de comprobación fue lectura de metadatos y paquetes de gestión.

| Servicio | Versión | JWT gateway | Consumidores o destino |
|---|---:|---|---|
| `team-admin` | 7 | Sí | Administración de equipo, permisos y altas/bajas de acceso. ← src/api.js y totus-assistant. |
| `totus-ai` | 53 | Control interno | Zona IA, burbuja, voz, memoria y trabajos internos de chat. ← src/app.js y RPC totus_ai_request. → proveedores, herramientas de totus-assistant, vision y OneDrive. |
| `totus-assistant` | 22 | Control interno | Puente convencional autenticado y coordinación de agentes. → catálogo de operaciones, adjuntos, visión web y team-admin. Las rutinas privadas `totus_agent_submit` y `totus_codex_submit` referencian este servicio, que tiene contratos propios de identidad y chat. |
| `totus-backup-run` | 11 | Control interno | Copias completas/particionadas y reanudación. ← Administración y dos crons. → ops_backup_* y almacenamiento. |
| `totus-catalogue-events` | 22 | Control interno | Recepción de avisos, lectura incremental, conciliación y proyección. ← cron privado y eventos. → PrestaShop, cola y resolución mediante RPC. |
| `totus-catalogue-events-pilot` | 7 | Control interno | Paquete piloto activo. Solapa eventos y trabajo incremental; no aparece como destino de los siete crons. |
| `totus-central-product-removal-pilot` | 5 | Control interno | Paquete piloto activo. Solapa eliminación y partes de sincronización con totus-connections; no aparece como destino de los siete crons. |
| `totus-connections` | 65 | Control interno | Registro y gestión de conexiones, API oficial PrestaShop, etapas de escritura y sincronización saliente. ← UI y cron saliente. → transport.js, registro de webs, diarios, delta-reader. |
| `totus-onedrive` | 13 | Control interno | OAuth, espejo, adjuntos, documentos y lectura/transferencia de copias. ← UI, trabajos de IA, automatismos de espejo y `totus_stock_import_request` (destino HTTPS de esta RPC confirmado). |
| `totus-prestashop-alerts` | 7 | Control interno | Motor de alertas de pedidos. → conexiones y diarios de automatización. El despachador SQL `private.totus_prestashop_dispatch` referencia este servicio. Sin cron dedicado visible en la lista actual. |
| `totus-product-vision` | 45 | Sí | Importación desde proveedor, fotos originales, acceso B2B y Gemini de Productos. ← modal de Productos y herramientas de IA. |
| `totus-product-vision-web` | 10 | Control interno | Interfaz web/MCP de visión con herramientas, widget y operaciones. Reempaqueta implementaciones de vision y assistant. |
| `totus-recovery` | 8 | Control interno | Vista, preparación y ejecución de recuperación. ← Administración. → copias, OneDrive y diario de recuperación. |
| `totus-stock` | 15 | Sí | Recepción de solicitudes de stock. ← Stock/Recepciones y RPC de importación. → diarios y datos de catálogo. |
| `totus-tpv` | 31 | Sí | Mostrador, cobro, movimientos, devoluciones, permisos de caja, documentos y flujos nativos. ← cliente HTTP de TPV. → RPC/diarios privados y adaptadores. |
| `totus-web-sync` | 28 | Control interno | Importación/catálogo nativo y proyecciones por web. ← UI de importación y catálogo. Comparte utilidades con la lectura incremental. |

### Solapamientos y dependencias a conservar

- **IA interna y puente convencional.** `totus-ai` importa `assistant-operations.ts` y `assistant-attachments.ts` de `totus-assistant`. La burbuja llama directamente a v53, mientras el chat con trabajo interno usa RPC y una identidad de agente. El puente convencional cubre herramientas, identidad, fotos, adjuntos y etapas de alta. Mantener adaptadores hasta verificar consumidores.
- **Visión web y visión de productos.** `totus-product-vision-web` importa visión y operaciones. Su paquete activo incluye una revisión distinta de `totus-product-vision/index.ts`, por lo que comparten nombre y responsabilidad técnica con comportamiento potencialmente distinto.
- **Gemini.** Productos tiene credencial propia y modelo `gemini-3.5-flash-lite` en la v45. La IA conversacional usa conexión activa, selector, modelos alternativos y puede recurrir a la clave de Productos. Voz y extracción tienen modelos específicos. El camino de conexión del chat, la clave de Productos y el acceso B2B del proveedor son configuraciones distintas.
- **Catálogo.** Convivencia de avisos, polling incremental por `date_upd`, reconciliación de bajas, importación inicial y sincronización saliente. Son recorridos complementarios; el piloto de eventos sí solapa al activo. `totus-connections/transport.js` depende de un normalizador de `totus-ai/cloudflare.js`, que queda empaquetado con versiones distintas según servicio.
- **TPV y oficinas.** TPV nativo/local y las vistas de Cajas/Facturación consultan parte del mismo negocio. Las vistas de oficina deben conservar el diario original, sus permisos y el alcance de tienda/caja. Las alertas del encabezado y el motor de avisos merecen cotejo antes de retirar una vía.
- **Crons de copias.** Dos tareas llaman a `totus-backup-run` con responsabilidades de programación y reanudación. Revisar reserva, progreso e idempotencia antes de unirlas.

## Programación real en PostgreSQL

El cron usa GMT. Horas fijas equivalentes en Madrid el 8 de diciembre entre paréntesis. Los siete están activos y el último registro consultado figuraba como correcto. Para los trabajos HTTP eso acredita la ejecución de la sentencia programada, no la finalización de la tarea remota.

| ID | Trabajo | Horario | Ruta |
|---:|---|---|---|
| 1 | totus-final-catalogue-pending | Cada minuto | `private.totus_catalogue_event_tick` → `totus-catalogue-events` |
| 2 | totus-staging-storage-snapshots | 02:23 GMT (03:23 Madrid) | `totus_sample_storage_daily` |
| 3 | totus-cron-history-retention | 03:41 GMT (04:41 Madrid) | `totus_prune_cron_history` |
| 4 | totus-onedrive-mirror-every-two-minutes | Cada dos minutos | `public.totus_onedrive_mirror_tick` → despacho HTTP de OneDrive y backup según su configuración |
| 5 | totus-staging-automatic-backups | Cada minuto | POST `totus-backup-run` |
| 6 | totus-partitioned-backup-resume | Cada minuto | POST `totus-backup-run` |
| 7 | totus-central-outgoing-sync | Cada minuto | `private.totus_central_outgoing_sync_tick` → `totus-connections` |

Los nombres con `staging` figuran en el proyecto Final. Se leyó el destino y el historial mediante metadatos sin copiar cuerpos de peticiones ni secretos.

## Tablas y contratos verificados

68 relaciones públicas, todas tablas con RLS habilitado. El recorrido de IA señalado en el anexo usa funciones privilegiadas y requiere comprobaciones de permisos propias. Se contaron 356 firmas de funciones ordinarias en el esquema público.

### Inventario de tablas públicas

- `brands`
- `consultation_history`
- `consultations`
- `families`
- `ops_ai_bubble_threads`
- `ops_ai_memory`
- `ops_ai_usage_daily`
- `ops_audit_log`
- `ops_backup_config`
- `ops_backup_runs`
- `ops_backup_work`
- `ops_business_settings`
- `ops_cash_drawers`
- `ops_chat_agent_requests`
- `ops_chat_channels`
- `ops_chat_events`
- `ops_chat_files`
- `ops_chat_members`
- `ops_chat_messages`
- `ops_chat_reactions`
- `ops_customers`
- `ops_daily_closing_drawers`
- `ops_daily_closings`
- `ops_document_templates`
- `ops_documents`
- `ops_expense_categories`
- `ops_expense_lines`
- `ops_expenses`
- `ops_fiscal_adjustments`
- `ops_income_adjustments`
- `ops_invoice_series`
- `ops_onedrive_backup_files`
- `ops_onedrive_backups`
- `ops_onedrive_cleanup`
- `ops_onedrive_config`
- `ops_onedrive_documents`
- `ops_onedrive_oauth_states`
- `ops_recovery_jobs`
- `ops_recurring_expenses`
- `ops_reta_brackets`
- `ops_role_permissions`
- `ops_roles`
- `ops_sales_invoice_lines`
- `ops_sales_invoices`
- `ops_stock_equivalences`
- `ops_stock_receipts`
- `ops_stock_revisions`
- `ops_stock_sources`
- `ops_storage_usage_samples`
- `ops_stores`
- `ops_suppliers`
- `ops_task_events`
- `ops_task_occurrences`
- `ops_tasks`
- `ops_tax_payments`
- `ops_user_permissions`
- `price_history`
- `product_competitor_prices`
- `product_provider_prices`
- `product_variants`
- `products`
- `profiles`
- `providers`
- `team_email_log`
- `team_members`
- `team_user_audit_log`
- `totus_catalogue_revisions`
- `totus_supplier_b2b_accounts`

### Inventario de relaciones privadas y almacenamiento

**Esquema `private` (142).** Diarios y configuración interna. Los prefijos `totus_tpv_` sostienen Mostrador y sus subcircuitos; `totus_catalogue_`, `totus_web_`, `totus_central_` y `totus_prestashop_` sostienen vínculos, lectura, colas, importación, copias, ediciones y confirmaciones; `totus_ai_` y `totus_api_` preservan trabajos y configuración.

- `_backup_catalogue_pending_20261208`
- `totus_ai_config`
- `totus_ai_jobs`
- `totus_api_calls`
- `totus_api_connections`
- `totus_api_provisions`
- `totus_business_requests`
- `totus_catalogue_bindings`
- `totus_catalogue_delta_reads`
- `totus_catalogue_event_receipts`
- `totus_catalogue_obsolete_source_archive`
- `totus_catalogue_pending`
- `totus_category_edits`
- `totus_category_reads`
- `totus_category_snapshots`
- `totus_central_attribute_requests`
- `totus_central_attributes`
- `totus_central_directory_sync_queue`
- `totus_central_product_copy_requests`
- `totus_central_product_sync_queue`
- `totus_directory_operations`
- `totus_document_removals`
- `totus_go_live_state`
- `totus_home_style_templates`
- `totus_local_workspace_requests`
- `totus_prestashop_automations`
- `totus_prestashop_connector_settings`
- `totus_prestashop_deliveries`
- `totus_prestashop_existing_product_steps`
- `totus_prestashop_existing_products`
- `totus_prestashop_jobs`
- `totus_prestashop_product_create_requests`
- `totus_prestashop_product_edits`
- `totus_prestashop_product_steps`
- `totus_product_light_details`
- `totus_recovery_identity`
- `totus_recovery_schema_versions`
- `totus_store_product_links`
- `totus_tpv_access_batches`
- `totus_tpv_access_changes`
- `totus_tpv_action_approvals`
- `totus_tpv_assignments`
- `totus_tpv_barcode_blocks`
- `totus_tpv_barcode_jobs`
- `totus_tpv_barcode_lines`
- `totus_tpv_barcode_resolutions`
- `totus_tpv_barcode_settings`
- `totus_tpv_barcode_targets`
- `totus_tpv_budget_settings`
- `totus_tpv_budget_settings_audit`
- `totus_tpv_budgets`
- `totus_tpv_cash_movements`
- `totus_tpv_cash_setup_audit`
- `totus_tpv_cash_setup_inherited`
- `totus_tpv_cash_visibility`
- `totus_tpv_catalogue_intakes`
- `totus_tpv_checkout_rules`
- `totus_tpv_checkout_rules_audit`
- `totus_tpv_customer_settings`
- `totus_tpv_customer_settings_audit`
- `totus_tpv_draft_requests`
- `totus_tpv_drafts`
- `totus_tpv_general_templates`
- `totus_tpv_local_audit`
- `totus_tpv_local_cash_moves`
- `totus_tpv_local_catalogue`
- `totus_tpv_local_catalogue_requests`
- `totus_tpv_local_documents`
- `totus_tpv_local_draft_requests`
- `totus_tpv_local_drafts`
- `totus_tpv_local_loyalty_awards`
- `totus_tpv_local_loyalty_reversals`
- `totus_tpv_local_operator_handoffs`
- `totus_tpv_local_payments`
- `totus_tpv_local_policy`
- `totus_tpv_local_price_confirmations`
- `totus_tpv_local_price_proofs`
- `totus_tpv_local_promotions`
- `totus_tpv_local_quotes`
- `totus_tpv_local_refunds`
- `totus_tpv_local_sales`
- `totus_tpv_local_sessions`
- `totus_tpv_local_tax_basis`
- `totus_tpv_local_tax_requests`
- `totus_tpv_losses`
- `totus_tpv_loyalty_awards`
- `totus_tpv_loyalty_reversals`
- `totus_tpv_loyalty_settings`
- `totus_tpv_loyalty_settings_audit`
- `totus_tpv_native_commands`
- `totus_tpv_native_profiles`
- `totus_tpv_offline_inbox`
- `totus_tpv_operations`
- `totus_tpv_operator_acknowledgements`
- `totus_tpv_operator_settings`
- `totus_tpv_operator_switch_settings`
- `totus_tpv_order_notice_audit`
- `totus_tpv_order_notice_checkpoints`
- `totus_tpv_order_notice_policies`
- `totus_tpv_order_print_attempts`
- `totus_tpv_owned_configuration`
- `totus_tpv_owned_configuration_audit`
- `totus_tpv_payment_events`
- `totus_tpv_payment_settings`
- `totus_tpv_payment_settings_history`
- `totus_tpv_product_intakes`
- `totus_tpv_promotion_settings`
- `totus_tpv_promotion_settings_audit`
- `totus_tpv_promotions`
- `totus_tpv_receipt_numbers`
- `totus_tpv_receipt_series`
- `totus_tpv_receipt_series_audit`
- `totus_tpv_refund_payments`
- `totus_tpv_refunds`
- `totus_tpv_return_policies`
- `totus_tpv_sensitive_settings`
- `totus_tpv_sensitive_templates`
- `totus_tpv_sensitive_templates_audit`
- `totus_tpv_sessions`
- `totus_tpv_signature_policies`
- `totus_tpv_signatures`
- `totus_tpv_special_initialization`
- `totus_tpv_stock_receipts`
- `totus_tpv_store_receipt_series`
- `totus_tpv_store_receipt_series_audit`
- `totus_tpv_store_ticket_branding`
- `totus_tpv_store_ticket_branding_audit`
- `totus_tpv_targets`
- `totus_tpv_ticket_branding`
- `totus_tpv_ticket_branding_audit`
- `totus_tpv_workspace_preferences`
- `totus_web_directory_projection`
- `totus_web_import_jobs`
- `totus_web_native_catalogue_items`
- `totus_web_native_catalogue_jobs`
- `totus_web_native_source_snapshots`
- `totus_web_product_projection`
- `totus_web_source_counters`
- `totus_web_source_records`
- `totus_websites`
- `zbak20261129_domain_products`
- `zbak20261129_domain_rows`

**Esquema `storage` (10).** `bucket_lifecycle_states`, `buckets`, `buckets_analytics`, `buckets_vectors`, `lifecycle_abandoned_artifacts`, `migrations`, `objects`, `s3_multipart_uploads`, `s3_multipart_uploads_parts`, `vector_indexes`. Supabase Auth sostiene la identidad de sesión. El inventario omite datos de las tablas, valores de secretos y contenido de usuarios.

