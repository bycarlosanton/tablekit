# Lanzar gratis en Edge y Firefox (sin pagar nada)

Microsoft dice en su página de desarrolladores que registrarse y enviar extensiones a Edge es gratis. En Firefox solo necesitas una cuenta de Mozilla, que también es gratis; Mozilla no menciona ninguna cuota. La Chrome Web Store (5 USD) queda para cuando haya ingresos: el paquete de Chrome ya está listo.

## Tus pasos, en orden (todos gratis)
1. **Gumroad:** crea la cuenta y el producto siguiendo `GUMROAD_SETUP.md`. Mándame el product_id y el enlace del producto.
2. **Gmail de soporte:** crea uno solo para TableKit y mándame la dirección.
3. **Compra de prueba:** con el código TESTPRO100 (`GUMROAD_SETUP.md` §7). Mándame la clave del recibo.
   → Con 1, 2 y 3 dejo la versión final y te paso los dos .zip.
4. **Cuenta de Edge:** https://partner.microsoft.com → regístrate en el programa de Microsoft Edge con una cuenta Microsoft personal (Outlook o la que crees con tu GitHub). Tipo de cuenta: **Individual**. Nombre de publicador: `TableKit` (si está ocupado, `TableKit Tools` o el que prefieras). Acepta el acuerdo tú.
5. **Cuenta de Firefox:** https://addons.mozilla.org → **Log in** → crea tu cuenta de Mozilla con el Gmail de soporte. En el Developer Hub acepta el acuerdo de distribución tú.
6. **Subir a Edge:** Partner Center → Microsoft Edge → **Create new extension** → sube `tablekit-<versión>-edge.zip` → llena las pestañas con `store-listing/edge/listing.md` → **Publish** (manda a revisión).
7. **Subir a Firefox:** Developer Hub → **Submit a New Add-on** → **On this site** → sube `tablekit-<versión>-firefox.zip` → responde con `store-listing/firefox/listing.md` → **Submit Version**.
8. Cuando aprueben, mándame los dos enlaces: los pongo en la web, en Gumroad y en los borradores de lanzamiento.

Enviar a revisión, aceptar acuerdos y crear cuentas te toca a ti. Si una tienda rechaza la extensión, mándame el correo completo y preparo la corrección.

## Qué cambia en Firefox
- El paquete de Firefox es el mismo código con otro manifest (ver `scripts/manifests.mjs`).
- Firefox pide permiso explícito antes de mandar la clave de licencia a Gumroad: aparece solo cuando alguien hace clic en **Activar**. Los usuarios gratis nunca ven ese aviso.
- Pasa la revisión automática de Mozilla (`web-ext lint`) sin errores ni advertencias.
- No lo pude abrir en un Firefox real desde aquí. Antes de enviarlo, pruébalo 2 minutos: en Firefox ve a `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → elige el .zip → abre una página con tablas y prueba **Copiar** y **CSV**.
