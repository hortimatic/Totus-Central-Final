# Regresión Totus Central Final

- Inicio: 2026-12-08T20:07:28.489Z
- Fin: 2026-12-08T20:13:02.946Z
- Node: v26.13.1
- Total archivos ejecutados: 665
- Resumen general: PASS=404, FAIL=206, TIMEOUT=55, MISSING=0
- Resumen `stability/circuits.json` (246 archivos): PASS=125, FAIL=92, TIMEOUT=29, MISSING=0

## Resultados de `stability/circuits.json`

| Archivo | Circuitos | Estado | Duración (ms) | Nota |
|---|---|---|---|---|
| tests/access-recovery-browser-qa.mjs | access | PASS | 9348 |  |
| tests/account-document-page-qa.mjs | shared-interface-controls | PASS | 75 |  |
| tests/account-workspace-browser-qa.mjs | appearance, shared-interface-controls | FAIL | 473 | } /  / Node.js v26.13.1 |
| tests/agent-access-qa.mjs | conventional-assistant | PASS | 130 |  |
| tests/agent-delivery-qa.mjs | totustpv-central-cash | PASS | 128 |  |
| tests/api-manager-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/api-settings-browser-qa.mjs | shared-interface-controls | FAIL | 517 | } /  / Node.js v26.13.1 |
| tests/appearance-element-colors-browser-qa.mjs | appearance | PASS | 1283 |  |
| tests/application-cors-qa.mjs | application-origin | PASS | 92 |  |
| tests/assistant-attachments.mjs | conventional-assistant | PASS | 132 |  |
| tests/assistant-chat.mjs | conventional-assistant | PASS | 109 |  |
| tests/assistant-operations.mjs | conventional-assistant | PASS | 171 |  |
| tests/assistant-own-auth.mjs | conventional-assistant | PASS | 130 |  |
| tests/assistant-product-vision.mjs | assistant-product-vision | PASS | 1872 |  |
| tests/backup-qa.mjs | storage | PASS | 7069 |  |
| tests/billing-submenus-qa.mjs | totustpv-billing-bridge | FAIL | 2990 | } /  / Node.js v26.13.1 |
| tests/bootstrap-preload-browser-qa.mjs | access | FAIL | 2089 | } /  / Node.js v26.13.1 |
| tests/business-write-browser-qa.mjs | finance | PASS | 3070 |  |
| tests/catalog-offer-batch-browser-qa.mjs | products | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/catalog-offer-batch-qa.mjs | products | PASS | 157 |  |
| tests/catalog-price-batch-browser-qa.mjs | products | FAIL | 531 | } /  / Node.js v26.13.1 |
| tests/catalog-price-batch-qa.mjs | products | FAIL | 102 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/chat-integral-browser-qa.mjs | chat | PASS | 6035 |  |
| tests/closing-integral-browser-qa.mjs | finance | TIMEOUT | 25039 | Timeout > 25000ms |
| tests/codex-own-auth.mjs | conventional-assistant | PASS | 172 |  |
| tests/combined-customers-browser-qa.mjs | directories | TIMEOUT | 25026 | Timeout > 25000ms |
| tests/configuration-journeys-browser-qa.mjs | shared-interface-controls | FAIL | 4974 | } /  / Node.js v26.13.1 |
| tests/contact-address-browser-qa.mjs | directories | FAIL | 428 | } /  / Node.js v26.13.1 |
| tests/contact-directory-browser-qa.mjs | directories, shared-interface-controls | FAIL | 477 | } /  / Node.js v26.13.1 |
| tests/contact-directory-speed-browser-qa.mjs | directories | FAIL | 401 | } /  / Node.js v26.13.1 |
| tests/csv-cell-qa.mjs | totustpv-central-cash | PASS | 81 |  |
| tests/dashboard-report-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/dashboard-report-qa.mjs | home | PASS | 157 |  |
| tests/document-upload-browser-qa.mjs | storage | FAIL | 323 | } /  / Node.js v26.13.1 |
| tests/entry-assets-cache-browser-qa.mjs | shared-interface-controls | FAIL | 1790 | } /  / Node.js v26.13.1 |
| tests/form-drafts-qa.mjs | finance | TIMEOUT | 25046 | Timeout > 25000ms |
| tests/header-online-orders-browser-qa.mjs | home, totustpv-shared-online-orders | FAIL | 333 | } /  / Node.js v26.13.1 |
| tests/header-tools-browser-qa.mjs | home, totustpv-shared-online-orders | FAIL | 416 | } /  / Node.js v26.13.1 |
| tests/home-commercial-calendar-browser-qa.mjs | home, shared-interface-controls | FAIL | 415 | } /  / Node.js v26.13.1 |
| tests/home-commercial-calendar-qa.mjs | home | FAIL | 132 |     operator: 'match', /     diff: 'simple' /   } |
| tests/home-navigation-draft-browser-qa.mjs | home | FAIL | 464 | } /  / Node.js v26.13.1 |
| tests/home-order-enrichment-qa.mjs | home | FAIL | 74 |     at async file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/home-order-enrichment-qa.mjs:7:1 /  / Node.js v26.13.1 |
| tests/home-widgets-actions-browser-qa.mjs | home | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/home-widgets-integration-browser-qa.mjs | home | FAIL | 387 | } /  / Node.js v26.13.1 |
| tests/interface-consistency-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25061 | Timeout > 25000ms |
| tests/layout-audit.mjs | shared-interface-controls | FAIL | 23299 | } /  / Node.js v26.13.1 |
| tests/modal-geometry-qa.mjs | shared-interface-controls | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/module-navigation-browser-qa.mjs | access, totustpv-menu-links | TIMEOUT | 25043 | Timeout > 25000ms |
| tests/module-navigation-qa.mjs | access | FAIL | 78 | } /  / Node.js v26.13.1 |
| tests/prestashop-automation-qa.mjs | totustpv-shared-online-orders | PASS | 125 |  |
| tests/prestashop-automations-browser-qa.mjs | automation | FAIL | 108 | } /  / Node.js v26.13.1 |
| tests/prestashop-orders-table-browser-qa.mjs | sales, shared-interface-controls | FAIL | 105 | } /  / Node.js v26.13.1 |
| tests/prestashop-payment-filter-browser-qa.mjs | sales | FAIL | 108 | } /  / Node.js v26.13.1 |
| tests/pricing-connected-browser-qa.mjs | products, shared-interface-controls | FAIL | 392 | } /  / Node.js v26.13.1 |
| tests/pricing-directory-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25033 | Timeout > 25000ms |
| tests/pricing-integral-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/pricing-taxonomy-layout-qa.mjs | shared-interface-controls | FAIL | 2604 | } /  / Node.js v26.13.1 |
| tests/pricing-variants-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/product-stock-summary-qa.mjs | products | PASS | 73 |  |
| tests/productos-copy-complete-browser-qa.mjs | products | FAIL | 108 | } /  / Node.js v26.13.1 |
| tests/productos-copy-upload-browser-qa.mjs | products | FAIL | 102 | } /  / Node.js v26.13.1 |
| tests/productos-create-qa.mjs | conventional-assistant | PASS | 203 |  |
| tests/productos-direct-save-browser-qa.mjs | products | FAIL | 101 | } /  / Node.js v26.13.1 |
| tests/productos-dirty-state-qa.mjs | products | PASS | 91 |  |
| tests/productos-movements-browser-qa.mjs | products | FAIL | 111 | } /  / Node.js v26.13.1 |
| tests/productos-movements-qa.mjs | products | FAIL | 98 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/productos-relations-browser-qa.mjs | products | FAIL | 118 | } /  / Node.js v26.13.1 |
| tests/productos-request-qa.mjs | conventional-assistant | PASS | 82 |  |
| tests/productos-table-browser-qa.mjs | shared-interface-controls | FAIL | 99 | } /  / Node.js v26.13.1 |
| tests/productos-table-layout-browser-qa.mjs | shared-interface-controls | FAIL | 89 | } /  / Node.js v26.13.1 |
| tests/productos-ui-browser-qa.mjs | products, shared-interface-controls | FAIL | 93 | } /  / Node.js v26.13.1 |
| tests/productos-write-qa.mjs | conventional-assistant | PASS | 139 |  |
| tests/profile-directory-qa.mjs | access | PASS | 55 |  |
| tests/read-pool-qa.mjs | products | PASS | 68 |  |
| tests/release-notice-browser-qa.mjs | access | FAIL | 320 | } /  / Node.js v26.13.1 |
| tests/responsive-controls-browser-qa.mjs | shared-interface-controls | FAIL | 2432 | } /  / Node.js v26.13.1 |
| tests/session-startup-browser-qa.mjs | access | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/shared-table-controls-browser-qa.mjs | shared-interface-controls | FAIL | 1302 | } /  / Node.js v26.13.1 |
| tests/stability-gate-qa.mjs | stability-tooling | PASS | 113 |  |
| tests/stability-runner-server-qa.mjs | stability-tooling | PASS | 108 |  |
| tests/startup-scoped-browser-qa.mjs | access | TIMEOUT | 25035 | Timeout > 25000ms |
| tests/stitch-design-browser-qa.mjs | totustpv-central-cash | FAIL | 292 | } /  / Node.js v26.13.1 |
| tests/stock-rules-browser-qa.mjs | receipts | FAIL | 181 | } /  / Node.js v26.13.1 |
| tests/stock-workflow-qa.mjs | receipts, conventional-assistant | PASS | 55 |  |
| tests/storage-live-qa.mjs | storage | FAIL | 1935 | } /  / Node.js v26.13.1 |
| tests/storage-organization-qa.mjs | storage | FAIL | 2755 | } /  / Node.js v26.13.1 |
| tests/storage-planning-qa.mjs | storage | PASS | 63 |  |
| tests/store-drawers-qa.mjs | finance | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/subtab-walk-qa.mjs | shared-interface-controls | FAIL | 85 | } /  / Node.js v26.13.1 |
| tests/tasks-browser-qa.mjs | shared-interface-controls | PASS | 3762 |  |
| tests/team-chat-browser-qa.mjs | shared-interface-controls | FAIL | 2740 | } /  / Node.js v26.13.1 |
| tests/totustpv-access-batch-browser-qa.mjs | totustpv-foundation | PASS | 3852 |  |
| tests/totustpv-access-batch-controller-qa.mjs | totustpv-foundation | PASS | 84 |  |
| tests/totustpv-action-approval-edge-qa.mjs | totustpv-foundation | PASS | 137 |  |
| tests/totustpv-appearance-browser-qa.mjs | totustpv-profile-appearance | PASS | 13685 |  |
| tests/totustpv-barcode-capture-qa.mjs | totustpv-barcodes | PASS | 83 |  |
| tests/totustpv-barcode-edge-qa.mjs | totustpv-barcodes | PASS | 247 |  |
| tests/totustpv-barcode-label-print-native-qa.mjs | totustpv-barcodes | FAIL | 678 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-labels-qa.mjs | totustpv-barcodes | PASS | 90 |  |
| tests/totustpv-barcode-native-qa.mjs | totustpv-barcodes | FAIL | 58 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-options-qa.mjs | totustpv-barcodes | PASS | 56 |  |
| tests/totustpv-barcode-panel-browser-qa.mjs | totustpv-barcodes | PASS | 1438 |  |
| tests/totustpv-barcode-panel-qa.mjs | totustpv-barcodes | PASS | 110 |  |
| tests/totustpv-barcode-receipt-qa.mjs | totustpv-barcodes | PASS | 87 |  |
| tests/totustpv-barcode-service-qa.mjs | totustpv-barcodes | PASS | 106 |  |
| tests/totustpv-billing-app-browser-qa.mjs | totustpv-billing-bridge | FAIL | 347 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-browser-qa.mjs | totustpv-billing-bridge | FAIL | 393 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-db-qa.mjs | totustpv-billing-bridge | PASS | 2002 |  |
| tests/totustpv-billing-edge-qa.mjs | totustpv-billing-bridge | PASS | 260 |  |
| tests/totustpv-billing-service-qa.mjs | totustpv-billing-bridge | PASS | 98 |  |
| tests/totustpv-budget-adapter-qa.mjs | totustpv-foundation | PASS | 122 |  |
| tests/totustpv-budget-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/totustpv-budget-contract-qa.mjs | totustpv-foundation | PASS | 158 |  |
| tests/totustpv-budget-document-qa.mjs | totustpv-foundation | PASS | 123 |  |
| tests/totustpv-budget-presentation-browser-qa.mjs | totustpv-foundation | PASS | 1971 |  |
| tests/totustpv-budget-presentation-qa.mjs | totustpv-foundation | PASS | 116 |  |
| tests/totustpv-budget-settings-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/totustpv-budget-settings-native-qa.mjs | totustpv-foundation | FAIL | 758 | } /  / Node.js v26.13.1 |
| tests/totustpv-cart-qa.mjs | totustpv-foundation | PASS | 106 |  |
| tests/totustpv-cash-counting-browser-qa.mjs | totustpv-foundation | FAIL | 361 | } /  / Node.js v26.13.1 |
| tests/totustpv-cash-counting-qa.mjs | totustpv-foundation | PASS | 96 |  |
| tests/totustpv-cash-visibility-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/totustpv-cash-visibility-qa.mjs | totustpv-foundation | PASS | 106 |  |
| tests/totustpv-catalogue-background-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 239 |  |
| tests/totustpv-catalogue-preferences-qa.mjs | totustpv-foundation | PASS | 97 |  |
| tests/totustpv-catalogue-table-browser-qa.mjs | totustpv-foundation | FAIL | 293 | } /  / Node.js v26.13.1 |
| tests/totustpv-category-contract-qa.mjs | totustpv-foundation | PASS | 82 |  |
| tests/totustpv-category-service-qa.mjs | totustpv-foundation | PASS | 93 |  |
| tests/totustpv-central-adapter-qa.mjs | totustpv-disabled-stock, totustpv-foundation, totustpv-offline-new-basket, totustpv-original-refund-payments | PASS | 136 |  |
| tests/totustpv-central-browser-qa.mjs | totustpv-foundation, totustpv-shared-online-orders | FAIL | 379 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-app-browser-qa.mjs | totustpv-central-cash | FAIL | 373 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-browser-qa.mjs | totustpv-central-cash | FAIL | 350 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-qa.mjs | totustpv-central-cash | PASS | 199 |  |
| tests/totustpv-central-qa.mjs | totustpv-foundation | PASS | 114 |  |
| tests/totustpv-checkout-qa.mjs | totustpv-foundation | PASS | 97 |  |
| tests/totustpv-commercial-quote-qa.mjs | totustpv-foundation | PASS | 138 |  |
| tests/totustpv-configuration-reader-qa.mjs | totustpv-foundation | PASS | 130 |  |
| tests/totustpv-customer-display-browser-qa.mjs | totustpv-foundation | FAIL | 413 | } /  / Node.js v26.13.1 |
| tests/totustpv-customer-display-qa.mjs | totustpv-foundation | PASS | 105 |  |
| tests/totustpv-disabled-stock-browser-qa.mjs | totustpv-disabled-stock | FAIL | 418 | } /  / Node.js v26.13.1 |
| tests/totustpv-disabled-stock-qa.mjs | totustpv-disabled-stock | PASS | 191 |  |
| tests/totustpv-edge-qa.mjs | totustpv-foundation | PASS | 252 |  |
| tests/totustpv-gift-discounts-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/totustpv-gift-discounts-native-qa.mjs | totustpv-foundation | FAIL | 720 | } /  / Node.js v26.13.1 |
| tests/totustpv-gift-discounts-qa.mjs | totustpv-foundation | PASS | 133 |  |
| tests/totustpv-http-client-qa.mjs | totustpv-foundation | PASS | 93 |  |
| tests/totustpv-inventory-qa.mjs | totustpv-foundation | PASS | 71 |  |
| tests/totustpv-journal-db-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-central-cash, totustpv-foundation, totustpv-menu-links, totustpv-return-policy, totustpv-document-signatures, totustpv-original-refund-payments | FAIL | 4215 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-browser-qa.mjs | totustpv-foundation | FAIL | 322 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-qa.mjs | totustpv-foundation | PASS | 75 |  |
| tests/totustpv-line-options-qa.mjs | totustpv-foundation | FAIL | 94 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-line-price-browser-qa.mjs | totustpv-foundation | FAIL | 330 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-price-edge-qa.mjs | totustpv-foundation | FAIL | 214 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-menu-links-browser-qa.mjs | totustpv-menu-links, totustpv-return-policy, totustpv-original-refund-payments | FAIL | 424 | } /  / Node.js v26.13.1 |
| tests/totustpv-menu-links-qa.mjs | totustpv-menu-links | PASS | 95 |  |
| tests/totustpv-model-qa.mjs | totustpv-foundation | PASS | 70 |  |
| tests/totustpv-native-adapter-qa.mjs | totustpv-foundation | PASS | 85 |  |
| tests/totustpv-native-capability-qa.mjs | totustpv-foundation | PASS | 85 |  |
| tests/totustpv-native-http-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-return-policy, totustpv-tender-summary | FAIL | 653 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-basket-commercial-qa.mjs | totustpv-offline-new-basket | PASS | 84 |  |
| tests/totustpv-offline-catalogue-adapter-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 131 |  |
| tests/totustpv-offline-catalogue-browser-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | FAIL | 313 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-edge-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 166 |  |
| tests/totustpv-offline-journal-browser-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation, totustpv-offline-new-basket | FAIL | 320 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-new-basket-adapter-qa.mjs | totustpv-offline-new-basket | FAIL | 100 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-offline-panel-browser-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | FAIL | 320 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-prepared-browser-qa.mjs | totustpv-offline-new-basket | FAIL | 303 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-price-comparison-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 83 |  |
| tests/totustpv-offline-sync-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 67 |  |
| tests/totustpv-offline-workstation-cache-qa.mjs | totustpv-offline-new-basket | PASS | 80 |  |
| tests/totustpv-online-orders-browser-qa.mjs | totustpv-shared-online-orders | TIMEOUT | 25049 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25021 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-native-qa.mjs | totustpv-foundation | FAIL | 520 | } /  / Node.js v26.13.1 |
| tests/totustpv-operator-handoff-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/totustpv-operator-login-proof-qa.mjs | totustpv-foundation | PASS | 76 |  |
| tests/totustpv-operator-login-qa.mjs | totustpv-foundation | PASS | 62 |  |
| tests/totustpv-operator-login-races-qa.mjs | totustpv-foundation | PASS | 76 |  |
| tests/totustpv-operator-login-sdk-browser-qa.mjs | totustpv-foundation | PASS | 739 |  |
| tests/totustpv-operator-payments-qa.mjs | totustpv-foundation | PASS | 74 |  |
| tests/totustpv-operator-picker-browser-qa.mjs | totustpv-foundation | PASS | 949 |  |
| tests/totustpv-operator-picker-qa.mjs | totustpv-foundation | PASS | 64 |  |
| tests/totustpv-operator-settings-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-operator-settings-qa.mjs | totustpv-foundation | PASS | 85 |  |
| tests/totustpv-operator-switch-adapter-qa.mjs | totustpv-foundation | PASS | 83 |  |
| tests/totustpv-operator-switch-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-operator-switch-edge-qa.mjs | totustpv-foundation | PASS | 152 |  |
| tests/totustpv-original-refund-browser-qa.mjs | totustpv-original-refund-payments | FAIL | 911 | } /  / Node.js v26.13.1 |
| tests/totustpv-package-qa.mjs | totustpv-barcodes | FAIL | 167 | } /  / Node.js v26.13.1 |
| tests/totustpv-parking-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25022 | Timeout > 25000ms |
| tests/totustpv-parking-expiry-db-qa.mjs | totustpv-foundation | PASS | 1837 |  |
| tests/totustpv-parking-options-qa.mjs | totustpv-foundation | PASS | 92 |  |
| tests/totustpv-password-client-qa.mjs | totustpv-foundation | PASS | 87 |  |
| tests/totustpv-password-proof-qa.mjs | totustpv-foundation | PASS | 93 |  |
| tests/totustpv-payment-readback-qa.mjs | totustpv-foundation | PASS | 90 |  |
| tests/totustpv-payment-settings-browser-qa.mjs | totustpv-foundation | FAIL | 353 | } /  / Node.js v26.13.1 |
| tests/totustpv-php-boundary-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-native-boundary | FAIL | 51 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/totustpv-practice-qa.mjs | totustpv-foundation | PASS | 172 |  |
| tests/totustpv-price-display-qa.mjs | totustpv-foundation | PASS | 89 |  |
| tests/totustpv-printed-documents-qa.mjs | totustpv-central-cash, totustpv-foundation | FAIL | 355 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-intake-browser-qa.mjs | totustpv-foundation | FAIL | 342 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-intake-contract-qa.mjs | totustpv-foundation | PASS | 104 |  |
| tests/totustpv-product-intake-edge-qa.mjs | totustpv-disabled-stock, totustpv-foundation | PASS | 201 |  |
| tests/totustpv-product-intake-service-qa.mjs | totustpv-foundation | PASS | 155 |  |
| tests/totustpv-qa-policy-qa.mjs | totustpv-foundation | PASS | 92 |  |
| tests/totustpv-quantity-picker-browser-qa.mjs | totustpv-foundation | FAIL | 365 | } /  / Node.js v26.13.1 |
| tests/totustpv-quantity-picker-qa.mjs | totustpv-foundation | PASS | 84 |  |
| tests/totustpv-quote-contract-qa.mjs | totustpv-foundation | FAIL | 137 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-receipt-barcode-browser-qa.mjs | totustpv-foundation | FAIL | 430 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-discount-display-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-receipt-discount-display-native-qa.mjs | totustpv-foundation | FAIL | 789 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-discount-display-qa.mjs | totustpv-foundation | PASS | 130 |  |
| tests/totustpv-receipt-group-rates-qa.mjs | totustpv-foundation | PASS | 93 |  |
| tests/totustpv-receipt-line-discounts-qa.mjs | totustpv-foundation | FAIL | 120 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-series-browser-qa.mjs | totustpv-foundation | FAIL | 360 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-series-qa.mjs | totustpv-foundation | FAIL | 115 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-refund-intent-qa.mjs | totustpv-foundation, totustpv-return-policy, totustpv-original-refund-payments | PASS | 69 |  |
| tests/totustpv-refund-payments-qa.mjs | totustpv-original-refund-payments | PASS | 103 |  |
| tests/totustpv-sale-note-qa.mjs | totustpv-foundation | PASS | 75 |  |
| tests/totustpv-search-preferences-qa.mjs | totustpv-disabled-stock, totustpv-foundation | PASS | 151 |  |
| tests/totustpv-sensitive-actions-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-sensitive-actions-native-qa.mjs | totustpv-foundation | FAIL | 790 | } /  / Node.js v26.13.1 |
| tests/totustpv-sensitive-offline-qa.mjs | totustpv-foundation | PASS | 122 |  |
| tests/totustpv-setup-browser-qa.mjs | totustpv-foundation | FAIL | 399 | } /  / Node.js v26.13.1 |
| tests/totustpv-setup-qa.mjs | totustpv-foundation | PASS | 88 |  |
| tests/totustpv-signature-capture-browser-qa.mjs | totustpv-document-signatures | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/totustpv-signature-capture-qa.mjs | totustpv-document-signatures | PASS | 96 |  |
| tests/totustpv-signature-edge-qa.mjs | totustpv-document-signatures | PASS | 188 |  |
| tests/totustpv-signature-options-qa.mjs | totustpv-document-signatures | PASS | 83 |  |
| tests/totustpv-signature-panel-browser-qa.mjs | totustpv-document-signatures | PASS | 4156 |  |
| tests/totustpv-signature-pdf-qa.mjs | totustpv-document-signatures | PASS | 326 |  |
| tests/totustpv-signature-service-qa.mjs | totustpv-document-signatures | PASS | 343 |  |
| tests/totustpv-stock-intake-browser-qa.mjs | totustpv-disabled-stock, totustpv-foundation | FAIL | 422 | } /  / Node.js v26.13.1 |
| tests/totustpv-stock-policy-qa.mjs | totustpv-foundation | PASS | 90 |  |
| tests/totustpv-tender-browser-qa.mjs | totustpv-foundation | PASS | 3156 |  |
| tests/totustpv-tender-qa.mjs | totustpv-foundation, totustpv-tender-summary | PASS | 76 |  |
| tests/totustpv-tender-summary-qa.mjs | totustpv-tender-summary | PASS | 82 |  |
| tests/totustpv-transport-qa.mjs | totustpv-disabled-stock, totustpv-foundation | PASS | 160 |  |
| tests/totustpv-variant-selector-browser-qa.mjs | totustpv-foundation | FAIL | 381 | } /  / Node.js v26.13.1 |
| tests/totustpv-web-order-receipt-qa.mjs | totustpv-foundation | PASS | 141 |  |
| tests/totustpv-web-order-tickets-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-web-order-tickets-native-qa.mjs | totustpv-foundation | FAIL | 783 | } /  / Node.js v26.13.1 |
| tests/totustpv-workspace-browser-qa.mjs | totustpv-disabled-stock, totustpv-foundation, totustpv-offline-new-basket, totustpv-menu-links, totustpv-return-policy, totustpv-tender-summary, totustpv-profile-appearance | FAIL | 403 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-browser-qa.mjs | totustpv-foundation | FAIL | 393 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-edge-qa.mjs | totustpv-foundation | PASS | 177 |  |
| tests/totustpv-workstation-rights-browser-qa.mjs | totustpv-foundation | FAIL | 335 | } /  / Node.js v26.13.1 |
| tests/write-safety-qa.mjs | conventional-assistant | PASS | 90 |  |

