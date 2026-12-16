# Mapa de Proveedoras y Reglas de Uso

> **Regla fundamental de catálogo y precios:**
> **Nuestro catálogo de Totus es la primera y mejor fuente; el PVP siempre sale de nuestro catálogo por tienda; de las distribuidoras solo tomamos coste, lo que falte (ficha, fotos, EAN/referencia, descripción), ofertas y novedades.**

---

## 1. Qué marca o línea se busca en qué distribuidora

| Marca / Línea / Categoría | Distribuidora principal | Alternativa / Notas |
|---|---|---|
| **CBD** (flores, aceites, cosmética, vapers CBD) | **Garden Seeds Trading** (`gardenseedstrading.com`) | — |
| **Parafernalia** (RAW, OCB, Actitube, bongs, grinders) | **Garden Seeds Trading** / **Distribuciones Lion King** (`distribucioneslk.com`) | Garden Seeds para RAW/parafernalia general; Lion King para OCB, Actitube, RAW, bongs y grinders. |
| **Sustitutivo herbal cachimba (0% nicotina)** (`Zombie Herbal`) | **Distribuciones Lion King** (`distribucioneslk.com`) | *Nota: Lion King NO vende tabaco de cachimba con nicotina.* |
| **E-liquids** (`Drifter`, `Just Juice`, `Oil4vap`, `Montreal`, sales/longfills) | **Eciglogistica** (`nueva.eciglogistica.com`) / **Vaperalia** (`vaperalia.es`) | Eciglogistica no tiene marca literal "Vapeo" (los líquidos están en `/liquidos`). |
| **Bombo Bar Juice** | **Vaperalia** (`vaperalia.es`) | — |
| **Líneas Supra Reserve, Kings Crest, Core (tabacos)** | **Vaperalia** (`vaperalia.es`) | *"Subra"* en búsquedas corresponde a **Supra Reserve** (Bombo / Kings Crest). |
| **Bases de glicerina (VG / PG)** | **Vaperalia** (`vaperalia.es`) | Líneas Aromanic, Neo Base, Bombo (`/bases-223`). |
| **OXVA** (`Xlim`, `Nexlim`, pods) | **Eciglogistica** (`nueva.eciglogistica.com`) / **Vaperalia** (`vaperalia.es`) | — |
| **Vaporesso** (`XROS`, `Luxe`, `Vibe`, resistencias GTX) | **Eciglogistica** (`nueva.eciglogistica.com`) / **Vaperalia** (`vaperalia.es`) | — |
| **VOOPOO** y **Lost Vape** | **Vaperalia** (`vaperalia.es`) | — |
| **Cachimbas, cazoletas y complementos** (multimarca) | **Shishalogic** (`shishalogic.com`) / **La Cápsula** (`lacapsula.b2b.stockagile.com`) | Shishalogic: 24 marcas de cachimbas + cazoletas HC y complementos. La Cápsula: portal cerrado Stockagile B2B. |
| **Cachimbas y complementos Cold Smoke** (marca propia) | **Coldsmoke** (`coldsmoke.es`) | También presente en Shishalogic como marca. |

---

## 2. Estado técnico de acceso B2B en Totus (`totus-product-vision`)

| Distribuidora | ¿En `Sistema > APIs`? | Captcha | Login servidor (`reason`) | IVA en coste | Pedido mínimo / Envío gratis | Ficha detallada |
|---|---|---|---|---|---|---|
| **Garden Seeds** | Sí (`gardenseedstrading.com`) | Sí (anti-bot/captcha) | `false` (`no_login_form`) | Sin IVA (en promo portada) | Sin mínimo público | [garden_seeds.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/garden_seeds.md) |
| **Distribuciones Lion King** | **No** | No | `false` (`no_account`) | Contradicción legal (verificar con sesión) | Envío gratis desde 80 € | [distribuciones_lion_king.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/distribuciones_lion_king.md) |
| **Eciglogistica** | Sí (con URLs 404 `/my-account/` y `/login`; real `/entrar`) | No | `HTTP 403` desde servidor | **Sin IVA** | Sin pedido mínimo · Gratis >100 € | [eciglogistica.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/eciglogistica.md) |
| **Vaperalia** | Sí (dominio guardado como URL producto y `/iniciar-sesion` 404; real `/autenticacion`) | Sí (reCAPTCHA) | `false` (`no_login_form` / `captcha`) | **Sin IVA** (+ Imp. Especial desglosado) | No especificado público · Cierre 8/12 | [vaperalia.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/vaperalia.md) |
| **La Cápsula** | Sí (`lacapsula.b2b.stockagile.com`) | No | **`true`** (`Sesión B2B iniciada`) | Pendiente (tras login) | Pendiente (tras login) | [la_capsula.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/la_capsula.md) |
| **Shishalogic** | Sí (`shishalogic.com`) | No | **`true`** (`Sesión B2B iniciada`) | **Sin IVA** | Mínimo 100 € · Gratis >350 € | [shishalogic.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/shishalogic.md) |
| **Coldsmoke** | Sí (`coldsmoke.es`) | No | **`true`** (`Sesión B2B iniciada`, coste vacío en ficha probada) | **Sin IVA** | Sin mínimo (0 €) · Gratis >100 € + IVA | [coldsmoke.md](file:///c:/Users/horti/OneDrive/Apps/totusAntigravity/codigo-fuente/_conocimiento/proveedoras/coldsmoke.md) |
