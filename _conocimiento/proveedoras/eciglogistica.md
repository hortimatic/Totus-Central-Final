# Ficha de Proveedora: Eciglogistica

- **Dominio principal activo:** `https://nueva.eciglogistica.com/` (`https://eciglogistica.com/` redirige automáticamente aquí).
- **Especialidad:** E-liquids (Drifter, Just Juice, Oil4vap, Montreal, etc.), pods, resistencias y dispositivos (OXVA Xlim/Nexlim, Vaporesso XROS/Luxe/Vibe).
- **Configuración en Totus (`Sistema > APIs`):** Tiene 2 entradas guardadas:
  - `eciglogistica.com` con URL de acceso `https://eciglogistica.com/my-account/` (devuelve **HTTP 404**).
  - `nueva.eciglogistica.com` con URL de acceso `https://nueva.eciglogistica.com/login` (devuelve **HTTP 404**).

## 1. Login, captcha y resultado del servidor
- **URL real de login:** `https://nueva.eciglogistica.com/entrar` (HTTP 200; enlace `Entrar` en cabecera).
- **Captcha:** **No** tiene captcha en el formulario de `/entrar` (sin reCAPTCHA, hCaptcha ni Turnstile).
- **Sesión en navegador:** No había sesión abierta durante la auditoría.
- **Resultado del login del servidor (`totus-product-vision`):**
  - Al importar `https://nueva.eciglogistica.com/oxva-xlim-4-pod-kit`, el servidor devolvió **`El proveedor respondió HTTP 403.`** (bloqueo WAF/servidor antes de completar la lectura o el login; además, las URLs de login guardadas en `Sistema > APIs` apuntan a `/my-account/` y `/login`, que devuelven 404 frente a `/entrar`).

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** **Oculto sin sesión abierta**. En listados no hay precio y en la ficha aparece el botón gris `REGÍSTRATE` (más `NO HAY DESCUENTOS POR VOLUMEN`). Algunas descripciones muestran `PVP` orientativo en texto (ej. `PVP: 16,90€`).
- **IVA:** **No incluye IVA**. En `https://nueva.eciglogistica.com/condiciones-de-venta` consta literalmente: *«El precio que aparece indicado en todo momento al lado del producto no incluye el IVA.»*

## 3. Estructura de la ficha de producto (vista pública sin sesión)
- **Nombre:** `<h1>` con breadcrumbs superiores (`Inicio > Categoría > Marca > Producto`).
- **Referencia / EAN:** Muestra `Ref.: <código numérico de 8 dígitos>` (ej. `Ref.: 99669838`, `Ref.: 99659978`). **No muestra EAN/GTIN** públicamente ni en JSON-LD.
- **Variaciones:** Botones seleccionables (ej. `RESISTENCIA: 0.4ohm / 0.6ohm / 0.8ohm`) o desplegable `<select>` (`COLOR`), más selector de cantidad.
- **Fotos:** Carrusel de imágenes `.webp` en `https://upload.eciglogistica.com/producto/md/...` con vista por variante/color.
- **Stock:** Badges `¡EN STOCK!` (o `AVÍSAME` cuando está agotado) y fecha estimada de entrega.
- **Otros datos:** `Marca`, pestañas `CARACTERÍSTICAS`, `OPINIONES`, `PREGUNTAS` y bloque `COMPLETA EL PEDIDO`.

## 4. Marcas y líneas principales (URLs reales)
- **E-liquids — Categoría general (`Vapeo` no existe como marca; líquidos en `https://nueva.eciglogistica.com/liquidos`):**
  - `https://nueva.eciglogistica.com/oxva-ox-passion-salts-strawberry-melon-10ml`
  - `https://nueva.eciglogistica.com/herrera-boj-10ml`
  - `https://nueva.eciglogistica.com/oxva-ox-passion-salts-strawberry-raspberry-cherry-10ml`
- **Drifter:**
  - `https://nueva.eciglogistica.com/juice-sauz-drifter-bar-salts-watermelon-ice-10ml`
  - `https://nueva.eciglogistica.com/juice-sauz-drifter-bar-salts-sweet-strawberry-ice-10ml`
  - `https://nueva.eciglogistica.com/juice-sauz-drifter-bar-sweet-strawberry-ice-longfill-24ml`
