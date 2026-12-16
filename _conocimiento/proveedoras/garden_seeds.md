# Ficha de Proveedora: Garden Seeds Trading

- **Dominio principal:** `https://www.gardenseedstrading.com/`
- **Especialidad:** CBD y parafernalia (además de semillas y artículos de fumador).
- **Configuración en Totus (`Sistema > APIs`):** Configurada como `gardenseedstrading.com` con URL de acceso `https://gardenseedstrading.com/index.php` (usuario y contraseña guardados cifrados en servidor).

## 1. Login, captcha y resultado del servidor
- **URL de login:** `https://www.gardenseedstrading.com/index.php` (botón `Iniciar Sesión` en cabecera).
- **Captcha:** **Sí** — al abrir `Iniciar Sesión` en navegador salta verificación anti-bot / captcha (`BOT_CHECK_DETECTED`).
- **Sesión en navegador:** No había sesión abierta durante la auditoría.
- **Resultado del login del servidor (`totus-product-vision`):**
  - `loggedIn`: `false`
  - `reason`: `no_login_form` (*"Sin sesión B2B: no se encontró el formulario de acceso. El coste queda vacío."*)
  - **Diagnóstico:** `login_get` y `login_discover` devuelven `301`/`200` hacia `/index.php` sin localizar el formulario de acceso (y en navegador real salta anti-bot/captcha).

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** **Oculto sin sesión abierta** (tanto en listados de categoría/marca como en la ficha de producto no aparece precio mayorista ni botón de compra). En algunas fichas de CBD muestra únicamente el `PVP recomendado` (ej. `PVP recomendado: 15 €.`).
- **IVA:** En un banner promocional de portada (Zippo RAW) figura explícitamente **`IVA no Inc.`** (*"Por la compra de 600€ en RAW. IVA no Inc."*). Confirmación definitiva del desglose en ficha pendiente de sesión autenticada.

## 3. Estructura de la ficha de producto (vista pública sin sesión)
- **Nombre:** `<h1>` principal.
- **Referencia / EAN:** Muestra código interno (`Cod. 27744`, `Cod. 20368`). **No muestra EAN** de forma pública.
- **Variaciones:** **Sin selector de variaciones** dentro de la ficha; las variantes van en fichas independientes con sufijos en el código (ej. `19691` / `19691A`, `20369` / `20369B`).
- **Fotos:** Imagen principal + galería secundaria cuando aplica (ej. 2 imágenes en fichas CBD).
- **Stock:** **Oculto sin sesión abierta** (no muestra ni disponibilidad ni unidades).
- **Otros datos:** `Marca`, `Dimensiones`, `Unidades/bulto` y aviso legal en CBD. *(Nota: algún enlace de banner en portada, como `/producto/34824B`, devolvió HTTP 404).*

## 4. Marcas y líneas principales (URLs reales)
- **Índice de marcas:** `https://www.gardenseedstrading.com/marcas`
- **CBD (`CAÑAMO CBD`):**
  - `CBD Enjoy`: `https://www.gardenseedstrading.com/seccion/510/CBD%20Enjoy/1`
  - `CBD La Cosechera`: `https://www.gardenseedstrading.com/seccion/495/CBD%20La%20Cosechera/1`
  - Productos reales:
    - `https://www.gardenseedstrading.com/producto/27744/Ca%C3%B1amo-Cbd-Enjoy-Small-Buds-Amnesia-Owl-10-gr.`
    - `https://www.gardenseedstrading.com/producto/27745/Ca%C3%B1amo-Cbd-Enjoy-Small-Buds-Berry-Bunny-10-gr.`
    - `https://www.gardenseedstrading.com/producto/27834/Ca%C3%B1amo-Cbd-Enjoy-Small-Buds-Camouflage-10-gr.`
- **Parafernalia:** `https://www.gardenseedstrading.com/seccion/124/Parafernalia/1`
  - Productos reales:
    - `https://www.gardenseedstrading.com/producto/20368/Alfombra-Raw-Bamboo-76x47-cm.`
    - `https://www.gardenseedstrading.com/producto/20369/Bolso-Raw-Black`
    - `https://www.gardenseedstrading.com/producto/20369B/Bolso-Raw-Brown`
- **RAW:** `https://www.gardenseedstrading.com/marca/RAW`
  - Productos reales:
    - `https://www.gardenseedstrading.com/producto/19691/Alfombrilla-Raton-Raw-30x42-cm.`
    - `https://www.gardenseedstrading.com/producto/19445B/Bandeja-Bamboo-Raw-22x20x2-cm.`
    - `https://www.gardenseedstrading.com/producto/30935/Bandeja-Metal-18x12.5-cm.-Raw`
- **Otras líneas visibles en menú:** `Easy Garden Smokers` (`https://www.gardenseedstrading.com/marca/EASY%20GARDEN%20SMOKERS`), `Cannotecnia` (`https://www.gardenseedstrading.com/seccion/378`), `Hashy`, `Hemper`.

## 5. Ofertas y novedades
- **Ofertas / Promociones:** `https://www.gardenseedstrading.com/especial/1/Ofertas/1` y `https://www.gardenseedstrading.com/promociones`.
- **Novedades:** Desplegable `Nuevos Artículos` en cabecera y etiqueta `NOVEDAD` en tarjetas de catálogo.

## 6. Avisos (pedido mínimo, cierres, horario)
- **Pedido mínimo / cierres:** No figuran avisos públicos de pedido mínimo general ni cierres temporales en portada.
- **Horario y sede:** Molina de Segura (Murcia); `Lunes a Viernes 10:00 a 14:00 y 15:30 a 19:30`.
- **Alta de clientes:** `https://www.gardenseedstrading.com/altacliente`.
