# Ficha de Proveedora: Vaperalia

- **Dominio principal:** `https://vaperalia.es/` (PrestaShop).
- **Especialidad:** E-liquids y sales (Bombo Bar Juice, Kings Crest, líneas Core / Supra Reserve), bases de glicerina (VG/PG) y hardware (VOOPOO, OXVA, Vaporesso, Lost Vape).
- **Configuración en Totus (`Sistema > APIs`):** Guardada con una URL de producto como dominio (`https://vaperalia.es/bombo-bar-juice-nic-salts/lime-pineapple-lychee-10ml-bombo-bar-juice-15781.html`) y URL de login `https://vaperalia.es/iniciar-sesion` (que devuelve HTTP 404).

## 1. Login, captcha y resultado del servidor
- **URL real de login:** `https://vaperalia.es/autenticacion` (o `https://vaperalia.es/index.php?controller=authentication`; con sesión abierta redirige a `https://vaperalia.es/mi-cuenta`). Las rutas `/iniciar-sesion` y `/login` devuelven **HTTP 404**.
- **Captcha:** **Sí** — el login tiene captcha (en `/contacto` usa Google reCAPTCHA v2) y el servidor detecta captcha en el flujo de acceso.
- **Sesión en navegador:** Sesión iniciada verificada (`Cerrar sesión | Diego Sequera Barea`).
- **Resultado del login del servidor (`totus-product-vision` v48):**
  - Con la URL `/iniciar-sesion` configurada en APIs: `loggedIn: false`, `reason: no_login_form` (`GET /iniciar-sesion` → HTTP 404).
  - En prueba sin cookie manual sobre `triple-cherry-ice-10ml-bar-juice-by-bombo-13384.html`: `loggedIn: false`, `reason: captcha` (*"Error al procesar el captcha"*).
  - Requiere pegar manualmente la cookie `PrestaShop-*` en `«Sesión B2B manual»` (no automatizable desde el sandbox del navegador por restricción de lectura de cookies).

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** Con sesión iniciada, en el bloque derecho de compra (`.box-info-product > .content_prices > #our_price_display`), cargado por JS.
- **IVA:** **`IVA no incl.`** (indicado explícitamente bajo el precio y en Condiciones generales de compra, cláusula 5).
- **Impuesto Especial (líquidos/sales/aromas):** Desglosado en ficha (ej. *Triple Cherry Ice 10ml* `10 mg`: **`3,20 € IVA no incl.`** = `1,70 €` base + `1,5 €` Imp. Especial; `20 mg`: **`3,70 € IVA no incl.`** = `1,70 €` base + `2 €` Imp. Especial).
- **PVP Recomendado:** Mostrado en rango (ej. `5,96 € a 7,15 €` en sales; `23,88 € a 29,85 €` en Xros 6 Mini).

## 3. Estructura de la ficha de producto (con sesión iniciada)
- **Nombre:** `<h1>` principal.
- **Referencia y EAN:** Bajo el título muestra `Referencia` (ej. `BB-TRIPLE.CHERRY.ICE-10ml-10mg`, `K-XROS.6.MINI-black`) y `SKU:` (que en el HTML `#product_ean13` / `itemprop="ean13"` es el **EAN-13** de 13 dígitos, ej. `2000001331224`). Ambos cambian dinámicamente por variación.
- **Variaciones:** Radio buttons (`Nicotina`, `Tamaño`) o cuadrícula de color (`Color`, 18 opciones en Xros 6 Mini), actualizando el hash de la URL (`#/...`).
- **Fotos:** Imagen principal ampliable + carrusel de miniaturas (5–21 fotos) con marca de agua `vaperalia`.
- **Stock:**
  - Con stock: botón `Añadir al carrito` (sin cifra exacta de unidades en ficha; punto verde `●` en listados).
  - Sin stock en variante: `Agotado temporalmente , disponible en otras opciones` + `Avísame cuando esté disponible`.
  - Preventa/Reserva: banner `ESTE PRODUCTO ES UNA RESERVA`, etiqueta `¡Próxima Novedad!` y botón `Reservar`.

## 4. Marcas y líneas principales (URLs reales)
- **Bombo Bar Juice** (`https://vaperalia.es/bombo-bar-juice_558` | Nic Salts: `https://vaperalia.es/bombo-bar-juice-nic-salts-1624`):
  - `https://vaperalia.es/bombo-bar-juice-nic-salts/triple-cherry-ice-10ml-bar-juice-by-bombo-13384.html`
  - `https://vaperalia.es/bombo-bar-juice/aroma-chocolate-vanilla-ice-cream-10ml30-longfill-bombo-bar-juice-15854.html`
  - `https://vaperalia.es/bombo-bar-juice/aroma-watermelon-cucumber-ice-10ml30-longfill-bombo-bar-juice-15853.html`
