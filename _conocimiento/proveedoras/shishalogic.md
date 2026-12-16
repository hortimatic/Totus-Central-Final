# Ficha de Proveedora: Shishalogic

- **Dominio principal:** `https://www.shishalogic.com/` (OpenCart).
- **Especialidad:** Cachimbas, cazoletas (línea propia HispaCachimba HC y marcas internacionales) y complementos.
- **Configuración en Totus (`Sistema > APIs`):** Configurada como `shishalogic.com` con URL de acceso `https://www.shishalogic.com/login`.

## 1. Login, captcha y resultado del servidor
- **URL de login:** `https://www.shishalogic.com/login` (redirige a `https://www.shishalogic.com/index.php?route=account/login`).
- **Captcha:** **No** tiene captcha.
- **Sesión en navegador:** No había sesión abierta durante la auditoría.
- **Resultado del login del servidor (`totus-product-vision`):**
  - `loggedIn`: `true` (`reason`: `null`) — *"Sesión B2B iniciada: el coste es el precio de mayorista que ve tu cuenta. La sesión queda guardada cifrada para las próximas importaciones de esta web."*
  - *Nota:* En la prueba sobre `cachimba-mr-shisha-baby-bronze` la sesión B2B entró correctamente, aunque la tabla tomó el coste de referencia del catálogo (`19.50 €`, `Kit Mr Shisha Baby Pro Red`).

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** En catálogo público aparece oculto con el mensaje `Inicia sesión para ver el precio y comprar`. Tras iniciar sesión se muestra el precio mayorista.
- **IVA:** **`IVA NO INCLUIDO`** (indicado explícitamente en todas las fichas y en las FAQ de portada). *(Nota: sus Términos y Condiciones legales heredados de `hispacachimba.es` mencionan precios con IVA, pero la operativa B2B vigente en fichas y FAQ es sin IVA).*

## 3. Estructura de la ficha de producto
- **Nombre:** `<h1>` principal + `Marca`.
- **Referencia / EAN:** Muestra `Código:` (SKU/modelo, ej. `mr-baby-bronze`, `HC-Kaloud-Cage`, `k-lada-helix`; en ordenación `Ref. Modelo`). **No muestra EAN** público.
- **Variaciones:** Bloque `Opciones disponibles` con selectores visuales/radio (ej. `Color` con 8 colores en manguera K-LADA Helix Alu).
- **Fotos:** Galería con contador (`1 / 2`, `1 / 3`, `1 / 11`) e imágenes múltiples.
- **Stock:** `Disponibilidad: En Stock` / Sin Stock, y en varios artículos tabla de disponibilidad en tiendas físicas (`Tienda Barcelona`, `Tienda Madrid`, `Tienda Sevilla`).

## 4. Marcas y líneas principales (URLs reales)
- **Índice de marcas:** `https://www.shishalogic.com/marcas`
- **Cachimbas** (`https://www.shishalogic.com/cachimbas`, 24 marcas: Aladin, Alpha Hookah, Amotion, Amy Deluxe, Chameleon, Cold Smoke, Cyro, Dash, Diana, Diavla, DMNT, El Bomber, El-Badia, Helium, K-LADA, Medusa, Moze, Mr Shisha, MS MaShisha, Oduman, Steamulation, VZ, Wookah, Zar)
- **Cazoletas** (`https://www.shishalogic.com/cazoletas`): línea propia HispaCachimba HC, Cosmo Bowl, Alpaca Bowl, Artbar, Bakkali, Darkside, Japona, Kong, Oblako.
- **Complementos** (`https://www.shishalogic.com/accesorios`, `/carbones-cachimba`, `/mangueras-cachimba`, `/gestores-de-calor`, `/hornillos-cachimba`, `/bases-cachimba`)
- **URLs reales de productos:**
  - `https://www.shishalogic.com/cachimba-mr-shisha-baby-bronze`
  - `https://www.shishalogic.com/HC-Kaloud-Cage`
  - `https://www.shishalogic.com/manguera-cachimba-manguera-klada-helix-alu`

## 5. Ofertas y novedades
- **Ofertas:** `https://www.shishalogic.com/index.php?route=product/special` (enlazado en footer y banner `Ofertas destacadas`).
- **Novedades:** `https://www.shishalogic.com/novedades.html` y carrusel `Novedades` en portada.

## 6. Avisos (pedido mínimo, cierres, envíos)
- **Pedido mínimo:** **100 €** (cinta superior de portada).
- **Envío gratis:** A partir de **350 €** (envío 24/48 h laborables L-V; pedidos pagados antes de las 14:00 salen el mismo día, salvo **horario de verano del 1 de julio al 15 de septiembre** que se preparan al día siguiente).
- **Cierres:** Sin avisos de cierre extraordinario vigentes. Atención L-V 9:00–18:00.
