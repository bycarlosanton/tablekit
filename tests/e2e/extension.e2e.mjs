// End-to-end check in a real Chromium with the built extension loaded.
// Run after `npm run build`:  npx playwright install chromium && npm run test:e2e
import { chromium } from 'playwright';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { extractTablesInPage } from '../../src/lib/extract.js';

const root = new URL('../..', import.meta.url).pathname;
const extPath = join(root, 'dist', 'extension');
const userDataDir = mkdtempSync(join(tmpdir(), 'tablekit-'));
const errors = [];

const context = await chromium.launchPersistentContext(userDataDir, {
  channel: 'chromium',
  headless: true,
  args: [`--disable-extensions-except=${extPath}`, `--load-extension=${extPath}`],
});

try {
  let [worker] = context.serviceWorkers();
  if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
  const extensionId = new URL(worker.url()).host;
  console.log('service worker running:', worker.url());

  // 1. Welcome page opens on install and renders the sample table.
  const welcome = context.pages().find((p) => p.url().includes('/welcome.html')) ||
    (await context.waitForEvent('page', { predicate: (p) => p.url().includes('/welcome.html'), timeout: 10000 }));
  await welcome.waitForLoadState('load');
  assert.ok((await welcome.textContent('h1')).trim().length > 0, 'welcome title is localized');
  assert.equal(await welcome.locator('#sample tbody tr').count(), 3);
  console.log('welcome page ok');

  // 2. Popup page loads without script errors and talks to the service worker.
  const popup = await context.newPage();
  popup.on('pageerror', (e) => errors.push(`popup: ${e.message}`));
  popup.on('console', (m) => m.type() === 'error' && errors.push(`popup console: ${m.text()}`));
  await popup.goto(`chrome-extension://${extensionId}/popup.html`);
  await popup.waitForFunction(() => document.querySelector('#status').textContent.trim().length > 0);
  const license = await popup.evaluate(() => chrome.runtime.sendMessage({ type: 'license:get' }));
  assert.equal(license.pro, false);
  assert.ok((await popup.textContent('#get-pro')).trim().length > 0);
  console.log('popup ok, license state:', JSON.stringify(license));

  // 3. Table extraction on a real page.
  const page = await context.newPage();
  await page.setContent(readFileSync(join(root, 'tests', 'fixtures', 'tables.html'), 'utf8'));
  const result = await page.evaluate(`(${extractTablesInPage.toString()})({})`);
  assert.equal(result.lang, 'es-ES');
  assert.equal(result.tables.length, 3, 'two <table> + one ARIA grid; layout and hidden tables skipped');
  const [simple, spans, grid] = result.tables;
  assert.equal(simple.name, 'Ventas por región');
  assert.deepEqual(simple.rows, [['Región', 'Total', 'Cambio'], ['Norte', '1.234,50 €', '12,5 %'], ['Sur', '980,00 €', '-3 %']]);
  assert.equal(spans.name, 'Merged cells');
  assert.deepEqual(spans.rows, [['Name', 'Name', 'Score'], ['First', 'Last', 'Score'], ['Ada', 'Lovelace', '99']]);
  assert.equal(grid.kind, 'aria');
  assert.deepEqual(grid.rows, [['Ticker', 'Qty'], ['AAA', '10'], ['BBB', '20']]);
  console.log('extraction ok');

  // 4. Optional: real Gumroad license check (set the TEST_LICENSE_KEY repository secret).
  if (process.env.TEST_LICENSE_KEY) {
    const expect = process.env.TEST_LICENSE_EXPECT || 'pro';
    const res = await popup.evaluate((key) => chrome.runtime.sendMessage({ type: 'license:activate', key }), process.env.TEST_LICENSE_KEY);
    console.log('license activation result:', JSON.stringify({ pro: res.pro, error: res.error }));
    if (expect === 'pro') assert.equal(res.pro, true, `test license should unlock Pro (error: ${res.error})`);
    else assert.equal(res.error, expect, `test license should be rejected as ${expect}`);
    console.log('gumroad license ok');
  } else {
    console.log('gumroad license check skipped (no TEST_LICENSE_KEY secret)');
  }

  // 5. Service worker has no errors.
  assert.deepEqual(errors, []);
  console.log('E2E PASSED');
} catch (err) {
  console.error('E2E FAILED:', err.message, errors);
  process.exitCode = 1;
} finally {
  await context.close();
}