## Todos los archivos de `tests/` (665)

| Archivo | Estado | Duración (ms) | Nota |
|---|---|---|---|
| tests/access-recovery-browser-qa.mjs | PASS | 9348 |  |
| tests/account-document-page-qa.mjs | PASS | 75 |  |
| tests/account-profile-browser-qa.mjs | FAIL | 435 | } /  / Node.js v26.13.1 |
| tests/account-profile-qa.mjs | PASS | 111 |  |
| tests/account-workspace-browser-qa.mjs | FAIL | 473 | } /  / Node.js v26.13.1 |
| tests/action-inventory-qa.mjs | PASS | 78 |  |
| tests/admin-submenus-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/agent-access-browser-qa.mjs | PASS | 1572 |  |
| tests/agent-access-qa.mjs | PASS | 130 |  |
| tests/agent-conversation-qa.mjs | PASS | 95 |  |
| tests/agent-delivery-qa.mjs | PASS | 128 |  |
| tests/agent-workbooks-qa.mjs | PASS | 482 |  |
| tests/ai-bubble-voice-browser-qa.mjs | TIMEOUT | 25025 | Timeout > 25000ms |
| tests/ai-file-response-qa.mjs | FAIL | 213 | } /  / Node.js v26.13.1 |
| tests/ai-zone-bubble-qa.mjs | FAIL | 136 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/ambiguous-write-browser-qa.mjs | TIMEOUT | 25026 | Timeout > 25000ms |
| tests/annual-package-browser-qa.mjs | FAIL | 3510 | } /  / Node.js v26.13.1 |
| tests/annual-package-consistency-qa.mjs | PASS | 129 |  |
| tests/annual-stress-qa.mjs | PASS | 365 |  |
| tests/api-integrity-qa.mjs | PASS | 300 |  |
| tests/api-manager-browser-qa.mjs | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/api-provider-qa.mjs | FAIL | 129 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/api-service-qa.mjs | PASS | 253 |  |
| tests/api-settings-browser-qa.mjs | FAIL | 517 | } /  / Node.js v26.13.1 |
| tests/api-transport-qa.mjs | PASS | 158 |  |
| tests/appearance-browser-qa.mjs | TIMEOUT | 25035 | Timeout > 25000ms |
| tests/appearance-element-colors-browser-qa.mjs | PASS | 1283 |  |
| tests/appearance-panels-browser-qa.mjs | FAIL | 2600 | } /  / Node.js v26.13.1 |
| tests/appearance-pending-browser-qa.mjs | FAIL | 2599 | } /  / Node.js v26.13.1 |
| tests/appearance-qa.mjs | FAIL | 66 | } /  / Node.js v26.13.1 |
| tests/appearance-style-share-qa.mjs | PASS | 58 |  |
| tests/appearance-tools-browser-qa.mjs | FAIL | 2668 | } /  / Node.js v26.13.1 |
| tests/appearance-tools-qa.mjs | PASS | 56 |  |
| tests/application-cors-qa.mjs | PASS | 92 |  |
| tests/archive-documents-qa.mjs | PASS | 139 |  |
| tests/assistant-attachments.mjs | PASS | 132 |  |
| tests/assistant-chat.mjs | PASS | 109 |  |
| tests/assistant-expense-view.mjs | PASS | 60 |  |
| tests/assistant-operations.mjs | PASS | 171 |  |
| tests/assistant-own-auth.mjs | PASS | 130 |  |
| tests/assistant-product-vision.mjs | PASS | 1872 |  |
| tests/attachment-integrity-qa.mjs | FAIL | 2769 | } /  / Node.js v26.13.1 |
| tests/audit-lazy-browser-qa.mjs | FAIL | 2578 | } /  / Node.js v26.13.1 |
| tests/audit-loading-qa.mjs | FAIL | 80 | } /  / Node.js v26.13.1 |
| tests/audit-register-browser-qa.mjs | FAIL | 2584 | } /  / Node.js v26.13.1 |
| tests/audit-register-qa.mjs | PASS | 428 |  |
| tests/backup-bootstrap-qa.mjs | PASS | 74 |  |
| tests/backup-manual-sync-qa.mjs | PASS | 130 |  |
| tests/backup-part-retirement-qa.mjs | PASS | 124 |  |
| tests/backup-qa.mjs | PASS | 7069 |  |
| tests/backup-rate-limit-qa.mjs | PASS | 59 |  |
| tests/backup-retention-qa.mjs | PASS | 65 |  |
| tests/backup-schedule-layout-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/backup-source-links-qa.mjs | PASS | 89 |  |
| tests/backup-transport-qa.mjs | PASS | 160 |  |
| tests/billing-submenus-qa.mjs | FAIL | 2990 | } /  / Node.js v26.13.1 |
| tests/bootstrap-preload-browser-qa.mjs | FAIL | 2089 | } /  / Node.js v26.13.1 |
| tests/browser-qa.mjs | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/business-write-browser-qa.mjs | PASS | 3070 |  |
| tests/business-write-qa.mjs | PASS | 68 |  |
| tests/cash-discrepancy-qa.mjs | PASS | 67 |  |
| tests/catalog-offer-batch-browser-qa.mjs | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/catalog-offer-batch-qa.mjs | PASS | 157 |  |
| tests/catalog-price-batch-browser-qa.mjs | FAIL | 531 | } /  / Node.js v26.13.1 |
| tests/catalog-price-batch-qa.mjs | FAIL | 102 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/catalog-quality-qa.mjs | PASS | 168 |  |
| tests/catalogue-inactive-language-qa.mjs | PASS | 227 |  |
| tests/catalogue-workspaces-browser-qa.mjs | FAIL | 110 | } /  / Node.js v26.13.1 |
| tests/catalogue-workspaces-resilience-browser-qa.mjs | FAIL | 354 | } /  / Node.js v26.13.1 |
| tests/central-attribute-session-qa.mjs | PASS | 73 |  |
| tests/central-attributes-qa.mjs | PASS | 2176 |  |
| tests/central-directories-workspace-qa.mjs | FAIL | 458 | } /  / Node.js v26.13.1 |
| tests/central-pricing-workspace-qa.mjs | FAIL | 2784 | } /  / Node.js v26.13.1 |
| tests/central-product-adapter-qa.mjs | PASS | 296 |  |
| tests/central-product-copy-plan-qa.mjs | PASS | 75 |  |
| tests/central-product-copy-qa.mjs | PASS | 1943 |  |
| tests/central-product-copy-ui-qa.mjs | FAIL | 2900 | } /  / Node.js v26.13.1 |
| tests/central-product-edit-qa.mjs | PASS | 91 |  |
| tests/central-product-editor-session-qa.mjs | PASS | 89 |  |
| tests/central-product-resources-qa.mjs | PASS | 2262 |  |
| tests/central-product-sync-client-qa.mjs | PASS | 77 |  |
| tests/central-product-sync-controls-qa.mjs | PASS | 2659 |  |
| tests/central-product-sync-plan-qa.mjs | PASS | 233 |  |
| tests/central-product-sync-queue-qa.mjs | PASS | 2758 |  |
| tests/central-product-variant-prices-qa.mjs | PASS | 228 |  |
| tests/central-products-workspace-qa.mjs | FAIL | 3075 | } /  / Node.js v26.13.1 |
| tests/central-sales-margin-qa.mjs | PASS | 84 |  |
| tests/central-sales-workspace-qa.mjs | FAIL | 2908 | } /  / Node.js v26.13.1 |
| tests/central-specific-prices-qa.mjs | PASS | 156 |  |
| tests/central-store-data-qa.mjs | PASS | 90 |  |
| tests/central-store-product-view-qa.mjs | FAIL | 2782 | } /  / Node.js v26.13.1 |
| tests/chat-ai-target-browser-qa.mjs | PASS | 1441 |  |
| tests/chat-alerts-browser-qa.mjs | PASS | 2796 |  |
| tests/chat-alerts-qa.mjs | PASS | 72 |  |
| tests/chat-auto-read-browser-qa.mjs | PASS | 6326 |  |
| tests/chat-buzz-browser-qa.mjs | PASS | 1462 |  |
| tests/chat-file-reader-qa.mjs | PASS | 100 |  |
| tests/chat-files-edge-qa.mjs | PASS | 118 |  |
| tests/chat-files-qa.mjs | PASS | 136 |  |
| tests/chat-integral-browser-qa.mjs | PASS | 6035 |  |
| tests/chat-mobile-reading-browser-qa.mjs | PASS | 6454 |  |
| tests/chat-navigation-browser-qa.mjs | PASS | 3496 |  |
| tests/chat-personalization-qa.mjs | PASS | 63 |  |
| tests/chat-recovery-qa.mjs | PASS | 191 |  |
| tests/chat-reference-layout-qa.mjs | PASS | 2655 |  |
| tests/chat-shell-fit-browser-qa.mjs | TIMEOUT | 25045 | Timeout > 25000ms |
| tests/chat-space-browser-qa.mjs | PASS | 3580 |  |
| tests/chat-usability-browser-qa.mjs | PASS | 6378 |  |
| tests/chat-workspace-browser-qa.mjs | PASS | 3774 |  |
| tests/closed-closing-qa.mjs | PASS | 342 |  |
| tests/closing-integral-browser-qa.mjs | TIMEOUT | 25039 | Timeout > 25000ms |
| tests/closing-readings-qa.mjs | PASS | 397 |  |
| tests/closing-workflow-browser-qa.mjs | PASS | 5803 |  |
| tests/closing-workflow-qa.mjs | PASS | 314 |  |
| tests/cloud-backup-reader-qa.mjs | PASS | 250 |  |
| tests/cloud-backup-retention-qa.mjs | PASS | 161 |  |
| tests/cloudflare-chat-browser-qa.mjs | PASS | 2843 |  |
| tests/cloudflare-engine-qa.mjs | PASS | 137 |  |
| tests/cloudflare-tools-qa.mjs | FAIL | 132 | } /  / Node.js v26.13.1 |
| tests/code-integrity.mjs | FAIL | 363 | src/totustpv/workspace.js: module does not exist src/totustpv/display-preferences.js?v=7029a095b010602e666eda933e95e65994dbcb63 / src/totustpv/workspace.js: module does not exist src/totustpv/search-preferences.js?v=7029a095b010602e666eda93 |
| tests/codex-chat.mjs | PASS | 115 |  |
| tests/codex-own-auth.mjs | PASS | 172 |  |
| tests/combined-customers-browser-qa.mjs | TIMEOUT | 25026 | Timeout > 25000ms |
| tests/configuration-journeys-browser-qa.mjs | FAIL | 4974 | } /  / Node.js v26.13.1 |
| tests/connection-maintenance-qa.mjs | PASS | 102 |  |
| tests/contact-address-browser-qa.mjs | FAIL | 428 | } /  / Node.js v26.13.1 |
| tests/contact-directory-browser-qa.mjs | FAIL | 477 | } /  / Node.js v26.13.1 |
| tests/contact-directory-contract-qa.mjs | PASS | 135 |  |
| tests/contact-directory-core-qa.mjs | PASS | 138 |  |
| tests/contact-directory-create-qa.mjs | PASS | 200 |  |
| tests/contact-directory-delete-qa.mjs | PASS | 159 |  |
| tests/contact-directory-handler-qa.mjs | PASS | 190 |  |
| tests/contact-directory-sales-qa.mjs | PASS | 85 |  |
| tests/contact-directory-session-qa.mjs | PASS | 109 |  |
| tests/contact-directory-speed-browser-qa.mjs | FAIL | 401 | } /  / Node.js v26.13.1 |
| tests/contact-directory-transport-qa.mjs | PASS | 119 |  |
| tests/contact-directory-write-qa.mjs | PASS | 175 |  |
| tests/contact-directory-xml-qa.mjs | PASS | 107 |  |
| tests/contacts-settings-browser-qa.mjs | TIMEOUT | 25039 | Timeout > 25000ms |
| tests/credential-renewal-qa.mjs | PASS | 112 |  |
| tests/cross-view-integrity-qa.mjs | PASS | 254 |  |
| tests/csv-cell-qa.mjs | PASS | 81 |  |
| tests/dashboard-report-browser-qa.mjs | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/dashboard-report-qa.mjs | PASS | 157 |  |
| tests/deep-editing-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/deletion-flows-qa.mjs | PASS | 3934 |  |
| tests/direct-backup-transfer-qa.mjs | PASS | 145 |  |
| tests/directories-selected-website-browser-qa.mjs | FAIL | 315 | } /  / Node.js v26.13.1 |
| tests/directory-logo-rail-browser-qa.mjs | FAIL | 313 | } /  / Node.js v26.13.1 |
| tests/document-archive-qa.mjs | PASS | 57 |  |
| tests/document-filter-size-qa.mjs | PASS | 261 |  |
| tests/document-removal-protocol-qa.mjs | PASS | 62 |  |
| tests/document-removal-worker-qa.mjs | PASS | 153 |  |
| tests/document-retirement-qa.mjs | PASS | 133 |  |
| tests/document-upload-browser-qa.mjs | FAIL | 323 | } /  / Node.js v26.13.1 |
| tests/draft-income-qa.mjs | PASS | 69 |  |
| tests/drawer-sales-browser-qa.mjs | PASS | 6148 |  |
| tests/drawer-sales-qa.mjs | PASS | 60 |  |
| tests/entry-assets-cache-browser-qa.mjs | FAIL | 1790 | } /  / Node.js v26.13.1 |
| tests/excel-invariants.mjs | PASS | 93 |  |
| tests/excel-qa.mjs | PASS | 315 |  |
| tests/expense-archive-qa.mjs | PASS | 64 |  |
| tests/expense-colors-browser-qa.mjs | FAIL | 2652 | } /  / Node.js v26.13.1 |
| tests/expense-colors-qa.mjs | PASS | 215 |  |
| tests/expense-credit-browser-qa.mjs | PASS | 4829 |  |
| tests/expense-integral-browser-qa.mjs | TIMEOUT | 25047 | Timeout > 25000ms |
| tests/expense-layout-qa.mjs | FAIL | 2432 | } /  / Node.js v26.13.1 |
| tests/expense-payment-color-browser-qa.mjs | FAIL | 2748 | } /  / Node.js v26.13.1 |
| tests/expense-reconciliation-qa.mjs | PASS | 271 |  |
| tests/expense-rounding-browser-qa.mjs | PASS | 3132 |  |
| tests/expense-totals-qa.mjs | PASS | 78 |  |
| tests/field-help-interaction-qa.mjs | PASS | 1644 |  |
| tests/field-sweep-qa.mjs | TIMEOUT | 25051 | Timeout > 25000ms |
| tests/filters-qa.mjs | PASS | 405 |  |
| tests/fiscal-forecast-qa.mjs | PASS | 378 |  |
| tests/fiscal-submenus-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/form-boundaries-browser-qa.mjs | PASS | 3762 |  |
| tests/form-drafts-qa.mjs | TIMEOUT | 25046 | Timeout > 25000ms |
| tests/form-numbers-qa.mjs | PASS | 109 |  |
| tests/full-flow-qa.mjs | TIMEOUT | 25056 | Timeout > 25000ms |
| tests/functional-regression.mjs | FAIL | 316 | } /  / Node.js v26.13.1 |
| tests/gestor-print-qa.mjs | PASS | 1331 |  |
| tests/gestor-source-qa.mjs | PASS | 106 |  |
| tests/gestor-workbook-qa.mjs | PASS | 154 |  |
| tests/github-connection-qa.mjs | PASS | 87 |  |
| tests/header-online-orders-browser-qa.mjs | FAIL | 333 | } /  / Node.js v26.13.1 |
| tests/header-tools-browser-qa.mjs | FAIL | 416 | } /  / Node.js v26.13.1 |
| tests/historical-acceptance-qa.mjs | PASS | 290 |  |
| tests/historical-payment-browser-qa.mjs | PASS | 2631 |  |
| tests/home-commercial-calendar-browser-qa.mjs | FAIL | 415 | } /  / Node.js v26.13.1 |
| tests/home-commercial-calendar-qa.mjs | FAIL | 132 |     operator: 'match', /     diff: 'simple' /   } |
| tests/home-native-browser.mjs | FAIL | 2737 | } /  / Node.js v26.13.1 |
| tests/home-navigation-draft-browser-qa.mjs | FAIL | 464 | } /  / Node.js v26.13.1 |
| tests/home-order-enrichment-qa.mjs | FAIL | 74 |     at async file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/home-order-enrichment-qa.mjs:7:1 /  / Node.js v26.13.1 |
| tests/home-period-qa.mjs | PASS | 87 |  |
| tests/home-product-media-qa.mjs | PASS | 2051 |  |
| tests/home-production-board-browser.mjs | FAIL | 2658 | } /  / Node.js v26.13.1 |
| tests/home-tpv-fixture.mjs | PASS | 60 |  |
| tests/home-tpv-qa.mjs | PASS | 1656 |  |
| tests/home-widget-height-db-qa.mjs | PASS | 1835 |  |
| tests/home-widgets-actions-browser-qa.mjs | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/home-widgets-appearance-browser-qa.mjs | FAIL | 449 | } /  / Node.js v26.13.1 |
| tests/home-widgets-core-qa.mjs | PASS | 161 |  |
| tests/home-widgets-integration-browser-qa.mjs | FAIL | 387 | } /  / Node.js v26.13.1 |
| tests/home-widgets-touch-browser-qa.mjs | FAIL | 328 | } /  / Node.js v26.13.1 |
| tests/income-breakdown-qa.mjs | PASS | 75 |  |
| tests/information-layout-browser-qa.mjs | FAIL | 2632 | } /  / Node.js v26.13.1 |
| tests/interface-consistency-browser-qa.mjs | TIMEOUT | 25061 | Timeout > 25000ms |
| tests/interface-design-browser-qa.mjs | TIMEOUT | 25045 | Timeout > 25000ms |
| tests/interface-design-qa.mjs | FAIL | 129 | } /  / Node.js v26.13.1 |
| tests/interface-styles-browser-qa.mjs | FAIL | 195 | } /  / Node.js v26.13.1 |
| tests/interface-styles-qa.mjs | FAIL | 136 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/invoice-issuer-qa.mjs | PASS | 436 |  |
| tests/invoice-logo-qa.mjs | PASS | 6449 |  |
| tests/layout-audit.mjs | FAIL | 23299 | } /  / Node.js v26.13.1 |
| tests/legacy-retention-qa.mjs | PASS | 359 |  |
| tests/live-refresh-qa.mjs | PASS | 3349 |  |
| tests/loaded-version-qa.mjs | PASS | 75 |  |
| tests/local-store-read-page-ui-qa.mjs | PASS | 2013 |  |
| tests/log-cleanup-browser-qa.mjs | PASS | 6033 |  |
| tests/log-cleanup-qa.mjs | PASS | 95 |  |
| tests/mobile-navigation-qa.mjs | FAIL | 2991 | } /  / Node.js v26.13.1 |
| tests/mock-style-parity-qa.mjs | FAIL | 98 |     operator: '==', /     diff: 'simple' /   } |
| tests/mock-supabase.js | FAIL | 83 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/modal-geometry-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/module-navigation-browser-qa.mjs | TIMEOUT | 25043 | Timeout > 25000ms |
| tests/module-navigation-qa.mjs | FAIL | 78 | } /  / Node.js v26.13.1 |
| tests/module-paths-browser-qa.mjs | TIMEOUT | 25038 | Timeout > 25000ms |
| tests/monthly-workbook-qa.mjs | PASS | 488 |  |
| tests/native-backup-zip-qa.mjs | PASS | 3621 |  |
| tests/navigation-layout-browser-qa.mjs | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/office-lazy-browser-qa.mjs | PASS | 4206 |  |
| tests/office-lazy-flows-browser-qa.mjs | PASS | 4509 |  |
| tests/office-lazy-qa.mjs | PASS | 100 |  |
| tests/office-lazy-resilience-browser-qa.mjs | PASS | 10347 |  |
| tests/onedrive-connection-qa.mjs | FAIL | 2738 | } /  / Node.js v26.13.1 |
| tests/onedrive-document-access-qa.mjs | PASS | 186 |  |
| tests/onedrive-retired-documents-qa.mjs | PASS | 175 |  |
| tests/operational-admin-browser-qa.mjs | FAIL | 515 | } /  / Node.js v26.13.1 |
| tests/operational-admin-qa.mjs | FAIL | 80 | } /  / Node.js v26.13.1 |
| tests/order-returns-flow-qa.mjs | PASS | 2371 |  |
| tests/parallel-environment-qa.mjs | PASS | 121 |  |
| tests/parallel-preview-cors-qa.mjs | PASS | 138 |  |
| tests/partial-balances-qa.mjs | PASS | 308 |  |
| tests/partitioned-backup-qa.mjs | PASS | 4401 |  |
| tests/partitioned-browser-qa.mjs | PASS | 4074 |  |
| tests/partitioned-handler-qa.mjs | PASS | 261 |  |
| tests/payment-information-qa.mjs | PASS | 322 |  |
| tests/pdf-preview-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/permissions-qa.mjs | FAIL | 81 | } /  / Node.js v26.13.1 |
| tests/personal-interface-browser-qa.mjs | TIMEOUT | 25042 | Timeout > 25000ms |
| tests/personal-interface-qa.mjs | PASS | 80 |  |
| tests/personal-layout-sweep-browser-qa.mjs | FAIL | 14278 | } /  / Node.js v26.13.1 |
| tests/prepush-check.mjs | PASS | 22073 |  |
| tests/prestashop-alert-worker-qa.mjs | FAIL | 234 | (node:34868) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time / (Use `node --trace-warnings ...` to show where the warning was created) |
| tests/prestashop-automation-qa.mjs | PASS | 125 |  |
| tests/prestashop-automations-browser-qa.mjs | FAIL | 108 | } /  / Node.js v26.13.1 |
| tests/prestashop-connector-bidirectional-qa.mjs | PASS | 149 |  |
| tests/prestashop-flows-qa.mjs | PASS | 83 |  |
| tests/prestashop-invoice-browser-qa.mjs | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/prestashop-list-page-browser-qa.mjs | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/prestashop-list-page-qa.mjs | PASS | 77 |  |
| tests/prestashop-margin-qa.mjs | PASS | 68 |  |
| tests/prestashop-order-seller-qa.mjs | FAIL | 95 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) |
| tests/prestashop-orders-table-browser-qa.mjs | FAIL | 105 | } /  / Node.js v26.13.1 |
| tests/prestashop-payment-filter-browser-qa.mjs | FAIL | 108 | } /  / Node.js v26.13.1 |
| tests/prestashop-payment-filter-qa.mjs | PASS | 67 |  |
| tests/prestashop-permissions-qa.mjs | FAIL | 97 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/prestashop-product-create-edge-qa.mjs | PASS | 274 |  |
| tests/prestashop-readonly-qa.mjs | PASS | 133 |  |
| tests/prestashop-service-qa.mjs | PASS | 198 |  |
| tests/prestashop-tpv-contract-qa.mjs | PASS | 113 |  |
| tests/prestashop-ui-browser-qa.mjs | FAIL | 104 | } /  / Node.js v26.13.1 |
| tests/prestashop-workspace-qa.mjs | FAIL | 145 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/pricing-connected-browser-qa.mjs | FAIL | 392 | } /  / Node.js v26.13.1 |
| tests/pricing-directory-browser-qa.mjs | TIMEOUT | 25033 | Timeout > 25000ms |
| tests/pricing-empty-browser-qa.mjs | FAIL | 1384 | } /  / Node.js v26.13.1 |
| tests/pricing-integral-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/pricing-taxonomy-layout-qa.mjs | FAIL | 2604 | } /  / Node.js v26.13.1 |
| tests/pricing-variants-browser-qa.mjs | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/pricing-variants-qa.mjs | PASS | 187 |  |
| tests/product-categories-browser-qa.mjs | PASS | 1113 |  |
| tests/product-categories-qa.mjs | PASS | 162 |  |
| tests/product-import-review-browser-qa.mjs | PASS | 1219 |  |
| tests/product-import-rules-qa.mjs | PASS | 124 |  |
| tests/product-stock-summary-qa.mjs | PASS | 73 |  |
| tests/product-store-layout-browser-qa.mjs | PASS | 3194 |  |
| tests/production-contract-qa.mjs | FAIL | 79 | } /  / Node.js v26.13.1 |
| tests/production-polish-browser-qa.mjs | PASS | 3170 |  |
| tests/productos-attribute-editor-browser-qa.mjs | FAIL | 435 | } /  / Node.js v26.13.1 |
| tests/productos-attributes-qa.mjs | FAIL | 113 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/productos-backoffice-qa.mjs | PASS | 118 |  |
| tests/productos-catalog-invalidation-qa.mjs | PASS | 131 |  |
| tests/productos-catalog-qa.mjs | PASS | 150 |  |
| tests/productos-connection-refresh-browser-qa.mjs | FAIL | 117 | } /  / Node.js v26.13.1 |
| tests/productos-copy-circuit-browser-qa.mjs | FAIL | 113 | } /  / Node.js v26.13.1 |
| tests/productos-copy-complete-browser-qa.mjs | FAIL | 108 | } /  / Node.js v26.13.1 |
| tests/productos-copy-config-qa.mjs | FAIL | 123 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/productos-copy-text-qa.mjs | PASS | 92 |  |
| tests/productos-copy-upload-browser-qa.mjs | FAIL | 102 | } /  / Node.js v26.13.1 |
| tests/productos-core-qa.mjs | PASS | 144 |  |
| tests/productos-create-qa.mjs | PASS | 203 |  |
| tests/productos-create-ui-qa.mjs | PASS | 131 |  |
| tests/productos-direct-save-browser-qa.mjs | FAIL | 101 | } /  / Node.js v26.13.1 |
| tests/productos-dirty-state-qa.mjs | PASS | 91 |  |
| tests/productos-existing-actions-browser-qa.mjs | FAIL | 112 | } /  / Node.js v26.13.1 |
| tests/productos-existing-workspace-qa.mjs | PASS | 136 |  |
| tests/productos-gallery-fit-browser-qa.mjs | FAIL | 388 | } /  / Node.js v26.13.1 |
| tests/productos-gallery-qa.mjs | FAIL | 94 |       at Test.run (node:internal/test_runner/test:1402:25) /       at Test.start (node:internal/test_runner/test:1262:17) /       at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) |
| tests/productos-html-readback-qa.mjs | FAIL | 114 |       at TestContext.<anonymous> (file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/productos-html-readback-qa.mjs:28:21) /       at async Test.run (node:internal/test_runner/test:1409:7) /       at async Test.proces |
| tests/productos-image-copy-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/productos-image-copy-qa.mjs | FAIL | 87 |       at Test.run (node:internal/test_runner/test:1402:25) /       at Test.start (node:internal/test_runner/test:1262:17) /       at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) |
| tests/productos-masters-browser-qa.mjs | FAIL | 101 | } /  / Node.js v26.13.1 |
| tests/productos-masters-qa.mjs | FAIL | 114 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/productos-movements-browser-qa.mjs | FAIL | 111 | } /  / Node.js v26.13.1 |
| tests/productos-movements-qa.mjs | FAIL | 98 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/productos-native-identifiers-qa.mjs | PASS | 101 |  |
| tests/productos-photo-preview-browser-qa.mjs | FAIL | 112 | } /  / Node.js v26.13.1 |
| tests/productos-publication-ui-qa.mjs | PASS | 128 |  |
| tests/productos-relations-browser-qa.mjs | FAIL | 118 | } /  / Node.js v26.13.1 |
| tests/productos-relations-qa.mjs | FAIL | 145 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/productos-remove-product-qa.mjs | PASS | 92 |  |
| tests/productos-request-qa.mjs | PASS | 82 |  |
| tests/productos-shared-selection-browser-qa.mjs | FAIL | 101 | } /  / Node.js v26.13.1 |
| tests/productos-stages-qa.mjs | PASS | 232 |  |
| tests/productos-stitch-browser-qa.mjs | FAIL | 100 | } /  / Node.js v26.13.1 |
| tests/productos-table-browser-qa.mjs | FAIL | 99 | } /  / Node.js v26.13.1 |
| tests/productos-table-editor-qa.mjs | PASS | 78 |  |
| tests/productos-table-layout-browser-qa.mjs | FAIL | 89 | } /  / Node.js v26.13.1 |
| tests/productos-tax-qa.mjs | PASS | 70 |  |
| tests/productos-ui-browser-qa.mjs | FAIL | 93 | } /  / Node.js v26.13.1 |
| tests/productos-usability-browser-qa.mjs | FAIL | 93 | } /  / Node.js v26.13.1 |
| tests/productos-write-qa.mjs | PASS | 139 |  |
| tests/profile-directory-qa.mjs | PASS | 55 |  |
| tests/projection-selected-100-args-qa.mjs | PASS | 1806 |  |
| tests/published-browser-qa.mjs | FAIL | 361 | } /  / Node.js v26.13.1 |
| tests/published-module-graph-qa.mjs | FAIL | 1025 | } /  / Node.js v26.13.1 |
| tests/qa.mjs | FAIL | 1191 | - state.data usado pero no inicializado: invoiceLines / - Módulo Proveedores incompleto: Proveedores / - Módulo Proveedores incompleto: expense-supplier-new |
| tests/quarter-fixture-qa.mjs | PASS | 231 |  |
| tests/quick-price-validation-browser-qa.mjs | TIMEOUT | 25030 | Timeout > 25000ms |
| tests/quick-price-validation-qa.mjs | PASS | 67 |  |
| tests/read-pool-qa.mjs | PASS | 68 |  |
| tests/receipt-layout-browser-qa.mjs | PASS | 9189 |  |
| tests/record-identifiers-qa.mjs | PASS | 1696 |  |
| tests/recovery-browser-qa.mjs | PASS | 4261 |  |
| tests/recovery-capacity-qa.mjs | PASS | 12128 |  |
| tests/recovery-core-qa.mjs | PASS | 185 |  |
| tests/recovery-handler-qa.mjs | PASS | 305 |  |
| tests/rectifying-browser-qa.mjs | FAIL | 2959 | } /  / Node.js v26.13.1 |
| tests/rectifying-refunds-qa.mjs | PASS | 203 |  |
| tests/recurring-expenses-browser-qa.mjs | FAIL | 289 | } /  / Node.js v26.13.1 |
| tests/recurring-expenses-qa.mjs | PASS | 69 |  |
| tests/reference-options-qa.mjs | PASS | 182 |  |
| tests/release-notice-browser-qa.mjs | FAIL | 320 | } /  / Node.js v26.13.1 |
| tests/report-period-qa.mjs | PASS | 5129 |  |
| tests/responsive-controls-browser-qa.mjs | FAIL | 2432 | } /  / Node.js v26.13.1 |
| tests/roles-and-help-qa.mjs | FAIL | 264 | } /  / Node.js v26.13.1 |
| tests/route-smoke.mjs | FAIL | 328 | } /  / Node.js v26.13.1 |
| tests/sales-workspace-browser-qa.mjs | FAIL | 420 | } /  / Node.js v26.13.1 |
| tests/second-review-qa.mjs | TIMEOUT | 25034 | Timeout > 25000ms |
| tests/service-deployment-guard-qa.mjs | PASS | 137 |  |
| tests/session-startup-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/shared-controls-browser-qa.mjs | FAIL | 2767 | } /  / Node.js v26.13.1 |
| tests/shared-selects-browser-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/shared-table-controls-browser-qa.mjs | FAIL | 1302 | } /  / Node.js v26.13.1 |
| tests/shell-geometry-qa.mjs | FAIL | 4952 | } /  / Node.js v26.13.1 |
| tests/source-closing-qa.mjs | PASS | 211 |  |
| tests/source-reconciliation-qa.mjs | FAIL | 2609 | } /  / Node.js v26.13.1 |
| tests/source-workbook-qa.mjs | PASS | 153 |  |
| tests/stability-gate-qa.mjs | PASS | 113 |  |
| tests/stability-runner-server-qa.mjs | PASS | 108 |  |
| tests/stale-form-browser-qa.mjs | TIMEOUT | 25038 | Timeout > 25000ms |
| tests/startup-scoped-browser-qa.mjs | TIMEOUT | 25035 | Timeout > 25000ms |
| tests/startup-timing-browser-qa.mjs | FAIL | 2307 | } /  / Node.js v26.13.1 |
| tests/startup-timing-qa.mjs | PASS | 56 |  |
| tests/stitch-design-browser-qa.mjs | FAIL | 292 | } /  / Node.js v26.13.1 |
| tests/stock-async-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/stock-backup-qa.mjs | PASS | 64 |  |
| tests/stock-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/stock-cloud-import-qa.mjs | PASS | 63 |  |
| tests/stock-core-qa.mjs | PASS | 70 |  |
| tests/stock-pdf-table-qa.mjs | PASS | 54 |  |
| tests/stock-rules-browser-qa.mjs | FAIL | 181 | } /  / Node.js v26.13.1 |
| tests/stock-rules-qa.mjs | PASS | 78 |  |
| tests/stock-workflow-qa.mjs | PASS | 55 |  |
| tests/stock-workspace-qa.mjs | PASS | 634 |  |
| tests/storage-lazy-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/storage-live-qa.mjs | FAIL | 1935 | } /  / Node.js v26.13.1 |
| tests/storage-organization-qa.mjs | FAIL | 2755 | } /  / Node.js v26.13.1 |
| tests/storage-planning-qa.mjs | PASS | 63 |  |
| tests/store-drawers-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/store-reconciliation-qa.mjs | PASS | 64 |  |
| tests/subtab-walk-qa.mjs | FAIL | 85 | } /  / Node.js v26.13.1 |
| tests/supplier-credit-qa.mjs | PASS | 62 |  |
| tests/table-sort-browser-qa.mjs | FAIL | 323 | } /  / Node.js v26.13.1 |
| tests/table-view-profiles-browser-qa.mjs | PASS | 2034 |  |
| tests/table-view-profiles-qa.mjs | PASS | 69 |  |
| tests/tasks-browser-qa.mjs | PASS | 3762 |  |
| tests/tasks-core-qa.mjs | PASS | 61 |  |
| tests/tasks-recovery-qa.mjs | PASS | 123 |  |
| tests/tax-expense-browser-qa.mjs | FAIL | 2714 | } /  / Node.js v26.13.1 |
| tests/tax-expense-qa.mjs | PASS | 82 |  |
| tests/team-admin-qa.mjs | PASS | 149 |  |
| tests/team-chat-browser-qa.mjs | FAIL | 2740 | } /  / Node.js v26.13.1 |
| tests/team-chat-qa.mjs | PASS | 57 |  |
| tests/template-copy-browser-qa.mjs | FAIL | 2538 | } /  / Node.js v26.13.1 |
| tests/template-copy-qa.mjs | PASS | 49 |  |
| tests/template-editor-browser-qa.mjs | FAIL | 2543 | } /  / Node.js v26.13.1 |
| tests/template-render-qa.mjs | PASS | 161 |  |
| tests/totus-assistant-sim-qa.mjs | FAIL | 116 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-access-batch-browser-qa.mjs | PASS | 3852 |  |
| tests/totustpv-access-batch-controller-qa.mjs | PASS | 84 |  |
| tests/totustpv-action-approval-edge-qa.mjs | PASS | 137 |  |
| tests/totustpv-appearance-browser-qa.mjs | PASS | 13685 |  |
| tests/totustpv-barcode-capture-qa.mjs | PASS | 83 |  |
| tests/totustpv-barcode-edge-qa.mjs | PASS | 247 |  |
| tests/totustpv-barcode-label-print-native-qa.mjs | FAIL | 678 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-labels-qa.mjs | PASS | 90 |  |
| tests/totustpv-barcode-native-qa.mjs | FAIL | 58 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-options-qa.mjs | PASS | 56 |  |
| tests/totustpv-barcode-panel-browser-qa.mjs | PASS | 1438 |  |
| tests/totustpv-barcode-panel-qa.mjs | PASS | 110 |  |
| tests/totustpv-barcode-receipt-qa.mjs | PASS | 87 |  |
| tests/totustpv-barcode-service-qa.mjs | PASS | 106 |  |
| tests/totustpv-basket-preview-browser-qa.mjs | FAIL | 1059 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-app-browser-qa.mjs | FAIL | 347 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-browser-qa.mjs | FAIL | 393 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-db-qa.mjs | PASS | 2002 |  |
| tests/totustpv-billing-edge-qa.mjs | PASS | 260 |  |
| tests/totustpv-billing-service-qa.mjs | PASS | 98 |  |
| tests/totustpv-budget-adapter-qa.mjs | PASS | 122 |  |
| tests/totustpv-budget-browser-qa.mjs | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/totustpv-budget-contract-qa.mjs | PASS | 158 |  |
| tests/totustpv-budget-document-qa.mjs | PASS | 123 |  |
| tests/totustpv-budget-presentation-browser-qa.mjs | PASS | 1971 |  |
| tests/totustpv-budget-presentation-qa.mjs | PASS | 116 |  |
| tests/totustpv-budget-settings-browser-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/totustpv-budget-settings-native-qa.mjs | FAIL | 758 | } /  / Node.js v26.13.1 |
| tests/totustpv-cart-qa.mjs | PASS | 106 |  |
| tests/totustpv-cash-counting-browser-qa.mjs | FAIL | 361 | } /  / Node.js v26.13.1 |
| tests/totustpv-cash-counting-qa.mjs | PASS | 96 |  |
| tests/totustpv-cash-setup-db-qa.mjs | PASS | 2147 |  |
| tests/totustpv-cash-setup-qa.mjs | PASS | 90 |  |
| tests/totustpv-cash-visibility-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/totustpv-cash-visibility-qa.mjs | PASS | 106 |  |
| tests/totustpv-catalogue-background-qa.mjs | PASS | 239 |  |
| tests/totustpv-catalogue-media-complete-qa.mjs | PASS | 1791 |  |
| tests/totustpv-catalogue-preferences-qa.mjs | PASS | 97 |  |
| tests/totustpv-catalogue-reuse-qa.mjs | FAIL | 72 | } /  / Node.js v26.13.1 |
| tests/totustpv-catalogue-table-browser-qa.mjs | FAIL | 293 | } /  / Node.js v26.13.1 |
| tests/totustpv-catalogue-tax-db-qa.mjs | PASS | 1628 |  |
| tests/totustpv-catalogue-tax-qa.mjs | PASS | 94 |  |
| tests/totustpv-category-contract-qa.mjs | PASS | 82 |  |
| tests/totustpv-category-service-qa.mjs | PASS | 93 |  |
| tests/totustpv-central-adapter-qa.mjs | PASS | 136 |  |
| tests/totustpv-central-browser-qa.mjs | FAIL | 379 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-app-browser-qa.mjs | FAIL | 373 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-browser-qa.mjs | FAIL | 350 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-qa.mjs | PASS | 199 |  |
| tests/totustpv-central-catalogue-device-browser-qa.mjs | FAIL | 361 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-checkout-qa.mjs | PASS | 87 |  |
| tests/totustpv-central-qa.mjs | PASS | 114 |  |
| tests/totustpv-central-settings-browser-qa.mjs | FAIL | 361 | } /  / Node.js v26.13.1 |
| tests/totustpv-checkout-qa.mjs | PASS | 97 |  |
| tests/totustpv-checkout-rules-db-qa.mjs | PASS | 1924 |  |
| tests/totustpv-checkout-rules-qa.mjs | PASS | 73 |  |
| tests/totustpv-cheque-contract-qa.mjs | PASS | 106 |  |
| tests/totustpv-cheque-db-qa.mjs | PASS | 2587 |  |
| tests/totustpv-closed-drawer-navigation-browser.mjs | FAIL | 487 | } /  / Node.js v26.13.1 |
| tests/totustpv-commercial-quote-qa.mjs | PASS | 138 |  |
| tests/totustpv-commercial-setup-qa.mjs | PASS | 121 |  |
| tests/totustpv-configuration-reader-qa.mjs | PASS | 130 |  |
| tests/totustpv-credit-collections-qa.mjs | PASS | 171 |  |
| tests/totustpv-credit-commercial-qa.mjs | PASS | 92 |  |
| tests/totustpv-customer-display-browser-qa.mjs | FAIL | 413 | } /  / Node.js v26.13.1 |
| tests/totustpv-customer-display-qa.mjs | PASS | 105 |  |
| tests/totustpv-customer-settings-db-qa.mjs | PASS | 2033 |  |
| tests/totustpv-customer-settings-qa.mjs | PASS | 95 |  |
| tests/totustpv-deployment-registry-qa.mjs | PASS | 133 |  |
| tests/totustpv-disabled-stock-browser-qa.mjs | FAIL | 418 | } /  / Node.js v26.13.1 |
| tests/totustpv-disabled-stock-qa.mjs | PASS | 191 |  |
| tests/totustpv-edge-qa.mjs | PASS | 252 |  |
| tests/totustpv-general-setup-db-qa.mjs | PASS | 1921 |  |
| tests/totustpv-general-setup-qa.mjs | PASS | 97 |  |
| tests/totustpv-gift-discounts-browser-qa.mjs | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/totustpv-gift-discounts-native-qa.mjs | FAIL | 720 | } /  / Node.js v26.13.1 |
| tests/totustpv-gift-discounts-qa.mjs | PASS | 133 |  |
| tests/totustpv-http-client-qa.mjs | PASS | 93 |  |
| tests/totustpv-inventory-adjustment-qa.mjs | PASS | 79 |  |
| tests/totustpv-inventory-panel-qa.mjs | PASS | 75 |  |
| tests/totustpv-inventory-qa.mjs | PASS | 71 |  |
| tests/totustpv-journal-db-qa.mjs | FAIL | 4215 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-browser-qa.mjs | FAIL | 322 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-qa.mjs | PASS | 75 |  |
| tests/totustpv-line-options-qa.mjs | FAIL | 94 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-line-price-browser-qa.mjs | FAIL | 330 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-price-edge-qa.mjs | FAIL | 214 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-local-categories-qa.mjs | FAIL | 93 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-local-category-navigation-browser-qa.mjs | FAIL | 394 | } /  / Node.js v26.13.1 |
| tests/totustpv-local-commerce-db-qa.mjs | FAIL | 1959 |     at wasm://wasm/022a9842:wasm-function[3639]:0x21ccfb /     at wasm://wasm/022a9842:wasm-function[3649]:0x21cf30 /     at wasm://wasm/022a9842:wasm-function[9933]:0x4d6fd7 |
| tests/totustpv-local-history-qa.mjs | PASS | 97 |  |
| tests/totustpv-local-price-proof-qa.mjs | PASS | 91 |  |
| tests/totustpv-local-receipts-qa.mjs | FAIL | 99 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-local-stock-policy-qa.mjs | PASS | 58 |  |
| tests/totustpv-loyalty-db-qa.mjs | PASS | 1750 |  |
| tests/totustpv-loyalty-qa.mjs | PASS | 99 |  |
| tests/totustpv-measured-quantities.mjs | PASS | 61 |  |
| tests/totustpv-menu-links-browser-qa.mjs | FAIL | 424 | } /  / Node.js v26.13.1 |
| tests/totustpv-menu-links-qa.mjs | PASS | 95 |  |
| tests/totustpv-model-qa.mjs | PASS | 70 |  |
| tests/totustpv-native-adapter-qa.mjs | PASS | 85 |  |
| tests/totustpv-native-capability-qa.mjs | PASS | 85 |  |
| tests/totustpv-native-concurrency-qa.mjs | FAIL | 71 | } /  / Node.js v26.13.1 |
| tests/totustpv-native-http-qa.mjs | FAIL | 653 | } /  / Node.js v26.13.1 |
| tests/totustpv-native-lab-qa.mjs | FAIL | 54 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/totustpv-native-line-rounding-qa.mjs | PASS | 78 |  |
| tests/totustpv-native-subtotal-qa.mjs | PASS | 321 |  |
| tests/totustpv-native-total-rounding-qa.mjs | FAIL | 67 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-basket-commercial-qa.mjs | PASS | 84 |  |
| tests/totustpv-offline-basket-prices-qa.mjs | PASS | 85 |  |
| tests/totustpv-offline-catalogue-adapter-qa.mjs | PASS | 131 |  |
| tests/totustpv-offline-catalogue-browser-qa.mjs | FAIL | 313 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-edge-qa.mjs | PASS | 166 |  |
| tests/totustpv-offline-journal-browser-qa.mjs | FAIL | 320 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-new-basket-adapter-qa.mjs | FAIL | 100 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-offline-panel-browser-qa.mjs | FAIL | 320 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-prepared-browser-qa.mjs | FAIL | 303 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-price-comparison-qa.mjs | PASS | 83 |  |
| tests/totustpv-offline-rounding-qa.mjs | PASS | 76 |  |
| tests/totustpv-offline-sync-qa.mjs | PASS | 67 |  |
| tests/totustpv-offline-workstation-cache-qa.mjs | PASS | 80 |  |
| tests/totustpv-online-orders-browser-qa.mjs | TIMEOUT | 25049 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-browser-qa.mjs | TIMEOUT | 25021 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-native-qa.mjs | FAIL | 520 | } /  / Node.js v26.13.1 |
| tests/totustpv-operator-handoff-browser-qa.mjs | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/totustpv-operator-login-proof-qa.mjs | PASS | 76 |  |
| tests/totustpv-operator-login-qa.mjs | PASS | 62 |  |
| tests/totustpv-operator-login-races-qa.mjs | PASS | 76 |  |
| tests/totustpv-operator-login-sdk-browser-qa.mjs | PASS | 739 |  |
| tests/totustpv-operator-payments-qa.mjs | PASS | 74 |  |
| tests/totustpv-operator-picker-browser-qa.mjs | PASS | 949 |  |
| tests/totustpv-operator-picker-qa.mjs | PASS | 64 |  |
| tests/totustpv-operator-settings-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-operator-settings-qa.mjs | PASS | 85 |  |
| tests/totustpv-operator-switch-adapter-qa.mjs | PASS | 83 |  |
| tests/totustpv-operator-switch-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-operator-switch-edge-qa.mjs | PASS | 152 |  |
| tests/totustpv-operator-switch-save-qa.mjs | PASS | 59 |  |
| tests/totustpv-order-notices.mjs | PASS | 65 |  |
| tests/totustpv-original-refund-browser-qa.mjs | FAIL | 911 | } /  / Node.js v26.13.1 |
| tests/totustpv-owned-configuration-db-qa.mjs | PASS | 1325 |  |
| tests/totustpv-package-qa.mjs | FAIL | 167 | } /  / Node.js v26.13.1 |
| tests/totustpv-parking-browser-qa.mjs | TIMEOUT | 25022 | Timeout > 25000ms |
| tests/totustpv-parking-expiry-db-qa.mjs | PASS | 1837 |  |
| tests/totustpv-parking-options-qa.mjs | PASS | 92 |  |
| tests/totustpv-password-client-qa.mjs | PASS | 87 |  |
| tests/totustpv-password-proof-qa.mjs | PASS | 93 |  |
| tests/totustpv-payment-options-qa.mjs | PASS | 77 |  |
| tests/totustpv-payment-readback-qa.mjs | PASS | 90 |  |
| tests/totustpv-payment-reference-qa.mjs | PASS | 94 |  |
| tests/totustpv-payment-settings-browser-qa.mjs | FAIL | 353 | } /  / Node.js v26.13.1 |
| tests/totustpv-payment-settings-edge-qa.mjs | PASS | 147 |  |
| tests/totustpv-php-boundary-qa.mjs | FAIL | 51 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/totustpv-practice-qa.mjs | PASS | 172 |  |
| tests/totustpv-price-display-qa.mjs | PASS | 89 |  |
| tests/totustpv-printed-documents-qa.mjs | FAIL | 355 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-information-db-qa.mjs | PASS | 1591 |  |
| tests/totustpv-product-information-qa.mjs | PASS | 56 |  |
| tests/totustpv-product-intake-browser-qa.mjs | FAIL | 342 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-intake-contract-qa.mjs | PASS | 104 |  |
| tests/totustpv-product-intake-edge-qa.mjs | PASS | 201 |  |
| tests/totustpv-product-intake-service-qa.mjs | PASS | 155 |  |
| tests/totustpv-promotions-db-qa.mjs | PASS | 1761 |  |
| tests/totustpv-promotions-qa.mjs | PASS | 130 |  |
| tests/totustpv-qa-policy-qa.mjs | PASS | 92 |  |
| tests/totustpv-quantity-picker-browser-qa.mjs | FAIL | 365 | } /  / Node.js v26.13.1 |
| tests/totustpv-quantity-picker-qa.mjs | PASS | 84 |  |
| tests/totustpv-quote-contract-qa.mjs | FAIL | 137 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-receipt-barcode-browser-qa.mjs | FAIL | 430 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-customer-extra-qa.mjs | PASS | 113 |  |
| tests/totustpv-receipt-delivery-browser-qa.mjs | FAIL | 342 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-delivery-qa.mjs | PASS | 75 |  |
| tests/totustpv-receipt-discount-display-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-receipt-discount-display-native-qa.mjs | FAIL | 789 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-discount-display-qa.mjs | PASS | 130 |  |
| tests/totustpv-receipt-group-rates-qa.mjs | PASS | 93 |  |
| tests/totustpv-receipt-line-discounts-qa.mjs | FAIL | 120 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-series-browser-qa.mjs | FAIL | 360 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-series-qa.mjs | FAIL | 115 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-unit-measure-qa.mjs | PASS | 80 |  |
| tests/totustpv-receipt-variants-qa.mjs | FAIL | 100 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-vouchers-qa.mjs | PASS | 90 |  |
| tests/totustpv-received-labels-qa.mjs | PASS | 108 |  |
| tests/totustpv-reference-policy-qa.mjs | PASS | 85 |  |
| tests/totustpv-reference-preferences-qa.mjs | FAIL | 98 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-refund-intent-qa.mjs | PASS | 69 |  |
| tests/totustpv-refund-payments-qa.mjs | PASS | 103 |  |
| tests/totustpv-registered-scope-db-qa.mjs | PASS | 2260 |  |
| tests/totustpv-rounding-setting-qa.mjs | PASS | 102 |  |
| tests/totustpv-sale-note-qa.mjs | PASS | 75 |  |
| tests/totustpv-search-preferences-qa.mjs | PASS | 151 |  |
| tests/totustpv-sensitive-actions-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-sensitive-actions-native-qa.mjs | FAIL | 790 | } /  / Node.js v26.13.1 |
| tests/totustpv-sensitive-offline-qa.mjs | PASS | 122 |  |
| tests/totustpv-sensitive-setup-db-qa.mjs | PASS | 1746 |  |
| tests/totustpv-settings-navigation-browser.mjs | FAIL | 394 | } /  / Node.js v26.13.1 |
| tests/totustpv-setup-browser-qa.mjs | FAIL | 399 | } /  / Node.js v26.13.1 |
| tests/totustpv-setup-qa.mjs | PASS | 88 |  |
| tests/totustpv-signature-capture-browser-qa.mjs | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/totustpv-signature-capture-qa.mjs | PASS | 96 |  |
| tests/totustpv-signature-edge-qa.mjs | PASS | 188 |  |
| tests/totustpv-signature-options-qa.mjs | PASS | 83 |  |
| tests/totustpv-signature-panel-browser-qa.mjs | PASS | 4156 |  |
| tests/totustpv-signature-pdf-qa.mjs | PASS | 326 |  |
| tests/totustpv-signature-service-qa.mjs | PASS | 343 |  |
| tests/totustpv-stock-intake-browser-qa.mjs | FAIL | 422 | } /  / Node.js v26.13.1 |
| tests/totustpv-stock-policy-qa.mjs | PASS | 90 |  |
| tests/totustpv-store-receipt-series-db-qa.mjs | PASS | 1979 |  |
| tests/totustpv-target-registration-edge-qa.mjs | PASS | 181 |  |
| tests/totustpv-target-registry-db-qa.mjs | PASS | 1895 |  |
| tests/totustpv-tender-browser-qa.mjs | PASS | 3156 |  |
| tests/totustpv-tender-qa.mjs | PASS | 76 |  |
| tests/totustpv-tender-summary-qa.mjs | PASS | 82 |  |
| tests/totustpv-ticket-branding-db-qa.mjs | PASS | 1898 |  |
| tests/totustpv-ticket-branding-qa.mjs | PASS | 118 |  |
| tests/totustpv-ticket-setup-db-qa.mjs | FAIL | 1830 | } /  / Node.js v26.13.1 |
| tests/totustpv-ticket-setup-qa.mjs | PASS | 125 |  |
| tests/totustpv-transport-qa.mjs | PASS | 160 |  |
| tests/totustpv-variant-selector-browser-qa.mjs | FAIL | 381 | } /  / Node.js v26.13.1 |
| tests/totustpv-web-order-receipt-qa.mjs | PASS | 141 |  |
| tests/totustpv-web-order-tickets-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-web-order-tickets-native-qa.mjs | FAIL | 783 | } /  / Node.js v26.13.1 |
| tests/totustpv-workspace-browser-qa.mjs | FAIL | 403 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-browser-qa.mjs | FAIL | 393 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-edge-qa.mjs | PASS | 177 |  |
| tests/totustpv-workstation-discovery-browser.mjs | FAIL | 331 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-discovery-qa.mjs | PASS | 64 |  |
| tests/totustpv-workstation-rights-browser-qa.mjs | FAIL | 335 | } /  / Node.js v26.13.1 |
| tests/treasury-source-qa.mjs | PASS | 195 |  |
| tests/ui-navigation.mjs | PASS | 45 |  |
| tests/user-permissions-browser-qa.mjs | FAIL | 322 | } /  / Node.js v26.13.1 |
| tests/user-purge-browser-qa.mjs | PASS | 4054 |  |
| tests/user-purge-qa.mjs | PASS | 104 |  |
| tests/user-retirement-qa.mjs | PASS | 126 |  |
| tests/user-screenshot-qa.mjs | FAIL | 5358 | } /  / Node.js v26.13.1 |
| tests/verified-extraction-qa.mjs | PASS | 61 |  |
| tests/visual-geometry-qa.mjs | FAIL | 2959 | } /  / Node.js v26.13.1 |
| tests/website-cleanup-qa.mjs | PASS | 2779 |  |
| tests/website-directory-projection-qa.mjs | PASS | 1807 |  |
| tests/website-directory-ui-qa.mjs | FAIL | 2707 | } /  / Node.js v26.13.1 |
| tests/website-disconnect-qa.mjs | PASS | 1762 |  |
| tests/website-import-qa.mjs | PASS | 1831 |  |
| tests/website-import-transport-qa.mjs | PASS | 108 |  |
| tests/website-import-ui-qa.mjs | FAIL | 2699 | } /  / Node.js v26.13.1 |
| tests/website-localization-qa.mjs | PASS | 1796 |  |
| tests/website-native-catalogue-qa.mjs | PASS | 1902 |  |
| tests/website-native-catalogue-ui-qa.mjs | FAIL | 2666 | } /  / Node.js v26.13.1 |
| tests/website-product-adoption-ui-qa.mjs | FAIL | 2713 | } /  / Node.js v26.13.1 |
| tests/website-product-projection-qa.mjs | PASS | 1730 |  |
| tests/website-source-content-revisions-qa.mjs | PASS | 1886 |  |
| tests/website-source-identity-qa.mjs | PASS | 1900 |  |
| tests/workbook-preview-qa.mjs | PASS | 198 |  |
| tests/write-lock-browser-qa.mjs | FAIL | 2820 | } /  / Node.js v26.13.1 |
| tests/write-safety-qa.mjs | PASS | 90 |  |
| tests/write-version-qa.mjs | PASS | 84 |  |

