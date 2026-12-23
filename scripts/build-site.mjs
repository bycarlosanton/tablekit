// Builds the static website from site/pages/*.html into site/dist/.
// Each page starts with a JSON comment: <!--{"title":"…","description":"…","path":"/…/","lang":"en","alt":"/es/…/"}-->
// Tokens filled from site/config.json: {{CWS_URL}}, {{GUMROAD_URL}}, {{SUPPORT_EMAIL}}, {{PRICE}}, {{BASE}}.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const siteDir = join(root, 'site');
const out = join(siteDir, 'dist');
const config = JSON.parse(readFileSync(join(siteDir, 'config.json'), 'utf8'));
const base = config.baseUrl.replace(/\/$/, '');

const T = {
  en: {
    nav: [['/', 'Home'], ['/guides/', 'Guides'], ['/#faq', 'FAQ'], ['/#pricing', 'Pricing']],
    other: 'Español', soon: 'Coming soon to Edge and Firefox',
    stores: { edgeUrl: 'Get it for Edge — free', firefoxUrl: 'Get it for Firefox — free', chromeWebStoreUrl: 'Get it for Chrome — free' },
    buy: `Get Pro — ${config.price} once`, salesSoon: 'Pro sales open soon',
    footer: [['/privacy/', 'Privacy'], ['/terms/', 'Terms'], ['/refunds/', 'Refunds']],
    support: 'Support', noSupport: 'Support address coming soon',
    tagline: 'Tables never leave your browser.',
  },
  es: {
    nav: [['/es/', 'Inicio'], ['/es/guias/', 'Guías'], ['/es/#faq', 'Preguntas'], ['/es/#precio', 'Precio']],
    other: 'English', soon: 'Muy pronto en Edge y Firefox',
    stores: { edgeUrl: 'Instalar en Edge — gratis', firefoxUrl: 'Instalar en Firefox — gratis', chromeWebStoreUrl: 'Instalar en Chrome — gratis' },
    buy: `Obtener Pro — ${config.price} una vez`, salesSoon: 'La venta de Pro abre pronto',
    footer: [['/es/privacidad/', 'Privacidad'], ['/es/terminos/', 'Términos'], ['/es/reembolsos/', 'Reembolsos']],
    support: 'Soporte', noSupport: 'Correo de soporte muy pronto',
    tagline: 'Las tablas nunca salen de tu navegador.',
  },
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
const href = (p) => `${base}${p}`;

function buttons(lang) {
  const t = T[lang];
  const live = Object.entries(t.stores).filter(([key]) => config[key]);
  const install = live.length
    ? live.map(([key, label], i) => `<a class="btn ${i === 0 ? 'btn-primary' : 'btn-secondary'}" href="${esc(config[key])}" rel="noopener">${label}</a>`).join('')
    : `<span class="btn btn-disabled" aria-disabled="true">${t.soon}</span>`;
  const buy = config.gumroadUrl
    ? `<a class="btn btn-secondary" href="${esc(config.gumroadUrl)}" rel="noopener">${t.buy}</a>`
    : `<span class="btn btn-disabled" aria-disabled="true">${t.salesSoon}</span>`;
  return `<div class="cta">${install}${buy}</div>`;
}

function fill(html, lang) {
  const t = T[lang];
  const email = config.supportEmail
    ? `<a href="mailto:${esc(config.supportEmail)}">${esc(config.supportEmail)}</a>`
    : `<em>${t.noSupport}</em>`;
  return html
    .replaceAll('{{BUTTONS}}', buttons(lang))
    .replaceAll('{{SUPPORT_EMAIL}}', email)
    .replaceAll('{{PRICE}}', esc(config.price))
    .replaceAll('{{BASE}}', base);
}

function layout(meta, body) {
  const lang = meta.lang;
  const t = T[lang];
  const altLang = lang === 'en' ? 'es' : 'en';
  const enPath = lang === 'en' ? meta.path : meta.alt;
  const esPath = lang === 'es' ? meta.path : meta.alt;
  const hreflang = meta.alt
    ? `<link rel="alternate" hreflang="en" href="${href(enPath)}">\n  <link rel="alternate" hreflang="es" href="${href(esPath)}">\n  <link rel="alternate" hreflang="x-default" href="${href(enPath)}">`
    : '';
  const nav = t.nav.map(([p, label]) => `<a href="${href(p)}">${label}</a>`).join('');
  const switcher = meta.alt ? `<a class="lang" href="${href(meta.alt)}" hreflang="${altLang}" lang="${altLang}">${t.other}</a>` : '';
  const footer = t.footer.map(([p, label]) => `<a href="${href(p)}">${label}</a>`).join(' · ');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}">
  <link rel="canonical" href="${href(meta.path)}">
  ${hreflang}
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${href(meta.path)}">
  <meta property="og:image" content="${href('/assets/og.png')}">
  <link rel="icon" href="${href('/assets/icon-128.png')}">
  <link rel="stylesheet" href="${href('/assets/style.css')}">
</head>
<body>
  <a class="skip" href="#main">${lang === 'en' ? 'Skip to content' : 'Saltar al contenido'}</a>
  <header class="site-head">
    <a class="logo" href="${href(lang === 'en' ? '/' : '/es/')}"><img src="${href('/assets/icon-128.png')}" alt="" width="28" height="28"> TableKit</a>
    <nav aria-label="${lang === 'en' ? 'Main' : 'Principal'}">${nav}${switcher}</nav>
  </header>
  <main id="main">
${fill(body, lang)}
  </main>
  <footer class="site-foot">
    <p>${footer} · ${t.support}: ${fill('{{SUPPORT_EMAIL}}', lang)}</p>
    <p class="muted">© 2026 TableKit. ${t.tagline}</p>
  </footer>
</body>
</html>
`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets'), { recursive: true });
for (const f of readdirSync(join(siteDir, 'assets'))) copyFileSync(join(siteDir, 'assets', f), join(out, 'assets', f));

const urls = [];
for (const file of readdirSync(join(siteDir, 'pages')).sort()) {
  const raw = readFileSync(join(siteDir, 'pages', file), 'utf8');
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\n/);
  if (!m) throw new Error(`${file}: missing metadata comment`);
  const meta = JSON.parse(m[1]);
  if (meta.title.length > 65) console.warn(`warning: ${file} title is ${meta.title.length} chars`);
  if (meta.description.length > 160) console.warn(`warning: ${file} description is ${meta.description.length} chars`);
  const html = layout(meta, raw.slice(m[0].length));
  const target = join(out, meta.path, 'index.html');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
  urls.push(meta);
}

writeFileSync(
  join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map((u) => {
    const alts = u.alt
      ? `\n    <xhtml:link rel="alternate" hreflang="${u.lang}" href="${href(u.path)}"/>\n    <xhtml:link rel="alternate" hreflang="${u.lang === 'en' ? 'es' : 'en'}" href="${href(u.alt)}"/>`
      : '';
    return `  <url>\n    <loc>${href(u.path)}</loc>${alts}\n  </url>`;
  })
  .join('\n')}
</urlset>
`,
);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${href('/sitemap.xml')}\n`);
writeFileSync(join(out, '404.html'), layout({ lang: 'en', title: 'Page not found — TableKit', description: 'This page does not exist.', path: '/404.html' }, '<section class="narrow"><h1>Page not found</h1><p><a href="{{BASE}}/">Go to the home page</a> · <a href="{{BASE}}/es/">Ir al inicio en español</a></p></section>'));
writeFileSync(join(out, '.nojekyll'), '');
console.log(`site built: ${urls.length} pages in site/dist`);
