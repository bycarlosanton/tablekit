# Fase 1 — Elección de nicho (20 dic 2026)

Fuentes: solo información pública (Chrome Web Store, Firefox Add-ons, GitHub, DEV Community, AlternativeTo). Los datos de la Chrome Web Store son los que mostraba cada ficha en su copia más reciente (oct–dic 2026); las reseñas con fecha vienen de Firefox Add-ons porque la ficha de Chrome no muestra reseñas sin JavaScript.

## Criterios (1 = malo, 5 = muy bueno)
- **Dem**: demanda (usuarios de los competidores)
- **Bre**: brecha (reseñas negativas, abandono, Pro caro)
- **Cli**: viabilidad 100% del lado del cliente
- **Per**: permisos necesarios (5 = solo activeTab)
- **Rie**: riesgo de rechazo en la tienda (5 = bajo)
- **Pag**: disposición a pagar por un "Pro"
- **ES**: funciona y aporta en inglés y español

## Los 10 candidatos

| # | Candidato | Dem | Bre | Cli | Per | Rie | Pag | ES | Total | Nota corta |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Exportar tablas web a Excel/CSV/Markdown** | 4 | 4 | 5 | 5 | 5 | 4 | 5 | **32** | Líder cobra suscripción; exportar a CSV/XLSX es de pago |
| 2 | Rellenar formularios con datos de prueba (QA) | 4 | 4 | 5 | 4 | 5 | 3 | 5 | 30 | Fake Filler: 400 mil usuarios, sin actualizar desde ago 2024 |
| 3 | Página web a Markdown (notas / contexto para IA) | 4 | 3 | 5 | 4 | 5 | 2 | 4 | 27 | MarkDownload con 209 issues abiertos, pero MarkSnip gratis y activo |
| 4 | Captura de página completa | 5 | 1 | 5 | 4 | 5 | 3 | 4 | 27 | GoFullPage: 11 M usuarios, 4.9★, activo; sin brecha |
| 5 | Visor/formateador de JSON | 5 | 4 | 5 | 2 | 4 | 2 | 3 | 25 | Escándalo de adware, pero ya salieron 5+ alternativas gratis |
| 6 | Cuentagotas / selector de color | 5 | 2 | 5 | 4 | 5 | 1 | 3 | 25 | ColorZilla: 4 M usuarios, sin actualizar desde may 2024; nadie paga |
| 7 | Copiar todas las pestañas como lista/Markdown/CSV | 2 | 3 | 5 | 3 | 5 | 1 | 4 | 23 | Copy All URLs: ~3 mil usuarios; permiso "tabs" da aviso de historial |
| 8 | Imprimir/PDF limpio de una página | 5 | 1 | 4 | 4 | 5 | 2 | 4 | 25 | PrintFriendly: 1 M usuarios, 4.9★, actualizado dic 2026 |
| 9 | Exportar chats de ChatGPT a PDF/Markdown | 3 | 3 | 4 | 3 | 2 | 3 | 4 | 22 | Depende del HTML de un tercero (se rompe seguido) y del uso de su marca |
| 10 | Descargar todas las imágenes de una página | 4 | 2 | 5 | 3 | 3 | 2 | 3 | 22 | Riesgo de derechos de autor y de términos de sitios |

Descartados antes de puntuar por las reglas 5 y 6: extractores de Reddit/LinkedIn y cualquier herramienta que automatice redes sociales.

## Top 3 con evidencia

