// Renders the real popup (dist/extension/popup.html) next to a demo web page and
// saves 1280x800 screenshots for the website and the Chrome Web Store listing.
// The `chrome` API is replaced by a small stub so the popup runs as a normal page;
// the table data comes from running the real extractor on the demo page.
// Usage: npm run build && node scripts/screens/screenshots.mjs <outDir>
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { extractTablesInPage } from '../../src/lib/extract.js';

const root = new URL('../..', import.meta.url).pathname;
const outDir = process.argv[2] || join(root, 'dist', 'screenshots');
mkdirSync(outDir, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = p.startsWith('/ext/') ? join(root, 'dist', 'extension', p.slice(5)) : join(root, 'scripts', 'screens', p.slice(1));
  if (!existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;

const messages = {
  en: JSON.parse(readFileSync(join(root, 'src/_locales/en/messages.json'), 'utf8')),
  es: JSON.parse(readFileSync(join(root, 'src/_locales/es/messages.json'), 'utf8')),
};

function stub({ lang, pro, extraction }) {
  const msgs = messages[lang];
  return `
    window.chrome = {
      i18n: {
        getMessage: (k, subs) => { const m = ${JSON.stringify(msgs)}[k]; if (!m) return ''; const s = [].concat(subs || []); return m.message.replace(/\\$(\\d)/g, (_, i) => s[i - 1] ?? ''); },
        getUILanguage: () => ${JSON.stringify(lang === 'es' ? 'es-ES' : 'en-US')},
      },
      runtime: { id: 'demo', sendMessage: async () => (${JSON.stringify(pro ? { pro: true, status: 'active', keyEnd: 'A1B2' } : { pro: false, status: 'none' })}), getURL: (p) => p },
      storage: { sync: { get: async () => ({}), set: async () => {} } },
      tabs: { query: async () => [{ id: 1 }], create: async () => {} },
      scripting: { executeScript: async () => [{ result: ${JSON.stringify(extraction)} }] },
    };`;
}

const browser = await chromium.launch();
async function extract(demo) {
  const page = await browser.newPage();
  await page.goto(`${base}/${demo}`);
  const result = await page.evaluate(`(${extractTablesInPage.toString()})({})`);
  await page.close();
  return result;
}

async function shot(name, { lang, pro, demo, after }) {
  const extraction = await extract(demo);
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, colorScheme: 'light' });
  const page = await context.newPage();
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#dfe3e8;font-family:system-ui">
    <div style="height:40px;background:#f1f3f4;border-bottom:1px solid #ccc;display:flex;align-items:center;gap:10px;padding:0 14px">
      <div style="flex:1;background:#fff;border-radius:16px;height:26px;display:flex;align-items:center;padding:0 12px;color:#555;font-size:13px">example.com/reports/q4</div>
      <img src="${base}/ext/icons/icon-32.png" width="22" height="22" style="outline:2px solid #1f6feb;border-radius:6px">
    </div>
    <iframe src="${base}/${demo}" style="border:0;width:1280px;height:760px;display:block"></iframe>
    <iframe id="popup" src="${base}/ext/popup.html" style="position:absolute;top:44px;right:14px;width:460px;height:600px;border:0;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.28);background:#fff"></iframe>
  </body></html>`);
  // Inject the stub into the popup frame before its scripts run: reload it with an init script.
  await context.addInitScript({ content: stub({ lang, pro, extraction }) });
  await page.evaluate(() => { const f = document.getElementById('popup'); f.src = f.src; });
  const frame = page.frameLocator('#popup');
  await frame.locator('.card').first().waitFor();
  if (after) await after(frame);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(outDir, `${name}.png`) });
  await context.close();
  console.log('saved', name);
}

await shot('shot-en-popup', { lang: 'en', pro: false, demo: 'demo-en.html' });
await shot('shot-en-columns', {
  lang: 'en',
  pro: true,
  demo: 'demo-en.html',
  after: async (f) => {
    await f.locator('.card').first().locator('[data-act="columns"]').click();
    const editor = f.locator('.card').first().locator('.columns-editor');
    await editor.locator('input[type=checkbox]').nth(4).uncheck();
    await editor.locator('input[type=text]').nth(2).fill('Revenue (USD)');
    await editor.locator('input[type=text]').nth(2).dispatchEvent('change');
  },
});
await shot('shot-en-upsell', {
  lang: 'en',
  pro: false,
  demo: 'demo-en.html',
  after: async (f) => {
    await f.locator('.card').first().locator('[data-act="xlsx"]').click();
    await f.locator('#upsell').scrollIntoViewIfNeeded();
  },
});
await shot('shot-es-popup', { lang: 'es', pro: true, demo: 'demo-es.html' });

await browser.close();
server.close();
