# Ficha de Proveedora: Distribuciones Lion King

- **Dominio principal:** `https://distribucioneslk.com/` (PrestaShop).
- **Especialidad:** Parafernalia (bongs, grinders, papel, filtros) y sustitutivos herbales de cachimba sin nicotina (Zombie Herbal). *Nota: no vende tabaco de cachimba con nicotina.*
- **Configuración en Totus (`Sistema > APIs`):** **No configurada** entre las 27 cuentas B2B guardadas.

## 1. Login, captcha y resultado del servidor
- **URL de login:** `https://distribucioneslk.com/iniciar-sesion?back=my-account` (redirección desde `/mi-cuenta`).
- **Captcha:** **No** tiene captcha visible en el formulario de inicio de sesión.
- **Sesión en navegador:** No había sesión abierta.
- **Resultado del login del servidor (`totus-product-vision`):**
  - `loggedIn`: `false`
  - `reason`: `no_account` (al no estar dada de alta en `Sistema > APIs`).

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** **Oculto sin sesión abierta** tanto en listados como en fichas de producto (tampoco muestra botón de añadir al carrito).
- **IVA (contradicción en sus textos legales):**
  - `Condiciones Generales de Venta` (`https://distribucioneslk.com/content/9-condiciones-generales-de-venta`, punto 3.4): indica que los precios aparecen *"con el IVA correspondiente **sin incluir**"*.
  - `Envío y Formas de Pago` (`https://distribucioneslk.com/content/1-envio-y-formas-de-pago`): indica *"Todos los precios **incluyen IVA**"* y *"pedidos mínimos de 80€ (Impuestos incluidos)"*.
  - *(Conviene verificar con sesión iniciada qué criterio aplica realmente en el precio mostrado tras login).*

## 3. Estructura de la ficha de producto (vista pública sin sesión)
- **Nombre:** `<h1>` principal.
- **Referencia / EAN:** En modo público, la pestaña `Detalles del producto` (`#product-details`) **no muestra código de referencia ni EAN**.
- **Variaciones:** **Sin selectores de variaciones** en las fichas revisadas (cada modelo/tamaño/sabor tiene su propia ficha).
- **Fotos:** Imagen principal + miniaturas de galería con lupa.
- **Stock:** En artículos disponibles no muestra stock numérico; en artículos agotados muestra la etiqueta **`Fuera de stock`** y el aviso `Notificarme cuando esté disponible`.
- **Otros datos:** `Formato de venta` (ej. `Display de 50 libritos de 32 hojas`, `Display de 10 con 50 filtros`, `Pack de 4 botes de 50g`) y `Descripción`.

## 4. Marcas y líneas principales (URLs reales)
- **Parafernalia — Bongs** (`https://distribucioneslk.com/busqueda?controller=search&s=bong`):
  - `https://distribucioneslk.com/bongs/103-bong-silicona-multicolor.html`
  - `https://distribucioneslk.com/bongs/1401-bong-silicona-can-glowing-colors-238-cm.html`
  - `https://distribucioneslk.com/bongs/1407-bong-softglass-blanco-14-cm.html`
- **Parafernalia — Grinders:**
  - `https://distribucioneslk.com/grinders/2864-grinder-metal-kitty-50-mm-4-partes.html`
  - `https://distribucioneslk.com/grinders/2863-grinder-metal-lisa-joint-50-mm-4-partes.html`
- **Shishas** (`https://distribucioneslk.com/75-shishas`) *(sin tabaco de cachimba con nicotina)*:
  - `https://distribucioneslk.com/shishas/2293-pipa-de-agua-al-malik-marrakech.html`
  - `https://distribucioneslk.com/shishas/2295-pipa-de-agua-al-malik-tiznit.html`
  - `https://distribucioneslk.com/shishas/2296-pipa-de-agua-al-malik-tiddas.html`
- **Zombie Herbal** (`https://distribucioneslk.com/brand/46-zombie-herbal`, mezcla de hierbas shisha 0% nicotina):
  - `https://distribucioneslk.com/mezcla-de-hierbas-para-fumar/872-zombie-herbal-insomnia-pack.html`
  - `https://distribucioneslk.com/mezcla-de-hierbas-para-fumar/876-zombie-herbal-crow-pack.html`
  - `https://distribucioneslk.com/mezcla-de-hierbas-para-fumar/881-zombie-herbal-full-moon-pack.html`
- **Actitube** (`https://distribucioneslk.com/brand/24-actitube`):
  - `https://distribucioneslk.com/filtros-y-desfiltradores/210-filtros-actitube-slim.html`
  - `https://distribucioneslk.com/filtros-y-desfiltradores/558-filtros-actitube-slim-2010.html`
  - `https://distribucioneslk.com/filtros-y-desfiltradores/559-filtros-actitube-100-pack.html`
- **OCB** (`https://distribucioneslk.com/brand/5-ocb`):
  - `https://distribucioneslk.com/papel-de-fumar/17-ocb-slim-premium.html`
  - `https://distribucioneslk.com/papel-de-fumar/20-ocb-virgin-slim.html`
  - `https://distribucioneslk.com/papel-de-fumar/22-ocb-virgin-slim-tips.html`
- **RAW** (`https://distribucioneslk.com/brand/4-raw`):
  - `https://distribucioneslk.com/filtros-y-desfiltradores/194-raw-tips.html`
  - `https://distribucioneslk.com/papel-de-fumar/11-raw-n8.html`
  - `https://distribucioneslk.com/papel-de-fumar/12-raw-50-1-1-4.html`

## 5. Ofertas y novedades
- **Ofertas / Rebajas:** `https://distribucioneslk.com/productos-rebajados` y bloque fijo `Ofertas` en barra lateral.
- **Promociones / Outlet:** `https://distribucioneslk.com/119-promociones` y `https://distribucioneslk.com/118-outlet`.
- **Novedades:** `https://distribucioneslk.com/novedades` y pestaña `Nuevos` en portada.

## 6. Avisos (pedido mínimo, cierres, envíos)
- **Solo profesionales:** Barra superior fija: **`Aviso: No aceptamos pedidos de particulares`** (Venerable Capital S.L.).
- **Pedido mínimo y envío:** **Envío gratuito en pedidos mínimos de 80 € (Península y Baleares)**, entrega 48–72 h (máx. 5 días hábiles desde confirmación del pago). Pago por transferencia o contra reembolso; reclamaciones de diferencias en máx. 48 h.
- **Cierres:** No constan avisos de cierre vigentes.