### 1. Exportar tablas web a Excel / CSV / Markdown — ELEGIDO
- **Demanda:** [Table Capture](https://chromewebstore.google.com/detail/table-capture/iebpjdmgckacbodjpijphcplhebcmeop) tiene ~200 mil usuarios, 4.2★ (604 calificaciones), actualizada oct 2026. Hay decenas de extensiones similares más pequeñas.
- **Brecha (precio):** Table Capture Pro "requiere suscripción anual"; el desarrollador confirma "$12/year for CSV/Excel exports" (reseña en [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/table-capture-firefox/reviews/), 3 jun 2024). [HTML Table Exporter](https://alternativeto.net/software/html-table-exporter/about/) cobra suscripción de $19 a $149/mes.
- **Citas de reseñas** ([Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/table-capture-firefox/reviews/)):
  - 11 feb 2026: "the current model appears to be based on a yearly subscription" (pide un modelo para uso ocasional).
  - 4 nov 2025: "most useful stuff like markdown is paid".
  - 26 abr 2024: "To export to CSV requires upgrade to Pro (paid)".
  - 9 may 2025: "doesn't work any more. never detects any tables".
- **Dolores no resueltos** ([DEV Community](https://dev.to/tachleslabs/how-to-export-an-html-table-to-excel-every-method-that-actually-works-including-the-free-ones-3h75)): la exportación gratis de Table Capture se corta en ~250 filas; las tablas hechas con `div` (no `<table>`) se rompen al copiar; celdas combinadas.
- **Ventaja en español:** ninguna de las fichas revisadas habla de números con formato latino ("1.234,56", "$1,234.56 MXN", "15 %"). Convertirlos a números reales en Excel es un diferenciador concreto para usuarios hispanohablantes.
- **Riesgo honesto:** el nicho está concurrido (aparecieron SheetSnap, TableSnap, HTML Table Exporter y otros en Firefox Add-ons en 2025–2026). Competimos con pago único barato, sin límite de filas en lo gratis, bilingüe y sin red.

### 2. Rellenar formularios con datos de prueba
- [Fake Filler](https://chromewebstore.google.com/detail/fake-filler/bnjjngeaknajbdcgpfkgnonkmififhfo): ~400 mil usuarios, 4.4★ (793), última actualización 3 ago 2024 (más de 12 meses).
- Reseñas en [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/fake-filler/reviews/?score=1): 9 oct 2024, se queja de un error constante y de que no se actualiza hace dos años; 14 oct 2024, "It breaks some websites"; 2018, "doesn't use placeholder texts nor form component names to infer field types".
- Por qué no ganó: menor disposición a pagar (público de QA acostumbrado a herramientas gratis) y necesita escribir en formularios de cualquier sitio, lo que en la tienda se revisa con más cuidado.

### 3. Página web a Markdown
- [MarkDownload](https://github.com/deathau/markdownload): 4 mil estrellas y 209 issues abiertos en GitHub; su versión de Firefox no se actualiza desde el 23 sep 2022 ([Firefox Add-ons](https://addons.mozilla.org/fi/firefox/addon/markdownload)).
- [MarkSnip](https://chromewebstore.google.com/detail/marksnip-markdown-web-cli/kcbaglhfgbkjdnpeokaamjjkddempipm): ~20 mil usuarios, 4.9★, actualizada sep 2026, gratis.
- Por qué no ganó: ya hay un reemplazo gratis, bueno y activo; poca gente pagaría.

## Elección
**Exportador de tablas web** (nombre provisional: "TableKit — Export Tables to Excel, CSV & Markdown"; el nombre final se valida en la Fase 5 contra marcas y fichas existentes).

Permisos previstos: `activeTab`, `scripting`, `storage`, y host `https://api.gumroad.com/*`. Sin `tabs`, sin `<all_urls>`, sin `downloads` (las descargas se hacen con un enlace Blob desde el popup).

## Gratis vs. Pro

**Gratis (útil de verdad):**
- Detecta todas las tablas `<table>` de la página y las previsualiza.
- Copia al portapapeles listo para pegar en Excel o Google Sheets.
- Descarga CSV, sin límite de filas.
- Interfaz en inglés y español.

**Pro (pago único):**
- Exportar a Excel (.xlsx) con números, porcentajes, monedas y fechas convertidos a valores reales, entendiendo formatos en inglés y en español ("1,234.56" y "1.234,56").
- Exportar a Markdown, JSON y HTML limpio.
- Elegir, reordenar y renombrar columnas; quitar filas vacías; rellenar celdas combinadas.
- Exportar todas las tablas de la página a un solo .xlsx (una hoja por tabla).
- Tablas hechas con `div` que usan roles de tabla (ARIA `grid`/`table`).
- Ajustes guardados (delimitador, encabezados, formato de número).

## Precio
**$9 USD pago único.** Por qué: Table Capture cobra $12 al año y HTML Table Exporter $19+/mes; un pago único de $9 se paga solo frente a la suscripción en menos de un año y está dentro del rango $5–$15 del plan. Herramientas de desarrollador similares de pago único están entre $9 y $29.