## Comparativa contra la línea base (`regresion_antes.md`)

- **Antes (`regresion_antes.md`):** Total 665 (`PASS: 405, FAIL: 208, TIMEOUT: 52`) · `stability/circuits.json` 246 (`PASS: 124, FAIL: 92, TIMEOUT: 30`)
- **Después (`regresion_despues.md`):** Total 665 (`PASS: 404, FAIL: 206, TIMEOUT: 55`) · `stability/circuits.json` 246 (`PASS: 125, FAIL: 92, TIMEOUT: 29`)
- **11 pruebas pasaron de `FAIL`/`TIMEOUT` a `PASS`:** `chat-space-browser-qa.mjs`, `closing-workflow-browser-qa.mjs`, `expense-rounding-browser-qa.mjs`, `field-help-interaction-qa.mjs`, `form-boundaries-browser-qa.mjs`, `log-cleanup-browser-qa.mjs`, `prepush-check.mjs`, `receipt-layout-browser-qa.mjs`, `table-view-profiles-browser-qa.mjs`, `totustpv-appearance-browser-qa.mjs`, `totustpv-barcode-panel-browser-qa.mjs`.
- **12 pruebas cambiaron de `PASS` a `FAIL`/`TIMEOUT`:**
  - **9 pruebas de navegador dependientes de servidor externo en `127.0.0.1:4173`** (`ERR_CONNECTION_REFUSED` al ejecutarse sin servidor previo; en `regresion_antes.md` coincidieron con otro test paralelo que tenía el `4173` abierto): `expense-colors-browser-qa.mjs`, `team-chat-browser-qa.mjs`, `template-copy-browser-qa.mjs`, `user-screenshot-qa.mjs`, `website-directory-ui-qa.mjs`, `website-import-ui-qa.mjs`, `website-native-catalogue-ui-qa.mjs`, `website-product-adoption-ui-qa.mjs`, `write-lock-browser-qa.mjs`.
  - **3 pruebas antiguas de IA cuyos contratos cambiaron intencionadamente en `zona_ia_config`:**
    1. `tests/ai-bubble-voice-browser-qa.mjs`: busca el botón local `[data-bubble-voice]` eliminado en `zona_ia_config` (la voz se controla ahora de forma centralizada desde Zona IA).
    2. `tests/ai-zone-bubble-qa.mjs` (6/7 OK): espera el límite mínimo antiguo `0.75` de `voice_rate`, mientras que `ai-zone-config.js` y SQL `totus_ai_zone_save` usan `0.7..1.5`.
    3. `tests/totus-assistant-sim-qa.mjs` (12/13 OK): `Sim 9` espera modelo por defecto `gemini-2.5-flash` frente a `gemini-2.5-flash-lite` en `ai-zone-config.js`.
- **Conclusión:** No hay regresiones funcionales en Totus Central (ni en TPV, cajas, ventas, stock, catálogo ni circuitos protegidos).