- **Supra Reserve** *(búsqueda de "Subra" corresponde a **Supra Reserve** de Bombo / Kings Crest)*:
  - `https://vaperalia.es/bombo-eliquids/aroma-don-juan-supra-reserve-30ml-kings-crest-bombo-12688.html`
  - `https://vaperalia.es/bombo/don-juan-supra-reserve-10ml-kings-crest-salts-bombo-12689.html`
  - `https://vaperalia.es/bombo-eliquids/aroma-nutty-supra-reserve-30ml-longfill-platinum-tobaccos-by-bombo-12979.html`
- **Kings Crest** (`https://vaperalia.es/kings-crest_118`):
  - `https://vaperalia.es/kings-crest/aroma-don-juan-reserve-10ml30-longfill-kings-crest-14636.html`
  - `https://vaperalia.es/kings-crest/aroma-don-juan-reserve-ultra-10ml30-longfill-kings-crest-14637.html`
  - `https://vaperalia.es/kings-crest-core-edition/aroma-don-juan-tabaco-vanilla-10ml30-longfill-kings-crest-core-edition-15828.html`
- **Líneas Core (tabacos)** (`https://vaperalia.es/bombo-core-edition_562` | `https://vaperalia.es/kings-crest-core-edition_564` | `https://vaperalia.es/viper-core-edition_563`):
  - `https://vaperalia.es/bombo-core-edition/aroma-vanilla-cookie-tobacco-10ml30-longfill-platinum-tobaccos-by-bombo-core-edition-15833.html`
  - `https://vaperalia.es/bombo-core-edition/aroma-pistachio-supra-reserve-10ml30-longfill-platinum-tobaccos-by-bombo-core-edition-15832.html`
  - `https://vaperalia.es/platinum-tobaccos/aroma-supra-aldonza-reserve-10ml30-longfill-platinum-tobaccos-by-bombo-core-edition-15376.html`
- **Bases de glicerina (VG/PG)** (`https://vaperalia.es/bases-223`):
  - `https://vaperalia.es/aromanic/base-100-vg-aromanic-15554.html`
  - `https://vaperalia.es/neo-base/base-ultra-100-vg-neo-base-14257.html`
  - `https://vaperalia.es/neo-base/base-100-vg-neo-base-14256.html`
- **VOOPOO** (`https://vaperalia.es/voopoo_271`):
  - `https://vaperalia.es/voopoo/drag-h40-pro-2450mah-voopoo-15689.html`
  - `https://vaperalia.es/voopoo/argus-g4-mini-16500mah-voopoo-15681.html`
  - `https://vaperalia.es/voopoo/argus-g4-1650mah-voopoo-15680.html`
- **OXVA** (`https://vaperalia.es/oxva_511`):
  - `https://vaperalia.es/pods/pod-vprime-empty-5ml-oxva-15761.html`
  - `https://vaperalia.es/oxva/xlim-go-lite-1000mah-oxva-15618.html`
  - `https://vaperalia.es/oxva/slimstick-x-1400mah-oxva-15515.html`
- **Vaporesso** (`https://vaperalia.es/vaporesso_68`):
  - `https://vaperalia.es/vaporesso/pod-vibe-2ml-3pcs-vaporesso-15749.html`
  - `https://vaperalia.es/vaporesso/xros-6-mini-1600mah-vaporesso-15683.html`
  - `https://vaperalia.es/vaporesso/xros-6-1800mah-vaporesso-15684.html`
- **Lost Vape** (`https://vaperalia.es/lost-vape_248`):
  - `https://vaperalia.es/lost-vape/thelema-aura-s-1600mah-lost-vape-15610.html`
  - `https://vaperalia.es/lost-vape/thelema-aura-45-1600mah-lost-vape-15609.html`
  - `https://vaperalia.es/lost-vape/ursa-baby-3-pro-1300mah-lost-vape-15322.html`

## 5. Ofertas y novedades
- **Novedades:** `https://vaperalia.es/nuevos-productos` (y bloque `Últimas Novedades` en portada).
- **Preventa / Próximamente:** `https://vaperalia.es/preorder`.
- **Ofertas / Promos:** `https://vaperalia.es/ofertas-vapeo-281` y `https://vaperalia.es/super-ofertas-281` (también filtro por categoría `?catand=281`), más desplegable **Ofertas ¡FLASH!** en menú superior con cuenta atrás.

## 6. Avisos (pedido mínimo, cierres, envíos)
- **Aviso de cierre festivo vigente (banner amarillo global):** Cerrado el martes 8 de diciembre por festividad; pedidos recibidos después de las 14:00 del lunes 7 de diciembre se procesan a partir del miércoles 9 de diciembre por orden de pago.
- **Pedido mínimo y envíos:** No especifica un pedido mínimo público fijo ni umbral público de envío gratis en condiciones generales; transferencia reservada 3 días laborables; plazo de 24 h para incidencias de transporte.
