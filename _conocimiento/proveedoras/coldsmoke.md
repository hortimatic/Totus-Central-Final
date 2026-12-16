# Ficha de Proveedora: Coldsmoke

- **Dominio principal:** `https://www.coldsmoke.es/` (WooCommerce).
- **Especialidad:** Cachimbas y complementos de marca propia **Cold Smoke** (y algún accesorio puntual de terceros como 3DS).
- **Configuración en Totus (`Sistema > APIs`):** Configurada como `coldsmoke.es` con URL de acceso `https://www.coldsmoke.es/mi-cuenta/edit-account/`.

## 1. Login, captcha y resultado del servidor
- **URL de login:** `https://www.coldsmoke.es/mi-cuenta/` (mismo formulario WooCommerce que `/mi-cuenta/edit-account/`).
- **Captcha:** **No** tiene captcha real en el formulario de acceso.
- **Sesión en navegador:** No había sesión abierta durante la auditoría.
- **Resultado del login del servidor (`totus-product-vision`):**
  - `loggedIn`: `true` (`reason`: `null`) — *"Sesión B2B iniciada: el coste es el precio de mayorista que ve tu cuenta. La sesión queda guardada cifrada para las próximas importaciones de esta web."*
  - *Nota:* En la prueba sobre `vitta-mini-sea-base` la sesión entró correctamente, pero la ficha devolvió `No hay coste neto: indícalo para controlar el margen.` (pendiente revisar la extracción del precio profesional de WooCommerce en `totus-product-vision`).

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** En modo público muestra el `P.V.P. recomendado` (cuando aplica) y oculta el mayorista bajo el aviso **`Tu precio profesional 00,00 € aparece al iniciar sesión`**.
- **IVA:** **Sin IVA** (tanto en portada como en `https://www.coldsmoke.es/condiciones_compra/` especifican que los precios no incluyen IVA; se suma en el carrito).

## 3. Estructura de la ficha de producto
- **Nombre:** `<h1>` principal + `Marca` (`Cold Smoke`).
- **Referencia / EAN:** Muestra `Ref.` numérica (ej. `3306`, `1278`, `5001`) y peso en la pestaña `Ficha técnica`. **No muestra EAN** público.
- **Variaciones:** No usa desplegables dentro de la ficha; cada variante (color/talla) tiene **ficha y referencia propias**, enlazadas mediante swatches circulares `Colores disponibles`.
- **Fotos:** Galería WooCommerce.
- **Stock:** Indicador `En stock` en ficha y filtro `Solo en stock` en listados.

## 4. Marcas y líneas principales (URLs reales)
- **Marca propia Cold Smoke** (gamas de cachimbas: *Nano Warrior*, *Vitta Max*, *Arrow Mini*, *Vitta Mini*, *Etron Max*):
  - Catálogo tienda: `https://www.coldsmoke.es/tienda/`
  - Cachimbas: `https://www.coldsmoke.es/categoria-producto/cachimbas-cold-smoke/`
  - Accesorios/Hornillos: `https://www.coldsmoke.es/categoria-producto/accesorios/hornillos/`
  - Bases/Boquillas/Mangueras/Cazoletas: `/categoria-producto/bases/`, `/categoria-producto/boquillas/`, `/categoria-producto/mangueras/`, `/categoria-producto/cazoletas/`
- **URLs reales de productos:**
  - `https://www.coldsmoke.es/producto/vitta-mini-sea-base/`
  - `https://www.coldsmoke.es/producto/rejilla-proteccion-para-hornillo/`
  - `https://www.coldsmoke.es/producto/pack-lanyard-cs-classic/`

## 5. Ofertas y novedades
- **Ofertas / Novedades:** No tiene sección pública dedicada en menú o footer; en portada muestra bloques **Destacados** (hacia `/tienda/`) y banners puntuales de lanzamiento (ej. `https://www.coldsmoke.es/mangueras-spyro/`).

## 6. Avisos (pedido mínimo, cierres, envíos)
- **Pedido mínimo:** **Sin pedido mínimo (0 €)**.
- **Envío gratis:** Desde **100 € + IVA** en Península.
- **Alta y pagos:** Venta exclusiva a profesionales (alta en máx. 24 h adjuntando modelo 036); pago por transferencia bancaria (cancelación automática a los 3 días si no se abona).
- **Cierres:** Sin avisos de cierre temporal vigentes.