- **Just Juice:**
  - `https://nueva.eciglogistica.com/just-juice-nic-salts-mango-amp-passion-10ml`
  - `https://nueva.eciglogistica.com/just-juice-ice-nic-salts-citron-coconut-10ml`
  - `https://nueva.eciglogistica.com/just-juice-nic-salts-berry-burst-10ml`
- **Oil4vap:**
  - `https://nueva.eciglogistica.com/oil4vap-nikovap-50vg-50pg-10ml`
  - `https://nueva.eciglogistica.com/oil4vap-salts-bubble-jak-10ml`
  - `https://nueva.eciglogistica.com/oil4vap-iced-menthol-longfill-6ml`
- **Montreal:**
  - `https://nueva.eciglogistica.com/montreal-original-salts-rodeo-10ml`
  - `https://nueva.eciglogistica.com/montreal-original-rodeo-longfill-12ml`
  - `https://nueva.eciglogistica.com/montreal-delights-salts-crunch-10ml`
- **OXVA — Xlim:**
  - `https://nueva.eciglogistica.com/oxva-xlim-go-2-pod-kit`
  - `https://nueva.eciglogistica.com/oxva-xlim-4-pod-kit`
  - `https://nueva.eciglogistica.com/oxva-xlim-replacement-pod-side-fill-2ml-pack-3`
- **OXVA — Nexlim:**
  - `https://nueva.eciglogistica.com/oxva-nexlim-pod-kit`
  - `https://nueva.eciglogistica.com/oxva-nexlim-go-pod-kit`
  - `https://nueva.eciglogistica.com/oxva-nexlim-replacement-pod-pack-3`
- **Vaporesso — XROS:**
  - `https://nueva.eciglogistica.com/vaporesso-xros-5-mini-pod-kit`
  - `https://nueva.eciglogistica.com/vaporesso-xros-5-pod-kit`
  - `https://nueva.eciglogistica.com/vaporesso-xros-series-replacement-pod-corex-3-0-pack-4`
- **Vaporesso — Luxe:**
  - `https://nueva.eciglogistica.com/vaporesso-luxe-xr-max`
  - `https://nueva.eciglogistica.com/vaporesso-luxe-x2-pod-kit`
  - `https://nueva.eciglogistica.com/vaporesso-luxe-x-replacement-pod-2ml-corex-2.0-pack-2`
- **Vaporesso — Vibe:**
  - `https://nueva.eciglogistica.com/vaporesso-vibe-se-2-pod-kit`
  - `https://nueva.eciglogistica.com/vaporesso-vibe-se-2-pod-replacement-top-fill-pack-2`
  - `https://nueva.eciglogistica.com/vaporesso-vibe-se-2-replacement-pod-top-fill-pack-3`
- **Vaporesso — Resistencias (GTX):**
  - `https://nueva.eciglogistica.com/vaporesso-gtx-coil-new-version-pack-5`
  - `https://nueva.eciglogistica.com/vaporesso-gtx-mesh-coil-pack-5`
  - `https://nueva.eciglogistica.com/vaporesso-gtx-dual-mesh-coil-pack-5`

## 5. Ofertas y novedades
- **Novedades:** `https://nueva.eciglogistica.com/novedades` (menú `NOVEDADES`).
- **Ofertas / Liquidación:** `https://nueva.eciglogistica.com/ofertas` (menú `LIQUIDACIÓN`).
- **Próximamente:** `https://nueva.eciglogistica.com/proximamente` (menú `PRÓXIMAMENTE`).

## 6. Avisos (pedido mínimo, cierres, envíos)
- **Pedido mínimo:** **SIN PEDIDO MÍNIMO** (*"Compra sólo lo que necesites"*).
- **Envío gratis:** Pedidos superiores a **100 €** en España península (envíos Express 24/48 h laborables).
- **Cierres / horario:** Sin avisos de cierre extraordinario. Atención al cliente: Lunes–Viernes 8:00–16:00; Sábado y Domingo cerrado.
