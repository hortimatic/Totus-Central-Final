# Regresión Totus Central Final

- Inicio: 2026-12-08T19:35:34.493Z
- Fin: 2026-12-08T19:41:01.016Z
- Node: v26.13.1
- Total archivos ejecutados: 665
- Resumen general: PASS=405, FAIL=208, TIMEOUT=52, MISSING=0
- Resumen `stability/circuits.json` (246 archivos): PASS=124, FAIL=92, TIMEOUT=30, MISSING=0

## Resultados de `stability/circuits.json`

| Archivo | Circuitos | Estado | Duración (ms) | Nota |
|---|---|---|---|---|
| tests/access-recovery-browser-qa.mjs | access | PASS | 10117 |  |
| tests/account-document-page-qa.mjs | shared-interface-controls | PASS | 68 |  |
| tests/account-workspace-browser-qa.mjs | appearance, shared-interface-controls | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/agent-access-qa.mjs | conventional-assistant | PASS | 153 |  |
| tests/agent-delivery-qa.mjs | totustpv-central-cash | PASS | 122 |  |
| tests/api-manager-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/api-settings-browser-qa.mjs | shared-interface-controls | FAIL | 449 | } /  / Node.js v26.13.1 |
| tests/appearance-element-colors-browser-qa.mjs | appearance | PASS | 1744 |  |
| tests/application-cors-qa.mjs | application-origin | PASS | 149 |  |
| tests/assistant-attachments.mjs | conventional-assistant | PASS | 183 |  |
| tests/assistant-chat.mjs | conventional-assistant | PASS | 178 |  |
| tests/assistant-operations.mjs | conventional-assistant | PASS | 282 |  |
| tests/assistant-own-auth.mjs | conventional-assistant | PASS | 225 |  |
| tests/assistant-product-vision.mjs | assistant-product-vision | PASS | 2950 |  |
| tests/backup-qa.mjs | storage | PASS | 7432 |  |
| tests/billing-submenus-qa.mjs | totustpv-billing-bridge | FAIL | 2622 | } /  / Node.js v26.13.1 |
| tests/bootstrap-preload-browser-qa.mjs | access | FAIL | 1966 | } /  / Node.js v26.13.1 |
| tests/business-write-browser-qa.mjs | finance | PASS | 3662 |  |
| tests/catalog-offer-batch-browser-qa.mjs | products | TIMEOUT | 25041 | Timeout > 25000ms |
| tests/catalog-offer-batch-qa.mjs | products | PASS | 136 |  |
| tests/catalog-price-batch-browser-qa.mjs | products | FAIL | 521 | } /  / Node.js v26.13.1 |
| tests/catalog-price-batch-qa.mjs | products | FAIL | 159 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/chat-integral-browser-qa.mjs | chat | PASS | 5812 |  |
| tests/closing-integral-browser-qa.mjs | finance | TIMEOUT | 25047 | Timeout > 25000ms |
| tests/codex-own-auth.mjs | conventional-assistant | PASS | 168 |  |
| tests/combined-customers-browser-qa.mjs | directories | TIMEOUT | 25045 | Timeout > 25000ms |
| tests/configuration-journeys-browser-qa.mjs | shared-interface-controls | FAIL | 4882 | } /  / Node.js v26.13.1 |
| tests/contact-address-browser-qa.mjs | directories | FAIL | 696 | } /  / Node.js v26.13.1 |
| tests/contact-directory-browser-qa.mjs | directories, shared-interface-controls | FAIL | 569 | } /  / Node.js v26.13.1 |
| tests/contact-directory-speed-browser-qa.mjs | directories | FAIL | 348 | } /  / Node.js v26.13.1 |
| tests/csv-cell-qa.mjs | totustpv-central-cash | PASS | 91 |  |
| tests/dashboard-report-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25045 | Timeout > 25000ms |
| tests/dashboard-report-qa.mjs | home | PASS | 180 |  |
| tests/document-upload-browser-qa.mjs | storage | FAIL | 336 | } /  / Node.js v26.13.1 |
| tests/entry-assets-cache-browser-qa.mjs | shared-interface-controls | FAIL | 1742 | } /  / Node.js v26.13.1 |
| tests/form-drafts-qa.mjs | finance | FAIL | 2832 | } /  / Node.js v26.13.1 |
| tests/header-online-orders-browser-qa.mjs | home, totustpv-shared-online-orders | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/header-tools-browser-qa.mjs | home, totustpv-shared-online-orders | FAIL | 506 | } /  / Node.js v26.13.1 |
| tests/home-commercial-calendar-browser-qa.mjs | home, shared-interface-controls | FAIL | 645 | } /  / Node.js v26.13.1 |
| tests/home-commercial-calendar-qa.mjs | home | FAIL | 200 |     operator: 'match', /     diff: 'simple' /   } |
| tests/home-navigation-draft-browser-qa.mjs | home | FAIL | 562 | } /  / Node.js v26.13.1 |
| tests/home-order-enrichment-qa.mjs | home | FAIL | 90 |     at async file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/home-order-enrichment-qa.mjs:7:1 /  / Node.js v26.13.1 |
| tests/home-widgets-actions-browser-qa.mjs | home | FAIL | 430 | } /  / Node.js v26.13.1 |
| tests/home-widgets-integration-browser-qa.mjs | home | FAIL | 449 | } /  / Node.js v26.13.1 |
| tests/interface-consistency-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/layout-audit.mjs | shared-interface-controls | FAIL | 18924 | } /  / Node.js v26.13.1 |
| tests/modal-geometry-qa.mjs | shared-interface-controls | TIMEOUT | 25041 | Timeout > 25000ms |
| tests/module-navigation-browser-qa.mjs | access, totustpv-menu-links | TIMEOUT | 25046 | Timeout > 25000ms |
| tests/module-navigation-qa.mjs | access | FAIL | 76 | } /  / Node.js v26.13.1 |
| tests/prestashop-automation-qa.mjs | totustpv-shared-online-orders | PASS | 121 |  |
| tests/prestashop-automations-browser-qa.mjs | automation | FAIL | 116 | } /  / Node.js v26.13.1 |
| tests/prestashop-orders-table-browser-qa.mjs | sales, shared-interface-controls | FAIL | 124 | } /  / Node.js v26.13.1 |
| tests/prestashop-payment-filter-browser-qa.mjs | sales | FAIL | 119 | } /  / Node.js v26.13.1 |
| tests/pricing-connected-browser-qa.mjs | products, shared-interface-controls | FAIL | 417 | } /  / Node.js v26.13.1 |
| tests/pricing-directory-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25026 | Timeout > 25000ms |
| tests/pricing-integral-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25038 | Timeout > 25000ms |
| tests/pricing-taxonomy-layout-qa.mjs | shared-interface-controls | FAIL | 2837 | } /  / Node.js v26.13.1 |
| tests/pricing-variants-browser-qa.mjs | shared-interface-controls | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/product-stock-summary-qa.mjs | products | PASS | 67 |  |
| tests/productos-copy-complete-browser-qa.mjs | products | FAIL | 102 | } /  / Node.js v26.13.1 |
| tests/productos-copy-upload-browser-qa.mjs | products | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/productos-create-qa.mjs | conventional-assistant | PASS | 195 |  |
| tests/productos-direct-save-browser-qa.mjs | products | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/productos-dirty-state-qa.mjs | products | PASS | 91 |  |
| tests/productos-movements-browser-qa.mjs | products | FAIL | 118 | } /  / Node.js v26.13.1 |
| tests/productos-movements-qa.mjs | products | FAIL | 144 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/productos-relations-browser-qa.mjs | products | FAIL | 124 | } /  / Node.js v26.13.1 |
| tests/productos-request-qa.mjs | conventional-assistant | PASS | 88 |  |
| tests/productos-table-browser-qa.mjs | shared-interface-controls | FAIL | 98 | } /  / Node.js v26.13.1 |
| tests/productos-table-layout-browser-qa.mjs | shared-interface-controls | FAIL | 119 | } /  / Node.js v26.13.1 |
| tests/productos-ui-browser-qa.mjs | products, shared-interface-controls | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/productos-write-qa.mjs | conventional-assistant | PASS | 155 |  |
| tests/profile-directory-qa.mjs | access | PASS | 57 |  |
| tests/read-pool-qa.mjs | products | PASS | 74 |  |
| tests/release-notice-browser-qa.mjs | access | FAIL | 384 | } /  / Node.js v26.13.1 |
| tests/responsive-controls-browser-qa.mjs | shared-interface-controls | FAIL | 2354 | } /  / Node.js v26.13.1 |
| tests/session-startup-browser-qa.mjs | access | FAIL | 10078 | } /  / Node.js v26.13.1 |
| tests/shared-table-controls-browser-qa.mjs | shared-interface-controls | FAIL | 1896 | } /  / Node.js v26.13.1 |
| tests/stability-gate-qa.mjs | stability-tooling | PASS | 143 |  |
| tests/stability-runner-server-qa.mjs | stability-tooling | PASS | 145 |  |
| tests/startup-scoped-browser-qa.mjs | access | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/stitch-design-browser-qa.mjs | totustpv-central-cash | FAIL | 1020 | } /  / Node.js v26.13.1 |
| tests/stock-rules-browser-qa.mjs | receipts | FAIL | 243 | } /  / Node.js v26.13.1 |
| tests/stock-workflow-qa.mjs | receipts, conventional-assistant | PASS | 60 |  |
| tests/storage-live-qa.mjs | storage | FAIL | 2093 | } /  / Node.js v26.13.1 |
| tests/storage-organization-qa.mjs | storage | FAIL | 3177 | } /  / Node.js v26.13.1 |
| tests/storage-planning-qa.mjs | storage | PASS | 65 |  |
| tests/store-drawers-qa.mjs | finance | TIMEOUT | 25022 | Timeout > 25000ms |
| tests/subtab-walk-qa.mjs | shared-interface-controls | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/tasks-browser-qa.mjs | shared-interface-controls | PASS | 3675 |  |
| tests/team-chat-browser-qa.mjs | shared-interface-controls | PASS | 9141 |  |
| tests/totustpv-access-batch-browser-qa.mjs | totustpv-foundation | PASS | 3555 |  |
| tests/totustpv-access-batch-controller-qa.mjs | totustpv-foundation | PASS | 91 |  |
| tests/totustpv-action-approval-edge-qa.mjs | totustpv-foundation | PASS | 162 |  |
| tests/totustpv-appearance-browser-qa.mjs | totustpv-profile-appearance | FAIL | 8333 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-capture-qa.mjs | totustpv-barcodes | PASS | 86 |  |
| tests/totustpv-barcode-edge-qa.mjs | totustpv-barcodes | PASS | 222 |  |
| tests/totustpv-barcode-label-print-native-qa.mjs | totustpv-barcodes | FAIL | 570 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-labels-qa.mjs | totustpv-barcodes | PASS | 73 |  |
| tests/totustpv-barcode-native-qa.mjs | totustpv-barcodes | FAIL | 65 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-options-qa.mjs | totustpv-barcodes | PASS | 91 |  |
| tests/totustpv-barcode-panel-browser-qa.mjs | totustpv-barcodes | FAIL | 291 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-panel-qa.mjs | totustpv-barcodes | PASS | 82 |  |
| tests/totustpv-barcode-receipt-qa.mjs | totustpv-barcodes | PASS | 69 |  |
| tests/totustpv-barcode-service-qa.mjs | totustpv-barcodes | PASS | 80 |  |
| tests/totustpv-billing-app-browser-qa.mjs | totustpv-billing-bridge | FAIL | 368 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-browser-qa.mjs | totustpv-billing-bridge | FAIL | 423 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-db-qa.mjs | totustpv-billing-bridge | PASS | 1647 |  |
| tests/totustpv-billing-edge-qa.mjs | totustpv-billing-bridge | PASS | 208 |  |
| tests/totustpv-billing-service-qa.mjs | totustpv-billing-bridge | PASS | 93 |  |
| tests/totustpv-budget-adapter-qa.mjs | totustpv-foundation | PASS | 106 |  |
| tests/totustpv-budget-browser-qa.mjs | totustpv-foundation | FAIL | 345 | } /  / Node.js v26.13.1 |
| tests/totustpv-budget-contract-qa.mjs | totustpv-foundation | PASS | 94 |  |
| tests/totustpv-budget-document-qa.mjs | totustpv-foundation | PASS | 105 |  |
| tests/totustpv-budget-presentation-browser-qa.mjs | totustpv-foundation | PASS | 1757 |  |
| tests/totustpv-budget-presentation-qa.mjs | totustpv-foundation | PASS | 116 |  |
| tests/totustpv-budget-settings-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/totustpv-budget-settings-native-qa.mjs | totustpv-foundation | FAIL | 616 | } /  / Node.js v26.13.1 |
| tests/totustpv-cart-qa.mjs | totustpv-foundation | PASS | 76 |  |
| tests/totustpv-cash-counting-browser-qa.mjs | totustpv-foundation | FAIL | 291 | } /  / Node.js v26.13.1 |
| tests/totustpv-cash-counting-qa.mjs | totustpv-foundation | PASS | 83 |  |
| tests/totustpv-cash-visibility-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25033 | Timeout > 25000ms |
| tests/totustpv-cash-visibility-qa.mjs | totustpv-foundation | PASS | 70 |  |
| tests/totustpv-catalogue-background-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 213 |  |
| tests/totustpv-catalogue-preferences-qa.mjs | totustpv-foundation | PASS | 109 |  |
| tests/totustpv-catalogue-table-browser-qa.mjs | totustpv-foundation | FAIL | 338 | } /  / Node.js v26.13.1 |
| tests/totustpv-category-contract-qa.mjs | totustpv-foundation | PASS | 91 |  |
| tests/totustpv-category-service-qa.mjs | totustpv-foundation | PASS | 80 |  |
| tests/totustpv-central-adapter-qa.mjs | totustpv-disabled-stock, totustpv-foundation, totustpv-offline-new-basket, totustpv-original-refund-payments | PASS | 104 |  |
| tests/totustpv-central-browser-qa.mjs | totustpv-foundation, totustpv-shared-online-orders | TIMEOUT | 25024 | Timeout > 25000ms |
| tests/totustpv-central-cash-app-browser-qa.mjs | totustpv-central-cash | FAIL | 407 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-browser-qa.mjs | totustpv-central-cash | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-qa.mjs | totustpv-central-cash | PASS | 238 |  |
| tests/totustpv-central-qa.mjs | totustpv-foundation | PASS | 122 |  |
| tests/totustpv-checkout-qa.mjs | totustpv-foundation | PASS | 87 |  |
| tests/totustpv-commercial-quote-qa.mjs | totustpv-foundation | PASS | 133 |  |
| tests/totustpv-configuration-reader-qa.mjs | totustpv-foundation | PASS | 84 |  |
| tests/totustpv-customer-display-browser-qa.mjs | totustpv-foundation | FAIL | 301 | } /  / Node.js v26.13.1 |
| tests/totustpv-customer-display-qa.mjs | totustpv-foundation | PASS | 71 |  |
| tests/totustpv-disabled-stock-browser-qa.mjs | totustpv-disabled-stock | FAIL | 377 | } /  / Node.js v26.13.1 |
| tests/totustpv-disabled-stock-qa.mjs | totustpv-disabled-stock | PASS | 174 |  |
| tests/totustpv-edge-qa.mjs | totustpv-foundation | PASS | 211 |  |
| tests/totustpv-gift-discounts-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-gift-discounts-native-qa.mjs | totustpv-foundation | FAIL | 730 | } /  / Node.js v26.13.1 |
| tests/totustpv-gift-discounts-qa.mjs | totustpv-foundation | PASS | 131 |  |
| tests/totustpv-http-client-qa.mjs | totustpv-foundation | PASS | 93 |  |
| tests/totustpv-inventory-qa.mjs | totustpv-foundation | PASS | 65 |  |
| tests/totustpv-journal-db-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-central-cash, totustpv-foundation, totustpv-menu-links, totustpv-return-policy, totustpv-document-signatures, totustpv-original-refund-payments | FAIL | 3658 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-browser-qa.mjs | totustpv-foundation | FAIL | 281 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-qa.mjs | totustpv-foundation | PASS | 76 |  |
| tests/totustpv-line-options-qa.mjs | totustpv-foundation | FAIL | 84 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-line-price-browser-qa.mjs | totustpv-foundation | FAIL | 327 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-price-edge-qa.mjs | totustpv-foundation | FAIL | 197 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-menu-links-browser-qa.mjs | totustpv-menu-links, totustpv-return-policy, totustpv-original-refund-payments | FAIL | 349 | } /  / Node.js v26.13.1 |
| tests/totustpv-menu-links-qa.mjs | totustpv-menu-links | PASS | 99 |  |
| tests/totustpv-model-qa.mjs | totustpv-foundation | PASS | 88 |  |
| tests/totustpv-native-adapter-qa.mjs | totustpv-foundation | PASS | 100 |  |
| tests/totustpv-native-capability-qa.mjs | totustpv-foundation | PASS | 83 |  |
| tests/totustpv-native-http-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-return-policy, totustpv-tender-summary | FAIL | 557 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-basket-commercial-qa.mjs | totustpv-offline-new-basket | PASS | 88 |  |
| tests/totustpv-offline-catalogue-adapter-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 114 |  |
| tests/totustpv-offline-catalogue-browser-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | FAIL | 270 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-edge-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 131 |  |
| tests/totustpv-offline-journal-browser-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation, totustpv-offline-new-basket | FAIL | 287 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-new-basket-adapter-qa.mjs | totustpv-offline-new-basket | FAIL | 87 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-offline-panel-browser-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | FAIL | 285 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-prepared-browser-qa.mjs | totustpv-offline-new-basket | FAIL | 283 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-price-comparison-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 67 |  |
| tests/totustpv-offline-sync-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-foundation | PASS | 89 |  |
| tests/totustpv-offline-workstation-cache-qa.mjs | totustpv-offline-new-basket | PASS | 93 |  |
| tests/totustpv-online-orders-browser-qa.mjs | totustpv-shared-online-orders | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25030 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-native-qa.mjs | totustpv-foundation | FAIL | 492 | } /  / Node.js v26.13.1 |
| tests/totustpv-operator-handoff-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-operator-login-proof-qa.mjs | totustpv-foundation | PASS | 86 |  |
| tests/totustpv-operator-login-qa.mjs | totustpv-foundation | PASS | 55 |  |
| tests/totustpv-operator-login-races-qa.mjs | totustpv-foundation | PASS | 67 |  |
| tests/totustpv-operator-login-sdk-browser-qa.mjs | totustpv-foundation | PASS | 635 |  |
| tests/totustpv-operator-payments-qa.mjs | totustpv-foundation | PASS | 71 |  |
| tests/totustpv-operator-picker-browser-qa.mjs | totustpv-foundation | PASS | 866 |  |
| tests/totustpv-operator-picker-qa.mjs | totustpv-foundation | PASS | 82 |  |
| tests/totustpv-operator-settings-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25048 | Timeout > 25000ms |
| tests/totustpv-operator-settings-qa.mjs | totustpv-foundation | PASS | 61 |  |
| tests/totustpv-operator-switch-adapter-qa.mjs | totustpv-foundation | PASS | 79 |  |
| tests/totustpv-operator-switch-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-operator-switch-edge-qa.mjs | totustpv-foundation | PASS | 132 |  |
| tests/totustpv-original-refund-browser-qa.mjs | totustpv-original-refund-payments | FAIL | 792 | } /  / Node.js v26.13.1 |
| tests/totustpv-package-qa.mjs | totustpv-barcodes | FAIL | 183 | } /  / Node.js v26.13.1 |
| tests/totustpv-parking-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/totustpv-parking-expiry-db-qa.mjs | totustpv-foundation | PASS | 1822 |  |
| tests/totustpv-parking-options-qa.mjs | totustpv-foundation | PASS | 103 |  |
| tests/totustpv-password-client-qa.mjs | totustpv-foundation | PASS | 84 |  |
| tests/totustpv-password-proof-qa.mjs | totustpv-foundation | PASS | 88 |  |
| tests/totustpv-payment-readback-qa.mjs | totustpv-foundation | PASS | 76 |  |
| tests/totustpv-payment-settings-browser-qa.mjs | totustpv-foundation | FAIL | 386 | } /  / Node.js v26.13.1 |
| tests/totustpv-php-boundary-qa.mjs | totustpv-barcodes, totustpv-disabled-stock, totustpv-native-boundary | FAIL | 58 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/totustpv-practice-qa.mjs | totustpv-foundation | PASS | 192 |  |
| tests/totustpv-price-display-qa.mjs | totustpv-foundation | PASS | 97 |  |
| tests/totustpv-printed-documents-qa.mjs | totustpv-central-cash, totustpv-foundation | FAIL | 344 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-intake-browser-qa.mjs | totustpv-foundation | FAIL | 360 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-intake-contract-qa.mjs | totustpv-foundation | PASS | 79 |  |
| tests/totustpv-product-intake-edge-qa.mjs | totustpv-disabled-stock, totustpv-foundation | PASS | 161 |  |
| tests/totustpv-product-intake-service-qa.mjs | totustpv-foundation | PASS | 148 |  |
| tests/totustpv-qa-policy-qa.mjs | totustpv-foundation | PASS | 100 |  |
| tests/totustpv-quantity-picker-browser-qa.mjs | totustpv-foundation | FAIL | 299 | } /  / Node.js v26.13.1 |
| tests/totustpv-quantity-picker-qa.mjs | totustpv-foundation | PASS | 75 |  |
| tests/totustpv-quote-contract-qa.mjs | totustpv-foundation | FAIL | 95 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-receipt-barcode-browser-qa.mjs | totustpv-foundation | FAIL | 352 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-discount-display-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-receipt-discount-display-native-qa.mjs | totustpv-foundation | FAIL | 596 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-discount-display-qa.mjs | totustpv-foundation | PASS | 83 |  |
| tests/totustpv-receipt-group-rates-qa.mjs | totustpv-foundation | PASS | 63 |  |
| tests/totustpv-receipt-line-discounts-qa.mjs | totustpv-foundation | FAIL | 82 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-series-browser-qa.mjs | totustpv-foundation | FAIL | 295 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-series-qa.mjs | totustpv-foundation | FAIL | 92 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-refund-intent-qa.mjs | totustpv-foundation, totustpv-return-policy, totustpv-original-refund-payments | PASS | 60 |  |
| tests/totustpv-refund-payments-qa.mjs | totustpv-original-refund-payments | PASS | 82 |  |
| tests/totustpv-sale-note-qa.mjs | totustpv-foundation | PASS | 63 |  |
| tests/totustpv-search-preferences-qa.mjs | totustpv-disabled-stock, totustpv-foundation | PASS | 104 |  |
| tests/totustpv-sensitive-actions-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-sensitive-actions-native-qa.mjs | totustpv-foundation | FAIL | 588 | } /  / Node.js v26.13.1 |
| tests/totustpv-sensitive-offline-qa.mjs | totustpv-foundation | PASS | 87 |  |
| tests/totustpv-setup-browser-qa.mjs | totustpv-foundation | FAIL | 341 | } /  / Node.js v26.13.1 |
| tests/totustpv-setup-qa.mjs | totustpv-foundation | PASS | 106 |  |
| tests/totustpv-signature-capture-browser-qa.mjs | totustpv-document-signatures | FAIL | 419 | } /  / Node.js v26.13.1 |
| tests/totustpv-signature-capture-qa.mjs | totustpv-document-signatures | PASS | 86 |  |
| tests/totustpv-signature-edge-qa.mjs | totustpv-document-signatures | PASS | 198 |  |
| tests/totustpv-signature-options-qa.mjs | totustpv-document-signatures | PASS | 161 |  |
| tests/totustpv-signature-panel-browser-qa.mjs | totustpv-document-signatures | PASS | 5032 |  |
| tests/totustpv-signature-pdf-qa.mjs | totustpv-document-signatures | PASS | 632 |  |
| tests/totustpv-signature-service-qa.mjs | totustpv-document-signatures | PASS | 694 |  |
| tests/totustpv-stock-intake-browser-qa.mjs | totustpv-disabled-stock, totustpv-foundation | FAIL | 503 | } /  / Node.js v26.13.1 |
| tests/totustpv-stock-policy-qa.mjs | totustpv-foundation | PASS | 105 |  |
| tests/totustpv-tender-browser-qa.mjs | totustpv-foundation | PASS | 3236 |  |
| tests/totustpv-tender-qa.mjs | totustpv-foundation, totustpv-tender-summary | PASS | 106 |  |
| tests/totustpv-tender-summary-qa.mjs | totustpv-tender-summary | PASS | 96 |  |
| tests/totustpv-transport-qa.mjs | totustpv-disabled-stock, totustpv-foundation | PASS | 126 |  |
| tests/totustpv-variant-selector-browser-qa.mjs | totustpv-foundation | FAIL | 329 | } /  / Node.js v26.13.1 |
| tests/totustpv-web-order-receipt-qa.mjs | totustpv-foundation | PASS | 116 |  |
| tests/totustpv-web-order-tickets-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-web-order-tickets-native-qa.mjs | totustpv-foundation | FAIL | 630 | } /  / Node.js v26.13.1 |
| tests/totustpv-workspace-browser-qa.mjs | totustpv-disabled-stock, totustpv-foundation, totustpv-offline-new-basket, totustpv-menu-links, totustpv-return-policy, totustpv-tender-summary, totustpv-profile-appearance | FAIL | 334 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-browser-qa.mjs | totustpv-foundation | FAIL | 293 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-edge-qa.mjs | totustpv-foundation | PASS | 142 |  |
| tests/totustpv-workstation-rights-browser-qa.mjs | totustpv-foundation | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/write-safety-qa.mjs | conventional-assistant | PASS | 60 |  |

