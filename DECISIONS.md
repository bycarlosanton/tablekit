# DECISIONS

## 2026-12-20 — Nicho: exportador de tablas web
Por qué: mayor puntuación (32/35) de 10 candidatos. Demanda probada (Table Capture ~200 mil usuarios), disposición a pagar probada (suscripción de $12/año), quejas explícitas sobre el muro de pago y la suscripción, 100% del lado del cliente con solo `activeTab` + `scripting`, bajo riesgo de rechazo y una ventaja clara en español (números con formato latino). Detalle en nicho.md.

## 2026-12-20 — Precio: $9 USD pago único
Por qué: más barato que un año de la competencia ($12/año) y dentro del rango pedido ($5–$15).

## 2026-12-20 — Sin permiso `downloads`
Por qué: las descargas se generan con un enlace Blob desde el popup; así la ficha no muestra el aviso "administrar tus descargas" y hay un permiso menos que justificar.

## 2026-12-20 — Nombre de trabajo: TableKit
Por qué: corto, dice lo que hace en inglés y se entiende en español. En la Chrome Web Store no apareció otra extensión con ese nombre al buscar "TableKit chrome extension". Se revisa otra vez en la Fase 5 antes de subir la ficha.

## 2026-12-20 — JavaScript puro, sin dependencias en la extensión
Por qué: nada que actualizar ni auditar, carga rápida y cero riesgo de código remoto. El .xlsx y el .zip los genera código propio (src/lib/xlsx.js y src/lib/zip.js, formato ZIP sin compresión). Playwright es solo para pruebas en CI y no viaja dentro de la extensión.

## 2026-12-20 — Licencias: 7 días + 14 de gracia = Pro hasta 21 días sin conexión
Por qué: el plan pide revalidar cada 7 días y dar 14 de gracia. Se cuenta desde la última verificación exitosa: del día 7 al 21 se intenta revalidar (máximo una vez por hora) sin quitar Pro; después del día 21 sin poder verificar, Pro se pausa hasta que vuelva la conexión. Reembolso, contracargo o disputa no ganada apagan Pro en la siguiente revalidación. Solo se guarda la clave y fechas, nunca el correo del comprador.

## 2026-12-20 — La revalidación corre al abrir el popup o al iniciar Chrome
Por qué: evita el permiso `alarms` y no despierta al service worker sin necesidad.

## 2026-12-20 — Tablas hechas con `div` (role="grid") son Pro
Por qué: son las más difíciles y las que más piden usuarios de apps web; lo gratis cubre todas las tablas `<table>` sin límite de filas.

## 2026-12-20 — CSV con BOM y separador automático
Por qué: sin BOM, Excel rompe acentos. En configuraciones con coma decimal (español de España, etc.) Excel espera `;`, así que el separador se elige según el formato de números; el usuario lo puede cambiar.

## 2026-12-20 — Celdas que empiezan con = + - @ se protegen en CSV
Por qué: evita inyección de fórmulas al abrir el CSV en una hoja de cálculo; los números negativos no se tocan.

## 2026-12-20 — Licencia MIT del código
Por qué: el repositorio es público por requisito (GitHub Actions y Pages gratis). Se acepta que alguien técnico pueda saltarse la verificación; la venta está en la comodidad, las actualizaciones y el soporte.

## 2026-12-20 — Repositorio creado privado; falta hacerlo público
Por qué: la herramienta de esta sesión solo permite crear repositorios privados. El dueño lo cambia a público en Settings → General → Danger Zone → Change visibility. Hasta entonces Actions consume minutos gratis del plan privado y GitHub Pages no se puede activar (requiere repositorio público en cuentas gratis).

## 2026-12-20 — Producto de Gumroad, enlace de compra y correo de soporte quedan como marcadores
Por qué: dependen de cuentas del dueño. Se cambian en src/config.js; mientras tengan "REPLACE_", la extensión dice que la venta de Pro abre pronto y todo lo gratis funciona.

## 2026-12-20 — Reembolso de 14 días sin preguntas
Por qué: es lo habitual en extensiones de pago único, da confianza para comprar y evita disputas (que cuestan más que un reembolso). La extensión apaga Pro en licencias reembolsadas.

## 2026-12-20 — La prueba de compra se hace como creador con sesión iniciada
Por qué: Gumroad no cobra las compras del propio creador y advierte que pagar con tarjeta real puede suspender la cuenta. El código de descuento del 100% queda como alternativa.

## 2026-12-20 — Correo de soporte: Gmail dedicado
Por qué: El dueño eligió crear un Gmail solo para TableKit, reenviado a su Gmail con una etiqueta, para no publicar su correo personal en la web, la ficha ni la política de privacidad. Mientras no exista, la web y la extensión muestran un marcador ("correo de soporte muy pronto"). Se cambia en `site/config.json` y `src/config.js`.

## 2026-12-20 — Aceptación de la Fase 3: compra con código de descuento del 100%
Por qué: lo pidió el dueño. La compra de creador con sesión iniciada queda como alternativa.

## 2026-12-20 — Publicación automática con la API v2 de la Chrome Web Store
Por qué: la API v1.1 se apaga el 30 de junio de 2027 (guía de migración de Google). El workflow Release sube y envía a revisión solo si existen los secrets CWS_*; si no, deja el .zip en el GitHub Release para subirlo a mano.

## 2026-12-20 — Revisión semanal en GitHub Actions
Por qué: corre gratis, sin depender de esta sesión. Prueba, compila, carga la extensión en Chromium, revisa la web y que la API de licencias de Gumroad responda con una clave inventada; si algo falla abre o comenta un issue con la etiqueta weekly-check.

## 2026-12-20 — Prueba real de licencia en CI con un secret
Por qué: desde este entorno no se puede llamar a api.gumroad.com. Si el dueño guarda la clave de la compra de prueba como secret TEST_LICENSE_KEY, el CI activa Pro en Chromium contra Gumroad de verdad. La clave nunca se escribe en el repositorio.

## 2026-12-23 — Lanzar primero en Edge y Firefox; Chrome después
Por qué: el dueño decidió no gastar por ahora en el registro de la Chrome Web Store. Microsoft indica que registrarse y enviar extensiones a Edge es gratis, y Firefox solo pide una cuenta de Mozilla. El código es el mismo: el build genera un paquete por tienda. El de Chrome queda listo para más adelante.

## 2026-12-23 — Paquete de Firefox con manifest propio
Por qué: Firefox usa `background.scripts` en lugar de service worker, necesita un ID fijo (`tablekit@bycarlosanton.github.io`) y, desde noviembre de 2025, todo add-on nuevo en AMO debe declarar su recolección de datos. La clave de licencia se declara como `authenticationInfo` opcional y se pide permiso solo al hacer clic en Activar, así los usuarios gratis no ven ningún aviso. Mínimo Firefox 140 (escritorio) y 142 (Android). Pasa `web-ext lint` sin advertencias y el CI lo revisa en cada cambio.

## 2026-12-23 — Textos sin "Chrome" en la extensión y la web
Por qué: el mismo producto corre en tres navegadores; los mensajes de error, la web y la política de privacidad hablan del "navegador".
