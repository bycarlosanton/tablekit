# GUMROAD_SETUP — producto TableKit Pro

Todo lo de abajo es para copiar y pegar en Gumroad. Tú creas la cuenta, conectas el cobro y pegas; yo después pongo el `product_id` en el código y probamos la compra sin cobrar dinero real.

Fuentes de Gumroad usadas: [License keys](https://gumroad.com/help/article/76-license-keys), [Testing a purchase](https://gumroad.com/help/article/62-testing-a-purchase.html), [Discount codes](https://gumroad.com/help/article/128-discount-codes).

---

## 1. Crear el producto

1. En Gumroad: **Products → New product**.
2. Tipo: **Digital product**.
3. **Name:** `TableKit Pro`
4. **Price:** `9` USD. Desactiva "Allow customers to pay what they want" (o déjalo con mínimo 9, como prefieras).
5. **URL / permalink:** `tablekit-pro` (si Gumroad lo deja; si no, el que proponga).

## 2. Descripción (pégala tal cual; inglés arriba y español abajo)

```
Turn any table on a web page into a clean Excel file in one click.

TableKit is a browser extension for Edge, Firefox and Chrome. The free version copies tables and exports CSV with no row limit. TableKit Pro unlocks:

• Excel (.xlsx) with real numbers, percentages, money and dates, so SUM and filters just work
• Understands both 1,234.56 and 1.234,56 (English and Spanish/European formats)
• Markdown and JSON export
• Pick, reorder and rename columns before exporting
• Every table on a page into one workbook, one sheet per table
• Web-app grids built without <table>

Private by design: tables are processed in your browser and never uploaded. No account, no tracking.

One payment, no subscription. Updates included.

How to activate: install TableKit from your browser's add-on store, open it on any page, click "Pro license", paste the license key from your receipt and click Activate.

—

Convierte cualquier tabla de una página web en un Excel limpio con un clic.

TableKit es una extensión para Edge, Firefox y Chrome. La versión gratis copia tablas y exporta CSV sin límite de filas. TableKit Pro desbloquea:

• Excel (.xlsx) con números, porcentajes, dinero y fechas reales, para que SUMA y los filtros funcionen
• Entiende 1,234.56 y 1.234,56 (formatos de inglés y de español)
• Exportación a Markdown y JSON
• Elegir, reordenar y renombrar columnas antes de exportar
• Todas las tablas de una página en un solo libro, una hoja por tabla
• Cuadrículas de apps web hechas sin <table>

Privado por diseño: las tablas se procesan en tu navegador y nunca se suben. Sin cuenta y sin rastreo.

Un solo pago, sin suscripción. Actualizaciones incluidas.

Cómo activarlo: instala TableKit desde la tienda de extensiones de tu navegador, ábrelo en cualquier página, haz clic en "Licencia Pro", pega la clave de tu recibo y haz clic en Activar.
```

**Summary / resumen corto (si Gumroad lo pide):**
`Clean Excel exports from any web table. One-time payment. / Excel limpio desde cualquier tabla web. Pago único.`

## 3. Imágenes

- **Cover:** `marketing/gumroad/cover-1280x720.png`
- **Thumbnail:** `marketing/gumroad/thumbnail-600x600.png`

## 4. Clave de licencia única por venta (obligatorio)

1. Abre la pestaña **Content** del producto.
2. Clic en **Insert → License key**. Con eso Gumroad genera una clave única en cada venta y la muestra al comprador.
3. En ese mismo bloque aparece el **product_id**. Cópialo y mándamelo por aquí (no es secreto; solo identifica el producto). Yo lo pongo en `src/config.js`.
4. Copia también el enlace público del producto (algo como `https://TU-USUARIO.gumroad.com/l/tablekit-pro`) y mándamelo.

Texto para poner arriba del bloque de licencia, en **Content**:

```
Thanks for buying TableKit Pro!

1. Install TableKit for your browser (Edge, Firefox or Chrome): links on https://bycarlosanton.github.io/tablekit/
2. Click the TableKit icon on any page → "Pro license".
3. Paste the key below and click Activate.

Need help? Write to the support address on the website and include this key.

—

¡Gracias por comprar TableKit Pro!

1. Instala TableKit en tu navegador (Edge, Firefox o Chrome): enlaces en https://bycarlosanton.github.io/tablekit/es/
2. Haz clic en el ícono de TableKit en cualquier página → "Licencia Pro".
3. Pega la clave de abajo y haz clic en Activar.

¿Necesitas ayuda? Escribe al correo de soporte de la web e incluye esta clave.
```

## 5. Mensaje después de la compra (Receipt / "Custom message" en Settings del producto)

```
Your license key is in this receipt. Open TableKit → "Pro license" → paste it → Activate. Paste it once in each browser where you use TableKit.
Tu clave de licencia está en este recibo. Abre TableKit → "Licencia Pro" → pégala → Activar. Pégala una vez en cada navegador donde uses TableKit.
```

## 6. Política de reembolso

Propuesta: 14 días sin preguntas. Es lo normal en extensiones de pago único y reduce disputas (las disputas cuestan más que el reembolso). Si alguien pide reembolso, Pro se apaga solo en su navegador en la siguiente revisión (máximo 7 días).

```
14-day refund, no questions asked. Reply to your receipt or write to support within 14 days of purchase. Refunded licenses stop unlocking Pro.
Reembolso en 14 días sin preguntas. Responde a tu recibo o escribe a soporte dentro de los 14 días posteriores a la compra. Las licencias reembolsadas dejan de desbloquear Pro.
```

## 7. Prueba de compra de punta a punta (sin cobrar dinero real)

La Fase 3 se da por buena solo cuando esta compra de prueba desbloquea Pro. **No pagues con una tarjeta real**: Gumroad puede suspender la cuenta por comprar sus propios productos.

1. En Gumroad: **Checkout → Discounts → New discount**. Código: `TESTPRO100`, **100%** de descuento, solo para TableKit Pro, **Limit quantity: 1**.
2. Abre la página pública del producto, haz clic en **I want this!**, escribe el código `TESTPRO100` y completa la compra de $0.
3. Te llega el recibo con la clave de licencia.
4. Mándame la clave por aquí (es de una venta de prueba de $0 y no da acceso a tu cuenta). Yo la verifico contra la API de Gumroad, confirmo que no cuenta como reembolsada y la pruebo en la extensión con el product_id real.
5. Para probar el reembolso: en **Sales**, abre esa venta y haz clic en **Refund**. Me avisas y confirmo que Gumroad la marca como reembolsada y que la extensión apaga Pro.
6. Al terminar, borra o desactiva el código `TESTPRO100`.

Alternativa si el código de 100% no te deja terminar: con tu sesión de Gumroad iniciada, compra tu propio producto; Gumroad muestra un aviso de compra de prueba y no cobra.

## 8. Lo que no se toca

- No pongas límite de usos a la licencia: la extensión no lo usa y solo confundiría a los compradores.
- No cambies el precio sin avisarme: el texto "$9" también aparece en la extensión y en la web (ver MAINTENANCE.md).
