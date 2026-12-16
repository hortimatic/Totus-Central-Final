# Ficha de Proveedora: La Cápsula

- **Dominio principal:** `https://lacapsula.b2b.stockagile.com/` (Stockagile B2B Ecommerce).
- **Especialidad:** Cachimbas y complementos.
- **Configuración en Totus (`Sistema > APIs`):** Configurada como `lacapsula.b2b.stockagile.com` con URL de acceso `https://lacapsula.b2b.stockagile.com/es/accounts/login/`.

## 1. Login, captcha y resultado del servidor
- **URL de login:** `https://lacapsula.b2b.stockagile.com/es/accounts/login/` (tanto la raíz como `/es/` redirigen aquí).
- **Captcha:** **No** tiene captcha.
- **Sesión en navegador:** No había sesión abierta durante la auditoría (catálogo completamente cerrado tras login).
- **Resultado del login del servidor (`totus-product-vision`):**
  - `loggedIn`: `true` (`reason`: `null`) — *"Sesión B2B iniciada: el coste es el precio de mayorista que ve tu cuenta. La sesión queda guardada cifrada para las próximas importaciones de esta web."*
  - *(Probado sobre `https://lacapsula.b2b.stockagile.com/es/` al no tener URLs públicas de producto sin sesión).*

## 2. Precio de mayorista e IVA
- **Dónde sale el precio:** Totalmente oculto tras el login de Stockagile B2B. No es visible sin iniciar sesión.
- **IVA:** No verificable públicamente sin sesión iniciada.

## 3. Estructura de la ficha de producto
- **Accesibilidad pública:** Nula (la plataforma redirige toda petición anónima a `/es/accounts/login/`).
- **Campos (nombre, referencia/EAN, variaciones, fotos, stock):** Pendientes de inspección autenticada dentro del portal Stockagile B2B. *(En nuestro catálogo de Totus existe al menos la familia de referencia, ej. `Capsula Bowl Tower Dark Blue · PVP 12.95 € · Coste 5.00 €`).*

## 4. Marcas y líneas principales (URLs reales)
- **URL base conocida:** `https://lacapsula.b2b.stockagile.com/es/`
- Sin URLs de producto públicas accesibles sin sesión en navegador.

## 5. Ofertas y novedades
- No visibles públicamente sin iniciar sesión en Stockagile B2B.

## 6. Avisos (pedido mínimo, cierres)
- No visibles públicamente sin iniciar sesión.