## Todos los archivos de `tests/` (665)

| Archivo | Estado | Duración (ms) | Nota |
|---|---|---|---|
| tests/access-recovery-browser-qa.mjs | PASS | 10117 |  |
| tests/account-document-page-qa.mjs | PASS | 68 |  |
| tests/account-profile-browser-qa.mjs | FAIL | 396 | } /  / Node.js v26.13.1 |
| tests/account-profile-qa.mjs | PASS | 109 |  |
| tests/account-workspace-browser-qa.mjs | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/action-inventory-qa.mjs | PASS | 84 |  |
| tests/admin-submenus-qa.mjs | TIMEOUT | 25033 | Timeout > 25000ms |
| tests/agent-access-browser-qa.mjs | PASS | 1556 |  |
| tests/agent-access-qa.mjs | PASS | 153 |  |
| tests/agent-conversation-qa.mjs | PASS | 98 |  |
| tests/agent-delivery-qa.mjs | PASS | 122 |  |
| tests/agent-workbooks-qa.mjs | PASS | 385 |  |
| tests/ai-bubble-voice-browser-qa.mjs | PASS | 10029 |  |
| tests/ai-file-response-qa.mjs | FAIL | 239 | } /  / Node.js v26.13.1 |
| tests/ai-zone-bubble-qa.mjs | PASS | 127 |  |
| tests/ambiguous-write-browser-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/annual-package-browser-qa.mjs | FAIL | 3745 | } /  / Node.js v26.13.1 |
| tests/annual-package-consistency-qa.mjs | PASS | 128 |  |
| tests/annual-stress-qa.mjs | PASS | 374 |  |
| tests/api-integrity-qa.mjs | PASS | 347 |  |
| tests/api-manager-browser-qa.mjs | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/api-provider-qa.mjs | FAIL | 213 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/api-service-qa.mjs | PASS | 268 |  |
| tests/api-settings-browser-qa.mjs | FAIL | 449 | } /  / Node.js v26.13.1 |
| tests/api-transport-qa.mjs | PASS | 163 |  |
| tests/appearance-browser-qa.mjs | TIMEOUT | 25048 | Timeout > 25000ms |
| tests/appearance-element-colors-browser-qa.mjs | PASS | 1744 |  |
| tests/appearance-panels-browser-qa.mjs | FAIL | 19059 | } /  / Node.js v26.13.1 |
| tests/appearance-pending-browser-qa.mjs | FAIL | 2708 | } /  / Node.js v26.13.1 |
| tests/appearance-qa.mjs | FAIL | 84 | } /  / Node.js v26.13.1 |
| tests/appearance-style-share-qa.mjs | PASS | 65 |  |
| tests/appearance-tools-browser-qa.mjs | FAIL | 2813 | } /  / Node.js v26.13.1 |
| tests/appearance-tools-qa.mjs | PASS | 93 |  |
| tests/application-cors-qa.mjs | PASS | 149 |  |
| tests/archive-documents-qa.mjs | PASS | 169 |  |
| tests/assistant-attachments.mjs | PASS | 183 |  |
| tests/assistant-chat.mjs | PASS | 178 |  |
| tests/assistant-expense-view.mjs | PASS | 104 |  |
| tests/assistant-operations.mjs | PASS | 282 |  |
| tests/assistant-own-auth.mjs | PASS | 225 |  |
| tests/assistant-product-vision.mjs | PASS | 2950 |  |
| tests/attachment-integrity-qa.mjs | FAIL | 3220 | } /  / Node.js v26.13.1 |
| tests/audit-lazy-browser-qa.mjs | FAIL | 2680 | } /  / Node.js v26.13.1 |
| tests/audit-loading-qa.mjs | FAIL | 90 | } /  / Node.js v26.13.1 |
| tests/audit-register-browser-qa.mjs | FAIL | 2656 | } /  / Node.js v26.13.1 |
| tests/audit-register-qa.mjs | PASS | 460 |  |
| tests/backup-bootstrap-qa.mjs | PASS | 74 |  |
| tests/backup-manual-sync-qa.mjs | PASS | 133 |  |
| tests/backup-part-retirement-qa.mjs | PASS | 129 |  |
| tests/backup-qa.mjs | PASS | 7432 |  |
| tests/backup-rate-limit-qa.mjs | PASS | 52 |  |
| tests/backup-retention-qa.mjs | PASS | 53 |  |
| tests/backup-schedule-layout-qa.mjs | TIMEOUT | 25042 | Timeout > 25000ms |
| tests/backup-source-links-qa.mjs | PASS | 90 |  |
| tests/backup-transport-qa.mjs | PASS | 173 |  |
| tests/billing-submenus-qa.mjs | FAIL | 2622 | } /  / Node.js v26.13.1 |
| tests/bootstrap-preload-browser-qa.mjs | FAIL | 1966 | } /  / Node.js v26.13.1 |
| tests/browser-qa.mjs | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/business-write-browser-qa.mjs | PASS | 3662 |  |
| tests/business-write-qa.mjs | PASS | 84 |  |
| tests/cash-discrepancy-qa.mjs | PASS | 76 |  |
| tests/catalog-offer-batch-browser-qa.mjs | TIMEOUT | 25041 | Timeout > 25000ms |
| tests/catalog-offer-batch-qa.mjs | PASS | 136 |  |
| tests/catalog-price-batch-browser-qa.mjs | FAIL | 521 | } /  / Node.js v26.13.1 |
| tests/catalog-price-batch-qa.mjs | FAIL | 159 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/catalog-quality-qa.mjs | PASS | 172 |  |
| tests/catalogue-inactive-language-qa.mjs | PASS | 197 |  |
| tests/catalogue-workspaces-browser-qa.mjs | FAIL | 129 | } /  / Node.js v26.13.1 |
| tests/catalogue-workspaces-resilience-browser-qa.mjs | FAIL | 491 | } /  / Node.js v26.13.1 |
| tests/central-attribute-session-qa.mjs | PASS | 92 |  |
| tests/central-attributes-qa.mjs | PASS | 2363 |  |
| tests/central-directories-workspace-qa.mjs | FAIL | 459 | } /  / Node.js v26.13.1 |
| tests/central-pricing-workspace-qa.mjs | FAIL | 2751 | } /  / Node.js v26.13.1 |
| tests/central-product-adapter-qa.mjs | PASS | 282 |  |
| tests/central-product-copy-plan-qa.mjs | PASS | 72 |  |
| tests/central-product-copy-qa.mjs | PASS | 2011 |  |
| tests/central-product-copy-ui-qa.mjs | FAIL | 2735 | } /  / Node.js v26.13.1 |
| tests/central-product-edit-qa.mjs | PASS | 84 |  |
| tests/central-product-editor-session-qa.mjs | PASS | 83 |  |
| tests/central-product-resources-qa.mjs | PASS | 2212 |  |
| tests/central-product-sync-client-qa.mjs | PASS | 74 |  |
| tests/central-product-sync-controls-qa.mjs | PASS | 2291 |  |
| tests/central-product-sync-plan-qa.mjs | PASS | 236 |  |
| tests/central-product-sync-queue-qa.mjs | PASS | 2376 |  |
| tests/central-product-variant-prices-qa.mjs | PASS | 86 |  |
| tests/central-products-workspace-qa.mjs | FAIL | 2838 | } /  / Node.js v26.13.1 |
| tests/central-sales-margin-qa.mjs | PASS | 86 |  |
| tests/central-sales-workspace-qa.mjs | FAIL | 2823 | } /  / Node.js v26.13.1 |
| tests/central-specific-prices-qa.mjs | PASS | 177 |  |
| tests/central-store-data-qa.mjs | PASS | 57 |  |
| tests/central-store-product-view-qa.mjs | FAIL | 2677 | } /  / Node.js v26.13.1 |
| tests/chat-ai-target-browser-qa.mjs | PASS | 1270 |  |
| tests/chat-alerts-browser-qa.mjs | PASS | 2563 |  |
| tests/chat-alerts-qa.mjs | PASS | 62 |  |
| tests/chat-auto-read-browser-qa.mjs | PASS | 6069 |  |
| tests/chat-buzz-browser-qa.mjs | PASS | 1311 |  |
| tests/chat-file-reader-qa.mjs | PASS | 101 |  |
| tests/chat-files-edge-qa.mjs | PASS | 89 |  |
| tests/chat-files-qa.mjs | PASS | 90 |  |
| tests/chat-integral-browser-qa.mjs | PASS | 5812 |  |
| tests/chat-mobile-reading-browser-qa.mjs | PASS | 5815 |  |
| tests/chat-navigation-browser-qa.mjs | PASS | 3376 |  |
| tests/chat-personalization-qa.mjs | PASS | 83 |  |
| tests/chat-recovery-qa.mjs | PASS | 162 |  |
| tests/chat-reference-layout-qa.mjs | PASS | 3180 |  |
| tests/chat-shell-fit-browser-qa.mjs | FAIL | 3466 | } /  / Node.js v26.13.1 |
| tests/chat-space-browser-qa.mjs | FAIL | 4161 | } /  / Node.js v26.13.1 |
| tests/chat-usability-browser-qa.mjs | PASS | 6678 |  |
| tests/chat-workspace-browser-qa.mjs | PASS | 3726 |  |
| tests/closed-closing-qa.mjs | PASS | 401 |  |
| tests/closing-integral-browser-qa.mjs | TIMEOUT | 25047 | Timeout > 25000ms |
| tests/closing-readings-qa.mjs | PASS | 367 |  |
| tests/closing-workflow-browser-qa.mjs | FAIL | 2899 | } /  / Node.js v26.13.1 |
| tests/closing-workflow-qa.mjs | PASS | 323 |  |
| tests/cloud-backup-reader-qa.mjs | PASS | 220 |  |
| tests/cloud-backup-retention-qa.mjs | PASS | 171 |  |
| tests/cloudflare-chat-browser-qa.mjs | PASS | 2732 |  |
| tests/cloudflare-engine-qa.mjs | PASS | 104 |  |
| tests/cloudflare-tools-qa.mjs | FAIL | 181 | } /  / Node.js v26.13.1 |
| tests/code-integrity.mjs | FAIL | 346 | src/totustpv/workspace.js: module does not exist src/totustpv/display-preferences.js?v=7029a095b010602e666eda933e95e65994dbcb63 / src/totustpv/workspace.js: module does not exist src/totustpv/search-preferences.js?v=7029a095b010602e666eda93 |
| tests/codex-chat.mjs | PASS | 117 |  |
| tests/codex-own-auth.mjs | PASS | 168 |  |
| tests/combined-customers-browser-qa.mjs | TIMEOUT | 25045 | Timeout > 25000ms |
| tests/configuration-journeys-browser-qa.mjs | FAIL | 4882 | } /  / Node.js v26.13.1 |
| tests/connection-maintenance-qa.mjs | PASS | 78 |  |
| tests/contact-address-browser-qa.mjs | FAIL | 696 | } /  / Node.js v26.13.1 |
| tests/contact-directory-browser-qa.mjs | FAIL | 569 | } /  / Node.js v26.13.1 |
| tests/contact-directory-contract-qa.mjs | PASS | 84 |  |
| tests/contact-directory-core-qa.mjs | PASS | 118 |  |
| tests/contact-directory-create-qa.mjs | PASS | 177 |  |
| tests/contact-directory-delete-qa.mjs | PASS | 165 |  |
| tests/contact-directory-handler-qa.mjs | PASS | 184 |  |
| tests/contact-directory-sales-qa.mjs | PASS | 112 |  |
| tests/contact-directory-session-qa.mjs | PASS | 111 |  |
| tests/contact-directory-speed-browser-qa.mjs | FAIL | 348 | } /  / Node.js v26.13.1 |
| tests/contact-directory-transport-qa.mjs | PASS | 112 |  |
| tests/contact-directory-write-qa.mjs | PASS | 138 |  |
| tests/contact-directory-xml-qa.mjs | PASS | 80 |  |
| tests/contacts-settings-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/credential-renewal-qa.mjs | PASS | 95 |  |
| tests/cross-view-integrity-qa.mjs | PASS | 229 |  |
| tests/csv-cell-qa.mjs | PASS | 91 |  |
| tests/dashboard-report-browser-qa.mjs | TIMEOUT | 25045 | Timeout > 25000ms |
| tests/dashboard-report-qa.mjs | PASS | 180 |  |
| tests/deep-editing-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/deletion-flows-qa.mjs | PASS | 3733 |  |
| tests/direct-backup-transfer-qa.mjs | PASS | 119 |  |
| tests/directories-selected-website-browser-qa.mjs | FAIL | 316 | } /  / Node.js v26.13.1 |
| tests/directory-logo-rail-browser-qa.mjs | FAIL | 376 | } /  / Node.js v26.13.1 |
| tests/document-archive-qa.mjs | PASS | 65 |  |
| tests/document-filter-size-qa.mjs | PASS | 244 |  |
| tests/document-removal-protocol-qa.mjs | PASS | 57 |  |
| tests/document-removal-worker-qa.mjs | PASS | 152 |  |
| tests/document-retirement-qa.mjs | PASS | 116 |  |
| tests/document-upload-browser-qa.mjs | FAIL | 336 | } /  / Node.js v26.13.1 |
| tests/draft-income-qa.mjs | PASS | 73 |  |
| tests/drawer-sales-browser-qa.mjs | PASS | 6038 |  |
| tests/drawer-sales-qa.mjs | PASS | 65 |  |
| tests/entry-assets-cache-browser-qa.mjs | FAIL | 1742 | } /  / Node.js v26.13.1 |
| tests/excel-invariants.mjs | PASS | 79 |  |
| tests/excel-qa.mjs | PASS | 325 |  |
| tests/expense-archive-qa.mjs | PASS | 72 |  |
| tests/expense-colors-browser-qa.mjs | PASS | 2552 |  |
| tests/expense-colors-qa.mjs | PASS | 191 |  |
| tests/expense-credit-browser-qa.mjs | PASS | 2587 |  |
| tests/expense-integral-browser-qa.mjs | FAIL | 203 | } /  / Node.js v26.13.1 |
| tests/expense-layout-qa.mjs | FAIL | 2178 | } /  / Node.js v26.13.1 |
| tests/expense-payment-color-browser-qa.mjs | TIMEOUT | 25035 | Timeout > 25000ms |
| tests/expense-reconciliation-qa.mjs | PASS | 177 |  |
| tests/expense-rounding-browser-qa.mjs | FAIL | 2706 | } /  / Node.js v26.13.1 |
| tests/expense-totals-qa.mjs | PASS | 76 |  |
| tests/field-help-interaction-qa.mjs | FAIL | 2616 | } /  / Node.js v26.13.1 |
| tests/field-sweep-qa.mjs | FAIL | 3101 | } /  / Node.js v26.13.1 |
| tests/filters-qa.mjs | PASS | 236 |  |
| tests/fiscal-forecast-qa.mjs | PASS | 230 |  |
| tests/fiscal-submenus-qa.mjs | FAIL | 2743 | } /  / Node.js v26.13.1 |
| tests/form-boundaries-browser-qa.mjs | FAIL | 2834 | } /  / Node.js v26.13.1 |
| tests/form-drafts-qa.mjs | FAIL | 2832 | } /  / Node.js v26.13.1 |
| tests/form-numbers-qa.mjs | PASS | 61 |  |
| tests/full-flow-qa.mjs | FAIL | 8382 | - Arranque real y autenticación simulada: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4173/tests/app-mock.html / Call log: / [2m  - navigating to "http://127.0.0.1:4173/tests/app-mock.html", waiting until "networkidle"[22m |
| tests/functional-regression.mjs | FAIL | 351 | } /  / Node.js v26.13.1 |
| tests/gestor-print-qa.mjs | PASS | 1795 |  |
| tests/gestor-source-qa.mjs | PASS | 107 |  |
| tests/gestor-workbook-qa.mjs | PASS | 264 |  |
| tests/github-connection-qa.mjs | PASS | 142 |  |
| tests/header-online-orders-browser-qa.mjs | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/header-tools-browser-qa.mjs | FAIL | 506 | } /  / Node.js v26.13.1 |
| tests/historical-acceptance-qa.mjs | PASS | 408 |  |
| tests/historical-payment-browser-qa.mjs | PASS | 3347 |  |
| tests/home-commercial-calendar-browser-qa.mjs | FAIL | 645 | } /  / Node.js v26.13.1 |
| tests/home-commercial-calendar-qa.mjs | FAIL | 200 |     operator: 'match', /     diff: 'simple' /   } |
| tests/home-native-browser.mjs | FAIL | 2970 | } /  / Node.js v26.13.1 |
| tests/home-navigation-draft-browser-qa.mjs | FAIL | 562 | } /  / Node.js v26.13.1 |
| tests/home-order-enrichment-qa.mjs | FAIL | 90 |     at async file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/home-order-enrichment-qa.mjs:7:1 /  / Node.js v26.13.1 |
| tests/home-period-qa.mjs | PASS | 116 |  |
| tests/home-product-media-qa.mjs | PASS | 1764 |  |
| tests/home-production-board-browser.mjs | FAIL | 2727 | } /  / Node.js v26.13.1 |
| tests/home-tpv-fixture.mjs | PASS | 61 |  |
| tests/home-tpv-qa.mjs | PASS | 2037 |  |
| tests/home-widget-height-db-qa.mjs | PASS | 2031 |  |
| tests/home-widgets-actions-browser-qa.mjs | FAIL | 430 | } /  / Node.js v26.13.1 |
| tests/home-widgets-appearance-browser-qa.mjs | FAIL | 391 | } /  / Node.js v26.13.1 |
| tests/home-widgets-core-qa.mjs | PASS | 117 |  |
| tests/home-widgets-integration-browser-qa.mjs | FAIL | 449 | } /  / Node.js v26.13.1 |
| tests/home-widgets-touch-browser-qa.mjs | FAIL | 429 | } /  / Node.js v26.13.1 |
| tests/income-breakdown-qa.mjs | PASS | 71 |  |
| tests/information-layout-browser-qa.mjs | FAIL | 2753 | } /  / Node.js v26.13.1 |
| tests/interface-consistency-browser-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/interface-design-browser-qa.mjs | TIMEOUT | 25044 | Timeout > 25000ms |
| tests/interface-design-qa.mjs | FAIL | 97 | } /  / Node.js v26.13.1 |
| tests/interface-styles-browser-qa.mjs | FAIL | 127 | } /  / Node.js v26.13.1 |
| tests/interface-styles-qa.mjs | FAIL | 86 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/invoice-issuer-qa.mjs | PASS | 337 |  |
| tests/invoice-logo-qa.mjs | PASS | 5622 |  |
| tests/layout-audit.mjs | FAIL | 18924 | } /  / Node.js v26.13.1 |
| tests/legacy-retention-qa.mjs | PASS | 212 |  |
| tests/live-refresh-qa.mjs | PASS | 2313 |  |
| tests/loaded-version-qa.mjs | PASS | 71 |  |
| tests/local-store-read-page-ui-qa.mjs | PASS | 1555 |  |
| tests/log-cleanup-browser-qa.mjs | FAIL | 3274 | } /  / Node.js v26.13.1 |
| tests/log-cleanup-qa.mjs | PASS | 87 |  |
| tests/mobile-navigation-qa.mjs | FAIL | 2568 | } /  / Node.js v26.13.1 |
| tests/mock-style-parity-qa.mjs | FAIL | 101 |     operator: '==', /     diff: 'simple' /   } |
| tests/mock-supabase.js | FAIL | 74 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/modal-geometry-qa.mjs | TIMEOUT | 25041 | Timeout > 25000ms |
| tests/module-navigation-browser-qa.mjs | TIMEOUT | 25046 | Timeout > 25000ms |
| tests/module-navigation-qa.mjs | FAIL | 76 | } /  / Node.js v26.13.1 |
| tests/module-paths-browser-qa.mjs | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/monthly-workbook-qa.mjs | PASS | 420 |  |
| tests/native-backup-zip-qa.mjs | PASS | 2982 |  |
| tests/navigation-layout-browser-qa.mjs | TIMEOUT | 25038 | Timeout > 25000ms |
| tests/office-lazy-browser-qa.mjs | PASS | 3563 |  |
| tests/office-lazy-flows-browser-qa.mjs | PASS | 4229 |  |
| tests/office-lazy-qa.mjs | PASS | 74 |  |
| tests/office-lazy-resilience-browser-qa.mjs | PASS | 9766 |  |
| tests/onedrive-connection-qa.mjs | FAIL | 2631 | } /  / Node.js v26.13.1 |
| tests/onedrive-document-access-qa.mjs | PASS | 178 |  |
| tests/onedrive-retired-documents-qa.mjs | PASS | 159 |  |
| tests/operational-admin-browser-qa.mjs | FAIL | 439 | } /  / Node.js v26.13.1 |
| tests/operational-admin-qa.mjs | FAIL | 77 | } /  / Node.js v26.13.1 |
| tests/order-returns-flow-qa.mjs | PASS | 1973 |  |
| tests/parallel-environment-qa.mjs | PASS | 97 |  |
| tests/parallel-preview-cors-qa.mjs | PASS | 107 |  |
| tests/partial-balances-qa.mjs | PASS | 292 |  |
| tests/partitioned-backup-qa.mjs | PASS | 3682 |  |
| tests/partitioned-browser-qa.mjs | PASS | 3700 |  |
| tests/partitioned-handler-qa.mjs | PASS | 268 |  |
| tests/payment-information-qa.mjs | PASS | 352 |  |
| tests/pdf-preview-qa.mjs | TIMEOUT | 25047 | Timeout > 25000ms |
| tests/permissions-qa.mjs | FAIL | 87 | } /  / Node.js v26.13.1 |
| tests/personal-interface-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/personal-interface-qa.mjs | PASS | 103 |  |
| tests/personal-layout-sweep-browser-qa.mjs | FAIL | 17775 | } /  / Node.js v26.13.1 |
| tests/prepush-check.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/prestashop-alert-worker-qa.mjs | FAIL | 235 | (node:372) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time / (Use `node --trace-warnings ...` to show where the warning was created) |
| tests/prestashop-automation-qa.mjs | PASS | 121 |  |
| tests/prestashop-automations-browser-qa.mjs | FAIL | 116 | } /  / Node.js v26.13.1 |
| tests/prestashop-connector-bidirectional-qa.mjs | PASS | 197 |  |
| tests/prestashop-flows-qa.mjs | PASS | 111 |  |
| tests/prestashop-invoice-browser-qa.mjs | FAIL | 149 | } /  / Node.js v26.13.1 |
| tests/prestashop-list-page-browser-qa.mjs | FAIL | 118 | } /  / Node.js v26.13.1 |
| tests/prestashop-list-page-qa.mjs | PASS | 106 |  |
| tests/prestashop-margin-qa.mjs | PASS | 88 |  |
| tests/prestashop-order-seller-qa.mjs | FAIL | 103 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async startSubtestAfterBootstrap (node:internal/test_runner/harness:387:3) |
| tests/prestashop-orders-table-browser-qa.mjs | FAIL | 124 | } /  / Node.js v26.13.1 |
| tests/prestashop-payment-filter-browser-qa.mjs | FAIL | 119 | } /  / Node.js v26.13.1 |
| tests/prestashop-payment-filter-qa.mjs | PASS | 100 |  |
| tests/prestashop-permissions-qa.mjs | FAIL | 161 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/prestashop-product-create-edge-qa.mjs | PASS | 366 |  |
| tests/prestashop-readonly-qa.mjs | PASS | 132 |  |
| tests/prestashop-service-qa.mjs | PASS | 211 |  |
| tests/prestashop-tpv-contract-qa.mjs | PASS | 128 |  |
| tests/prestashop-ui-browser-qa.mjs | FAIL | 110 | } /  / Node.js v26.13.1 |
| tests/prestashop-workspace-qa.mjs | FAIL | 111 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/pricing-connected-browser-qa.mjs | FAIL | 417 | } /  / Node.js v26.13.1 |
| tests/pricing-directory-browser-qa.mjs | TIMEOUT | 25026 | Timeout > 25000ms |
| tests/pricing-empty-browser-qa.mjs | FAIL | 1333 | } /  / Node.js v26.13.1 |
| tests/pricing-integral-browser-qa.mjs | TIMEOUT | 25038 | Timeout > 25000ms |
| tests/pricing-taxonomy-layout-qa.mjs | FAIL | 2837 | } /  / Node.js v26.13.1 |
| tests/pricing-variants-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/pricing-variants-qa.mjs | PASS | 186 |  |
| tests/product-categories-browser-qa.mjs | PASS | 1188 |  |
| tests/product-categories-qa.mjs | PASS | 160 |  |
| tests/product-import-review-browser-qa.mjs | PASS | 1245 |  |
| tests/product-import-rules-qa.mjs | PASS | 78 |  |
| tests/product-stock-summary-qa.mjs | PASS | 67 |  |
| tests/product-store-layout-browser-qa.mjs | PASS | 3123 |  |
| tests/production-contract-qa.mjs | FAIL | 80 | } /  / Node.js v26.13.1 |
| tests/production-polish-browser-qa.mjs | PASS | 3240 |  |
| tests/productos-attribute-editor-browser-qa.mjs | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/productos-attributes-qa.mjs | FAIL | 107 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/productos-backoffice-qa.mjs | PASS | 85 |  |
| tests/productos-catalog-invalidation-qa.mjs | PASS | 106 |  |
| tests/productos-catalog-qa.mjs | PASS | 137 |  |
| tests/productos-connection-refresh-browser-qa.mjs | FAIL | 100 | } /  / Node.js v26.13.1 |
| tests/productos-copy-circuit-browser-qa.mjs | FAIL | 119 | } /  / Node.js v26.13.1 |
| tests/productos-copy-complete-browser-qa.mjs | FAIL | 102 | } /  / Node.js v26.13.1 |
| tests/productos-copy-config-qa.mjs | FAIL | 110 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/productos-copy-text-qa.mjs | PASS | 86 |  |
| tests/productos-copy-upload-browser-qa.mjs | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/productos-core-qa.mjs | PASS | 127 |  |
| tests/productos-create-qa.mjs | PASS | 195 |  |
| tests/productos-create-ui-qa.mjs | PASS | 133 |  |
| tests/productos-direct-save-browser-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/productos-dirty-state-qa.mjs | PASS | 91 |  |
| tests/productos-existing-actions-browser-qa.mjs | FAIL | 104 | } /  / Node.js v26.13.1 |
| tests/productos-existing-workspace-qa.mjs | PASS | 119 |  |
| tests/productos-gallery-fit-browser-qa.mjs | FAIL | 385 | } /  / Node.js v26.13.1 |
| tests/productos-gallery-qa.mjs | FAIL | 79 |       at Test.run (node:internal/test_runner/test:1402:25) /       at Test.start (node:internal/test_runner/test:1262:17) /       at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) |
| tests/productos-html-readback-qa.mjs | FAIL | 98 |       at TestContext.<anonymous> (file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/tests/productos-html-readback-qa.mjs:28:21) /       at async Test.run (node:internal/test_runner/test:1409:7) /       at async Test.proces |
| tests/productos-image-copy-browser-qa.mjs | FAIL | 125 | } /  / Node.js v26.13.1 |
| tests/productos-image-copy-qa.mjs | FAIL | 122 |       at Test.run (node:internal/test_runner/test:1402:25) /       at Test.start (node:internal/test_runner/test:1262:17) /       at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) |
| tests/productos-masters-browser-qa.mjs | FAIL | 133 | } /  / Node.js v26.13.1 |
| tests/productos-masters-qa.mjs | FAIL | 134 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/productos-movements-browser-qa.mjs | FAIL | 118 | } /  / Node.js v26.13.1 |
| tests/productos-movements-qa.mjs | FAIL | 144 |     operator: 'rejects', /     diff: 'simple' /   } |
| tests/productos-native-identifiers-qa.mjs | PASS | 143 |  |
| tests/productos-photo-preview-browser-qa.mjs | FAIL | 141 | } /  / Node.js v26.13.1 |
| tests/productos-publication-ui-qa.mjs | PASS | 163 |  |
| tests/productos-relations-browser-qa.mjs | FAIL | 124 | } /  / Node.js v26.13.1 |
| tests/productos-relations-qa.mjs | FAIL | 135 |       at Test.postRun (node:internal/test_runner/test:1542:19) /       at Test.run (node:internal/test_runner/test:1467:12) /       at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) |
| tests/productos-remove-product-qa.mjs | PASS | 139 |  |
| tests/productos-request-qa.mjs | PASS | 88 |  |
| tests/productos-shared-selection-browser-qa.mjs | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/productos-stages-qa.mjs | PASS | 271 |  |
| tests/productos-stitch-browser-qa.mjs | FAIL | 117 | } /  / Node.js v26.13.1 |
| tests/productos-table-browser-qa.mjs | FAIL | 98 | } /  / Node.js v26.13.1 |
| tests/productos-table-editor-qa.mjs | PASS | 84 |  |
| tests/productos-table-layout-browser-qa.mjs | FAIL | 119 | } /  / Node.js v26.13.1 |
| tests/productos-tax-qa.mjs | PASS | 92 |  |
| tests/productos-ui-browser-qa.mjs | FAIL | 109 | } /  / Node.js v26.13.1 |
| tests/productos-usability-browser-qa.mjs | FAIL | 105 | } /  / Node.js v26.13.1 |
| tests/productos-write-qa.mjs | PASS | 155 |  |
| tests/profile-directory-qa.mjs | PASS | 57 |  |
| tests/projection-selected-100-args-qa.mjs | PASS | 1990 |  |
| tests/published-browser-qa.mjs | FAIL | 386 | } /  / Node.js v26.13.1 |
| tests/published-module-graph-qa.mjs | FAIL | 1139 | } /  / Node.js v26.13.1 |
| tests/qa.mjs | FAIL | 1374 | - state.data usado pero no inicializado: invoiceLines / - Módulo Proveedores incompleto: Proveedores / - Módulo Proveedores incompleto: expense-supplier-new |
| tests/quarter-fixture-qa.mjs | PASS | 246 |  |
| tests/quick-price-validation-browser-qa.mjs | TIMEOUT | 25047 | Timeout > 25000ms |
| tests/quick-price-validation-qa.mjs | PASS | 72 |  |
| tests/read-pool-qa.mjs | PASS | 74 |  |
| tests/receipt-layout-browser-qa.mjs | FAIL | 10162 | } /  / Node.js v26.13.1 |
| tests/record-identifiers-qa.mjs | PASS | 2195 |  |
| tests/recovery-browser-qa.mjs | PASS | 4515 |  |
| tests/recovery-capacity-qa.mjs | PASS | 12946 |  |
| tests/recovery-core-qa.mjs | PASS | 238 |  |
| tests/recovery-handler-qa.mjs | PASS | 327 |  |
| tests/rectifying-browser-qa.mjs | FAIL | 3400 | } /  / Node.js v26.13.1 |
| tests/rectifying-refunds-qa.mjs | PASS | 301 |  |
| tests/recurring-expenses-browser-qa.mjs | FAIL | 375 | } /  / Node.js v26.13.1 |
| tests/recurring-expenses-qa.mjs | PASS | 102 |  |
| tests/reference-options-qa.mjs | PASS | 211 |  |
| tests/release-notice-browser-qa.mjs | FAIL | 384 | } /  / Node.js v26.13.1 |
| tests/report-period-qa.mjs | PASS | 5796 |  |
| tests/responsive-controls-browser-qa.mjs | FAIL | 2354 | } /  / Node.js v26.13.1 |
| tests/roles-and-help-qa.mjs | FAIL | 292 | } /  / Node.js v26.13.1 |
| tests/route-smoke.mjs | FAIL | 339 | } /  / Node.js v26.13.1 |
| tests/sales-workspace-browser-qa.mjs | FAIL | 324 | } /  / Node.js v26.13.1 |
| tests/second-review-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/service-deployment-guard-qa.mjs | PASS | 95 |  |
| tests/session-startup-browser-qa.mjs | FAIL | 10078 | } /  / Node.js v26.13.1 |
| tests/shared-controls-browser-qa.mjs | FAIL | 2888 | } /  / Node.js v26.13.1 |
| tests/shared-selects-browser-qa.mjs | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/shared-table-controls-browser-qa.mjs | FAIL | 1896 | } /  / Node.js v26.13.1 |
| tests/shell-geometry-qa.mjs | FAIL | 3433 | } /  / Node.js v26.13.1 |
| tests/source-closing-qa.mjs | PASS | 354 |  |
| tests/source-reconciliation-qa.mjs | FAIL | 2793 | } /  / Node.js v26.13.1 |
| tests/source-workbook-qa.mjs | PASS | 200 |  |
| tests/stability-gate-qa.mjs | PASS | 143 |  |
| tests/stability-runner-server-qa.mjs | PASS | 145 |  |
| tests/stale-form-browser-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/startup-scoped-browser-qa.mjs | TIMEOUT | 25036 | Timeout > 25000ms |
| tests/startup-timing-browser-qa.mjs | FAIL | 2767 | } /  / Node.js v26.13.1 |
| tests/startup-timing-qa.mjs | PASS | 174 |  |
| tests/stitch-design-browser-qa.mjs | FAIL | 1020 | } /  / Node.js v26.13.1 |
| tests/stock-async-browser-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/stock-backup-qa.mjs | PASS | 57 |  |
| tests/stock-browser-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/stock-cloud-import-qa.mjs | PASS | 72 |  |
| tests/stock-core-qa.mjs | PASS | 67 |  |
| tests/stock-pdf-table-qa.mjs | PASS | 59 |  |
| tests/stock-rules-browser-qa.mjs | FAIL | 243 | } /  / Node.js v26.13.1 |
| tests/stock-rules-qa.mjs | PASS | 83 |  |
| tests/stock-workflow-qa.mjs | PASS | 60 |  |
| tests/stock-workspace-qa.mjs | PASS | 643 |  |
| tests/storage-lazy-browser-qa.mjs | TIMEOUT | 25041 | Timeout > 25000ms |
| tests/storage-live-qa.mjs | FAIL | 2093 | } /  / Node.js v26.13.1 |
| tests/storage-organization-qa.mjs | FAIL | 3177 | } /  / Node.js v26.13.1 |
| tests/storage-planning-qa.mjs | PASS | 65 |  |
| tests/store-drawers-qa.mjs | TIMEOUT | 25022 | Timeout > 25000ms |
| tests/store-reconciliation-qa.mjs | PASS | 61 |  |
| tests/subtab-walk-qa.mjs | TIMEOUT | 25028 | Timeout > 25000ms |
| tests/supplier-credit-qa.mjs | PASS | 63 |  |
| tests/table-sort-browser-qa.mjs | FAIL | 342 | } /  / Node.js v26.13.1 |
| tests/table-view-profiles-browser-qa.mjs | FAIL | 397 | } /  / Node.js v26.13.1 |
| tests/table-view-profiles-qa.mjs | PASS | 88 |  |
| tests/tasks-browser-qa.mjs | PASS | 3675 |  |
| tests/tasks-core-qa.mjs | PASS | 71 |  |
| tests/tasks-recovery-qa.mjs | PASS | 132 |  |
| tests/tax-expense-browser-qa.mjs | TIMEOUT | 25035 | Timeout > 25000ms |
| tests/tax-expense-qa.mjs | PASS | 103 |  |
| tests/team-admin-qa.mjs | PASS | 228 |  |
| tests/team-chat-browser-qa.mjs | PASS | 9141 |  |
| tests/team-chat-qa.mjs | PASS | 65 |  |
| tests/template-copy-browser-qa.mjs | PASS | 2213 |  |
| tests/template-copy-qa.mjs | PASS | 59 |  |
| tests/template-editor-browser-qa.mjs | FAIL | 5439 | } /  / Node.js v26.13.1 |
| tests/template-render-qa.mjs | PASS | 218 |  |
| tests/totus-assistant-sim-qa.mjs | PASS | 139 |  |
| tests/totustpv-access-batch-browser-qa.mjs | PASS | 3555 |  |
| tests/totustpv-access-batch-controller-qa.mjs | PASS | 91 |  |
| tests/totustpv-action-approval-edge-qa.mjs | PASS | 162 |  |
| tests/totustpv-appearance-browser-qa.mjs | FAIL | 8333 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-capture-qa.mjs | PASS | 86 |  |
| tests/totustpv-barcode-edge-qa.mjs | PASS | 222 |  |
| tests/totustpv-barcode-label-print-native-qa.mjs | FAIL | 570 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-labels-qa.mjs | PASS | 73 |  |
| tests/totustpv-barcode-native-qa.mjs | FAIL | 65 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-options-qa.mjs | PASS | 91 |  |
| tests/totustpv-barcode-panel-browser-qa.mjs | FAIL | 291 | } /  / Node.js v26.13.1 |
| tests/totustpv-barcode-panel-qa.mjs | PASS | 82 |  |
| tests/totustpv-barcode-receipt-qa.mjs | PASS | 69 |  |
| tests/totustpv-barcode-service-qa.mjs | PASS | 80 |  |
| tests/totustpv-basket-preview-browser-qa.mjs | FAIL | 359 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-app-browser-qa.mjs | FAIL | 368 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-browser-qa.mjs | FAIL | 423 | } /  / Node.js v26.13.1 |
| tests/totustpv-billing-db-qa.mjs | PASS | 1647 |  |
| tests/totustpv-billing-edge-qa.mjs | PASS | 208 |  |
| tests/totustpv-billing-service-qa.mjs | PASS | 93 |  |
| tests/totustpv-budget-adapter-qa.mjs | PASS | 106 |  |
| tests/totustpv-budget-browser-qa.mjs | FAIL | 345 | } /  / Node.js v26.13.1 |
| tests/totustpv-budget-contract-qa.mjs | PASS | 94 |  |
| tests/totustpv-budget-document-qa.mjs | PASS | 105 |  |
| tests/totustpv-budget-presentation-browser-qa.mjs | PASS | 1757 |  |
| tests/totustpv-budget-presentation-qa.mjs | PASS | 116 |  |
| tests/totustpv-budget-settings-browser-qa.mjs | TIMEOUT | 25032 | Timeout > 25000ms |
| tests/totustpv-budget-settings-native-qa.mjs | FAIL | 616 | } /  / Node.js v26.13.1 |
| tests/totustpv-cart-qa.mjs | PASS | 76 |  |
| tests/totustpv-cash-counting-browser-qa.mjs | FAIL | 291 | } /  / Node.js v26.13.1 |
| tests/totustpv-cash-counting-qa.mjs | PASS | 83 |  |
| tests/totustpv-cash-setup-db-qa.mjs | PASS | 1546 |  |
| tests/totustpv-cash-setup-qa.mjs | PASS | 89 |  |
| tests/totustpv-cash-visibility-browser-qa.mjs | TIMEOUT | 25033 | Timeout > 25000ms |
| tests/totustpv-cash-visibility-qa.mjs | PASS | 70 |  |
| tests/totustpv-catalogue-background-qa.mjs | PASS | 213 |  |
| tests/totustpv-catalogue-media-complete-qa.mjs | PASS | 1479 |  |
| tests/totustpv-catalogue-preferences-qa.mjs | PASS | 109 |  |
| tests/totustpv-catalogue-reuse-qa.mjs | FAIL | 82 | } /  / Node.js v26.13.1 |
| tests/totustpv-catalogue-table-browser-qa.mjs | FAIL | 338 | } /  / Node.js v26.13.1 |
| tests/totustpv-catalogue-tax-db-qa.mjs | PASS | 1427 |  |
| tests/totustpv-catalogue-tax-qa.mjs | PASS | 93 |  |
| tests/totustpv-category-contract-qa.mjs | PASS | 91 |  |
| tests/totustpv-category-service-qa.mjs | PASS | 80 |  |
| tests/totustpv-central-adapter-qa.mjs | PASS | 104 |  |
| tests/totustpv-central-browser-qa.mjs | TIMEOUT | 25024 | Timeout > 25000ms |
| tests/totustpv-central-cash-app-browser-qa.mjs | FAIL | 407 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-browser-qa.mjs | FAIL | 408 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-cash-qa.mjs | PASS | 238 |  |
| tests/totustpv-central-catalogue-device-browser-qa.mjs | FAIL | 374 | } /  / Node.js v26.13.1 |
| tests/totustpv-central-checkout-qa.mjs | PASS | 89 |  |
| tests/totustpv-central-qa.mjs | PASS | 122 |  |
| tests/totustpv-central-settings-browser-qa.mjs | FAIL | 304 | } /  / Node.js v26.13.1 |
| tests/totustpv-checkout-qa.mjs | PASS | 87 |  |
| tests/totustpv-checkout-rules-db-qa.mjs | PASS | 1631 |  |
| tests/totustpv-checkout-rules-qa.mjs | PASS | 85 |  |
| tests/totustpv-cheque-contract-qa.mjs | PASS | 124 |  |
| tests/totustpv-cheque-db-qa.mjs | PASS | 2146 |  |
| tests/totustpv-closed-drawer-navigation-browser.mjs | FAIL | 392 | } /  / Node.js v26.13.1 |
| tests/totustpv-commercial-quote-qa.mjs | PASS | 133 |  |
| tests/totustpv-commercial-setup-qa.mjs | PASS | 76 |  |
| tests/totustpv-configuration-reader-qa.mjs | PASS | 84 |  |
| tests/totustpv-credit-collections-qa.mjs | PASS | 103 |  |
| tests/totustpv-credit-commercial-qa.mjs | PASS | 74 |  |
| tests/totustpv-customer-display-browser-qa.mjs | FAIL | 301 | } /  / Node.js v26.13.1 |
| tests/totustpv-customer-display-qa.mjs | PASS | 71 |  |
| tests/totustpv-customer-settings-db-qa.mjs | PASS | 1549 |  |
| tests/totustpv-customer-settings-qa.mjs | PASS | 97 |  |
| tests/totustpv-deployment-registry-qa.mjs | PASS | 124 |  |
| tests/totustpv-disabled-stock-browser-qa.mjs | FAIL | 377 | } /  / Node.js v26.13.1 |
| tests/totustpv-disabled-stock-qa.mjs | PASS | 174 |  |
| tests/totustpv-edge-qa.mjs | PASS | 211 |  |
| tests/totustpv-general-setup-db-qa.mjs | PASS | 1603 |  |
| tests/totustpv-general-setup-qa.mjs | PASS | 89 |  |
| tests/totustpv-gift-discounts-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-gift-discounts-native-qa.mjs | FAIL | 730 | } /  / Node.js v26.13.1 |
| tests/totustpv-gift-discounts-qa.mjs | PASS | 131 |  |
| tests/totustpv-http-client-qa.mjs | PASS | 93 |  |
| tests/totustpv-inventory-adjustment-qa.mjs | PASS | 86 |  |
| tests/totustpv-inventory-panel-qa.mjs | PASS | 82 |  |
| tests/totustpv-inventory-qa.mjs | PASS | 65 |  |
| tests/totustpv-journal-db-qa.mjs | FAIL | 3658 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-browser-qa.mjs | FAIL | 281 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-name-qa.mjs | PASS | 76 |  |
| tests/totustpv-line-options-qa.mjs | FAIL | 84 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-line-price-browser-qa.mjs | FAIL | 327 | } /  / Node.js v26.13.1 |
| tests/totustpv-line-price-edge-qa.mjs | FAIL | 197 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-local-categories-qa.mjs | FAIL | 96 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-local-category-navigation-browser-qa.mjs | FAIL | 330 | } /  / Node.js v26.13.1 |
| tests/totustpv-local-commerce-db-qa.mjs | FAIL | 1747 |     at wasm://wasm/022a9842:wasm-function[3639]:0x21ccfb /     at wasm://wasm/022a9842:wasm-function[3649]:0x21cf30 /     at wasm://wasm/022a9842:wasm-function[9933]:0x4d6fd7 |
| tests/totustpv-local-history-qa.mjs | PASS | 80 |  |
| tests/totustpv-local-price-proof-qa.mjs | PASS | 82 |  |
| tests/totustpv-local-receipts-qa.mjs | FAIL | 108 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-local-stock-policy-qa.mjs | PASS | 53 |  |
| tests/totustpv-loyalty-db-qa.mjs | PASS | 1556 |  |
| tests/totustpv-loyalty-qa.mjs | PASS | 95 |  |
| tests/totustpv-measured-quantities.mjs | PASS | 67 |  |
| tests/totustpv-menu-links-browser-qa.mjs | FAIL | 349 | } /  / Node.js v26.13.1 |
| tests/totustpv-menu-links-qa.mjs | PASS | 99 |  |
| tests/totustpv-model-qa.mjs | PASS | 88 |  |
| tests/totustpv-native-adapter-qa.mjs | PASS | 100 |  |
| tests/totustpv-native-capability-qa.mjs | PASS | 83 |  |
| tests/totustpv-native-concurrency-qa.mjs | FAIL | 63 | } /  / Node.js v26.13.1 |
| tests/totustpv-native-http-qa.mjs | FAIL | 557 | } /  / Node.js v26.13.1 |
| tests/totustpv-native-lab-qa.mjs | FAIL | 54 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/totustpv-native-line-rounding-qa.mjs | PASS | 68 |  |
| tests/totustpv-native-subtotal-qa.mjs | PASS | 254 |  |
| tests/totustpv-native-total-rounding-qa.mjs | FAIL | 55 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-basket-commercial-qa.mjs | PASS | 88 |  |
| tests/totustpv-offline-basket-prices-qa.mjs | PASS | 92 |  |
| tests/totustpv-offline-catalogue-adapter-qa.mjs | PASS | 114 |  |
| tests/totustpv-offline-catalogue-browser-qa.mjs | FAIL | 270 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-edge-qa.mjs | PASS | 131 |  |
| tests/totustpv-offline-journal-browser-qa.mjs | FAIL | 287 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-new-basket-adapter-qa.mjs | FAIL | 87 |     operator: 'throws', /     diff: 'simple' /   } |
| tests/totustpv-offline-panel-browser-qa.mjs | FAIL | 285 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-prepared-browser-qa.mjs | FAIL | 283 | } /  / Node.js v26.13.1 |
| tests/totustpv-offline-price-comparison-qa.mjs | PASS | 67 |  |
| tests/totustpv-offline-rounding-qa.mjs | PASS | 66 |  |
| tests/totustpv-offline-sync-qa.mjs | PASS | 89 |  |
| tests/totustpv-offline-workstation-cache-qa.mjs | PASS | 93 |  |
| tests/totustpv-online-orders-browser-qa.mjs | TIMEOUT | 25040 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-browser-qa.mjs | TIMEOUT | 25030 | Timeout > 25000ms |
| tests/totustpv-operator-checkout-native-qa.mjs | FAIL | 492 | } /  / Node.js v26.13.1 |
| tests/totustpv-operator-handoff-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-operator-login-proof-qa.mjs | PASS | 86 |  |
| tests/totustpv-operator-login-qa.mjs | PASS | 55 |  |
| tests/totustpv-operator-login-races-qa.mjs | PASS | 67 |  |
| tests/totustpv-operator-login-sdk-browser-qa.mjs | PASS | 635 |  |
| tests/totustpv-operator-payments-qa.mjs | PASS | 71 |  |
| tests/totustpv-operator-picker-browser-qa.mjs | PASS | 866 |  |
| tests/totustpv-operator-picker-qa.mjs | PASS | 82 |  |
| tests/totustpv-operator-settings-browser-qa.mjs | TIMEOUT | 25048 | Timeout > 25000ms |
| tests/totustpv-operator-settings-qa.mjs | PASS | 61 |  |
| tests/totustpv-operator-switch-adapter-qa.mjs | PASS | 79 |  |
| tests/totustpv-operator-switch-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-operator-switch-edge-qa.mjs | PASS | 132 |  |
| tests/totustpv-operator-switch-save-qa.mjs | PASS | 53 |  |
| tests/totustpv-order-notices.mjs | PASS | 56 |  |
| tests/totustpv-original-refund-browser-qa.mjs | FAIL | 792 | } /  / Node.js v26.13.1 |
| tests/totustpv-owned-configuration-db-qa.mjs | PASS | 1330 |  |
| tests/totustpv-package-qa.mjs | FAIL | 183 | } /  / Node.js v26.13.1 |
| tests/totustpv-parking-browser-qa.mjs | TIMEOUT | 25037 | Timeout > 25000ms |
| tests/totustpv-parking-expiry-db-qa.mjs | PASS | 1822 |  |
| tests/totustpv-parking-options-qa.mjs | PASS | 103 |  |
| tests/totustpv-password-client-qa.mjs | PASS | 84 |  |
| tests/totustpv-password-proof-qa.mjs | PASS | 88 |  |
| tests/totustpv-payment-options-qa.mjs | PASS | 99 |  |
| tests/totustpv-payment-readback-qa.mjs | PASS | 76 |  |
| tests/totustpv-payment-reference-qa.mjs | PASS | 108 |  |
| tests/totustpv-payment-settings-browser-qa.mjs | FAIL | 386 | } /  / Node.js v26.13.1 |
| tests/totustpv-payment-settings-edge-qa.mjs | PASS | 183 |  |
| tests/totustpv-php-boundary-qa.mjs | FAIL | 58 |     at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:105:5) /  / Node.js v26.13.1 |
| tests/totustpv-practice-qa.mjs | PASS | 192 |  |
| tests/totustpv-price-display-qa.mjs | PASS | 97 |  |
| tests/totustpv-printed-documents-qa.mjs | FAIL | 344 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-information-db-qa.mjs | PASS | 1413 |  |
| tests/totustpv-product-information-qa.mjs | PASS | 54 |  |
| tests/totustpv-product-intake-browser-qa.mjs | FAIL | 360 | } /  / Node.js v26.13.1 |
| tests/totustpv-product-intake-contract-qa.mjs | PASS | 79 |  |
| tests/totustpv-product-intake-edge-qa.mjs | PASS | 161 |  |
| tests/totustpv-product-intake-service-qa.mjs | PASS | 148 |  |
| tests/totustpv-promotions-db-qa.mjs | PASS | 1434 |  |
| tests/totustpv-promotions-qa.mjs | PASS | 109 |  |
| tests/totustpv-qa-policy-qa.mjs | PASS | 100 |  |
| tests/totustpv-quantity-picker-browser-qa.mjs | FAIL | 299 | } /  / Node.js v26.13.1 |
| tests/totustpv-quantity-picker-qa.mjs | PASS | 75 |  |
| tests/totustpv-quote-contract-qa.mjs | FAIL | 95 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-receipt-barcode-browser-qa.mjs | FAIL | 352 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-customer-extra-qa.mjs | PASS | 87 |  |
| tests/totustpv-receipt-delivery-browser-qa.mjs | FAIL | 301 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-delivery-qa.mjs | PASS | 89 |  |
| tests/totustpv-receipt-discount-display-browser-qa.mjs | TIMEOUT | 25029 | Timeout > 25000ms |
| tests/totustpv-receipt-discount-display-native-qa.mjs | FAIL | 596 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-discount-display-qa.mjs | PASS | 83 |  |
| tests/totustpv-receipt-group-rates-qa.mjs | PASS | 63 |  |
| tests/totustpv-receipt-line-discounts-qa.mjs | FAIL | 82 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-series-browser-qa.mjs | FAIL | 295 | } /  / Node.js v26.13.1 |
| tests/totustpv-receipt-series-qa.mjs | FAIL | 92 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-unit-measure-qa.mjs | PASS | 70 |  |
| tests/totustpv-receipt-variants-qa.mjs | FAIL | 86 |     operator: 'match', /     diff: 'simple' /   } |
| tests/totustpv-receipt-vouchers-qa.mjs | PASS | 81 |  |
| tests/totustpv-received-labels-qa.mjs | PASS | 86 |  |
| tests/totustpv-reference-policy-qa.mjs | PASS | 76 |  |
| tests/totustpv-reference-preferences-qa.mjs | FAIL | 88 |     operator: 'strictEqual', /     diff: 'simple' /   } |
| tests/totustpv-refund-intent-qa.mjs | PASS | 60 |  |
| tests/totustpv-refund-payments-qa.mjs | PASS | 82 |  |
| tests/totustpv-registered-scope-db-qa.mjs | PASS | 1585 |  |
| tests/totustpv-rounding-setting-qa.mjs | PASS | 93 |  |
| tests/totustpv-sale-note-qa.mjs | PASS | 63 |  |
| tests/totustpv-search-preferences-qa.mjs | PASS | 104 |  |
| tests/totustpv-sensitive-actions-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-sensitive-actions-native-qa.mjs | FAIL | 588 | } /  / Node.js v26.13.1 |
| tests/totustpv-sensitive-offline-qa.mjs | PASS | 87 |  |
| tests/totustpv-sensitive-setup-db-qa.mjs | PASS | 1287 |  |
| tests/totustpv-settings-navigation-browser.mjs | FAIL | 349 | } /  / Node.js v26.13.1 |
| tests/totustpv-setup-browser-qa.mjs | FAIL | 341 | } /  / Node.js v26.13.1 |
| tests/totustpv-setup-qa.mjs | PASS | 106 |  |
| tests/totustpv-signature-capture-browser-qa.mjs | FAIL | 419 | } /  / Node.js v26.13.1 |
| tests/totustpv-signature-capture-qa.mjs | PASS | 86 |  |
| tests/totustpv-signature-edge-qa.mjs | PASS | 198 |  |
| tests/totustpv-signature-options-qa.mjs | PASS | 161 |  |
| tests/totustpv-signature-panel-browser-qa.mjs | PASS | 5032 |  |
| tests/totustpv-signature-pdf-qa.mjs | PASS | 632 |  |
| tests/totustpv-signature-service-qa.mjs | PASS | 694 |  |
| tests/totustpv-stock-intake-browser-qa.mjs | FAIL | 503 | } /  / Node.js v26.13.1 |
| tests/totustpv-stock-policy-qa.mjs | PASS | 105 |  |
| tests/totustpv-store-receipt-series-db-qa.mjs | PASS | 2503 |  |
| tests/totustpv-target-registration-edge-qa.mjs | PASS | 225 |  |
| tests/totustpv-target-registry-db-qa.mjs | PASS | 2386 |  |
| tests/totustpv-tender-browser-qa.mjs | PASS | 3236 |  |
| tests/totustpv-tender-qa.mjs | PASS | 106 |  |
| tests/totustpv-tender-summary-qa.mjs | PASS | 96 |  |
| tests/totustpv-ticket-branding-db-qa.mjs | PASS | 1991 |  |
| tests/totustpv-ticket-branding-qa.mjs | PASS | 197 |  |
| tests/totustpv-ticket-setup-db-qa.mjs | FAIL | 1804 | } /  / Node.js v26.13.1 |
| tests/totustpv-ticket-setup-qa.mjs | PASS | 93 |  |
| tests/totustpv-transport-qa.mjs | PASS | 126 |  |
| tests/totustpv-variant-selector-browser-qa.mjs | FAIL | 329 | } /  / Node.js v26.13.1 |
| tests/totustpv-web-order-receipt-qa.mjs | PASS | 116 |  |
| tests/totustpv-web-order-tickets-browser-qa.mjs | TIMEOUT | 25031 | Timeout > 25000ms |
| tests/totustpv-web-order-tickets-native-qa.mjs | FAIL | 630 | } /  / Node.js v26.13.1 |
| tests/totustpv-workspace-browser-qa.mjs | FAIL | 334 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-browser-qa.mjs | FAIL | 293 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-access-edge-qa.mjs | PASS | 142 |  |
| tests/totustpv-workstation-discovery-browser.mjs | FAIL | 294 | } /  / Node.js v26.13.1 |
| tests/totustpv-workstation-discovery-qa.mjs | PASS | 49 |  |
| tests/totustpv-workstation-rights-browser-qa.mjs | TIMEOUT | 25027 | Timeout > 25000ms |
| tests/treasury-source-qa.mjs | PASS | 186 |  |
| tests/ui-navigation.mjs | PASS | 52 |  |
| tests/user-permissions-browser-qa.mjs | FAIL | 352 | } /  / Node.js v26.13.1 |
| tests/user-purge-browser-qa.mjs | PASS | 4113 |  |
| tests/user-purge-qa.mjs | PASS | 128 |  |
| tests/user-retirement-qa.mjs | PASS | 121 |  |
| tests/user-screenshot-qa.mjs | PASS | 11342 |  |
| tests/verified-extraction-qa.mjs | PASS | 77 |  |
| tests/visual-geometry-qa.mjs | FAIL | 23362 | } /  / Node.js v26.13.1 |
| tests/website-cleanup-qa.mjs | PASS | 2693 |  |
| tests/website-directory-projection-qa.mjs | PASS | 1608 |  |
| tests/website-directory-ui-qa.mjs | PASS | 1225 |  |
| tests/website-disconnect-qa.mjs | PASS | 1899 |  |
| tests/website-import-qa.mjs | PASS | 1909 |  |
| tests/website-import-transport-qa.mjs | PASS | 142 |  |
| tests/website-import-ui-qa.mjs | PASS | 1548 |  |
| tests/website-localization-qa.mjs | PASS | 1806 |  |
| tests/website-native-catalogue-qa.mjs | PASS | 1876 |  |
| tests/website-native-catalogue-ui-qa.mjs | PASS | 1570 |  |
| tests/website-product-adoption-ui-qa.mjs | PASS | 1294 |  |
| tests/website-product-projection-qa.mjs | PASS | 2184 |  |
| tests/website-source-content-revisions-qa.mjs | PASS | 1981 |  |
| tests/website-source-identity-qa.mjs | PASS | 1923 |  |
| tests/workbook-preview-qa.mjs | PASS | 205 |  |
| tests/write-lock-browser-qa.mjs | PASS | 2123 |  |
| tests/write-safety-qa.mjs | PASS | 60 |  |
| tests/write-version-qa.mjs | PASS | 57 |  |
