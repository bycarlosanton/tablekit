# Subir TableKit a la Chrome Web Store (paso a paso)

Lo haces tú con tu cuenta de Google, porque implica tu cuenta de desarrollador, aceptar términos y enviar a revisión. Todo el texto está listo para copiar y pegar.

## Antes de empezar
- [ ] Cuenta de desarrollador pagada ($5 USD una vez) en https://chrome.google.com/webstore/devconsole
- [ ] En el Developer Dashboard → **Account**: correo de contacto verificado (usa el Gmail de soporte de TableKit).
- [ ] **Trader / Non-trader:** la tienda pide declarar si actúas como comerciante ("trader", por la ley de servicios digitales de la UE). Google lo define por el propósito: actuar con fines de tu negocio o profesión. Como vas a vender Pro, revisa la [guía de Google](https://developer.chrome.com/docs/webstore/program-policies/trader-disclosure) y decide tú. Si eliges trader, Google verifica tus datos (nombre legal y contacto) y los muestra a los usuarios; si eliges non-trader, la ficha avisa que los derechos del consumidor de la UE no aplican. Es una declaración tuya; yo no la marco.
- [ ] Repositorio público y web en vivo (la política de privacidad debe abrir): https://bycarlosanton.github.io/tablekit/privacy/
- [ ] El .zip: descárgalo del último GitHub Release (https://github.com/bycarlosanton/tablekit/releases) o pídemelo.

## 1. Crear el elemento
1. Developer Dashboard → **New item** (Nuevo elemento) → sube `tablekit-<versión>.zip`.
2. Si sale un error de validación, mándame el texto exacto.

## 2. Pestaña "Store listing" (Ficha de la tienda)
- **Description:** pega la de `listing-en.md`.
- **Category:** Productivity → Tools.
- **Language:** English.
- **Graphic assets:**
  - Store icon 128x128: `src/icons/icon-128.png`
  - Screenshots 1280x800 (sube las 5, en orden): carpeta `store-listing/screenshots/`
  - Small promo tile 440x280: `store-listing/promo-small-440x280.png`
  - Marquee 1400x560 (opcional): `store-listing/promo-marquee-1400x560.png`
- **Official URL / Homepage:** https://bycarlosanton.github.io/tablekit/
- **Support URL:** https://bycarlosanton.github.io/tablekit/#faq
- **Ficha en español:** en el selector de idioma agrega **Spanish (Español)** y pega la descripción de `listing-es.md`. Puedes reutilizar las capturas; la 5 está en español.

El nombre y el resumen salen del manifest (en inglés y en español automáticamente), no se escriben aquí.

## 3. Pestaña "Privacy" (Prácticas de privacidad)
Copia cada respuesta de `privacy-practices.md`: propósito único, justificación de cada permiso, "No" a código remoto, uso de datos (solo "Authentication information") y las tres certificaciones. URL de política de privacidad: https://bycarlosanton.github.io/tablekit/privacy/

## 4. Pestaña "Distribution" (Distribución)
- **Payments:** Free of charge (las compras Pro son en Gumroad, fuera de la tienda; está permitido).
- **Visibility:** Public.
- **Regions:** All regions.

## 5. Enviar a revisión
Botón **Submit for review**. Puedes marcar "Publish automatically after review" o publicar a mano después. La revisión suele tardar de unos días a un par de semanas.

## Si te rechazan
Mándame el correo de rechazo completo (el código del motivo, por ejemplo "Purple Potassium" o "Yellow Zinc"). Corrijo lo que pidan, saco una versión nueva y te dejo el .zip y el texto del reenvío listos.

Motivos comunes y cómo ya están cubiertos:
- **Permisos excesivos:** solo `activeTab`, `scripting`, `storage` y el host de Gumroad, cada uno justificado.
- **Código remoto u ofuscado:** todo el JavaScript va en el paquete, sin minificar, sin `eval`.
- **Descripción engañosa o spam de palabras clave:** la descripción dice exactamente lo que hace.
- **Funciones de pago ocultas:** la ficha explica qué es gratis y qué es Pro.
- **Política de privacidad:** publicada y coincide con lo declarado en la pestaña Privacy.

## Después de publicar
1. Copia el enlace de la ficha y mándamelo: lo pongo en la web (`site/config.json`), en el contenido de Gumroad y en los borradores de lanzamiento.
2. Copia el **Item ID** (32 letras) y tu **Publisher ID** (Account → Publisher settings) si quieres publicación automática (ver MAINTENANCE.md).
