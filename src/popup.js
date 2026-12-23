import { CONFIG, isGumroadConfigured } from './config.js';
import { t, localizePage } from './lib/i18n.js';
import { extractTablesInPage } from './lib/extract.js';
import { applyOptions } from './lib/transform.js';
import { toCSV, toTSV, toMarkdown, toJSON } from './lib/formats.js';
import { buildXlsx } from './lib/xlsx.js';
import { localeDefaults } from './lib/numbers.js';

const PRO_ACTS = new Set(['xlsx', 'md', 'json', 'columns']);
const SETTINGS_KEY = 'settings';
const DEFAULT_SETTINGS = { numberFormat: 'auto', delimiter: 'auto', fillMerged: true };

const $ = (sel) => document.querySelector(sel);
const state = {
  pro: false,
  settings: { ...DEFAULT_SETTINGS },
  page: { lang: '', host: '', title: '' },
  tables: [],
  opts: [], // per table: { hasHeader, columns: number[], renames: {}, editing }
};

// ---------- helpers ----------

function setStatus(text, kind = '') {
  const el = $('#status');
  el.textContent = text;
  el.className = `status ${kind}`;
}

function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

function numberDefaults() {
  const fromLocale = localeDefaults(state.page.lang || chrome.i18n.getUILanguage());
  if (state.settings.numberFormat === 'dot') return { ...fromLocale, decimalSep: '.' };
  if (state.settings.numberFormat === 'comma') return { ...fromLocale, decimalSep: ',' };
  return fromLocale;
}

function csvDelimiter() {
  const d = state.settings.delimiter;
  if (d === 'tab') return '\t';
  if (d === ',' || d === ';') return d;
  // Excel in Spanish (and most comma-decimal locales) expects ";".
  return numberDefaults().decimalSep === ',' ? ';' : ',';
}

function slug(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function fileBase(index) {
  const table = state.tables[index];
  const parts = [slug(state.page.host.replace(/^www\./, '')), slug(table?.name) || `table-${index + 1}`];
  return parts.filter(Boolean).join('-') || 'table';
}

function download(filename, data, mime) {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

function processedRows(index) {
  const table = state.tables[index];
  const o = state.opts[index];
  return applyOptions(table.rows, {
    hasHeader: o.hasHeader,
    columns: o.columns,
    renames: o.renames,
  });
}

function needsPro(act, index) {
  if (PRO_ACTS.has(act)) return true;
  return index != null && state.tables[index]?.kind === 'aria';
}

// ---------- rendering ----------

function renderPreview(card, index) {
  const rows = processedRows(index).slice(0, 6);
  const table = card.querySelector('.preview table');
  table.replaceChildren();
  rows.forEach((row, r) => {
    const tr = document.createElement('tr');
    if (r === 0 && state.opts[index].hasHeader) tr.className = 'head';
    row.slice(0, 8).forEach((cell) => {
      const td = document.createElement('td');
      td.textContent = cell;
      td.title = cell;
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });
}

function renderColumnsEditor(card, index) {
  const box = card.querySelector('.columns-editor');
  const o = state.opts[index];
  const original = state.tables[index].rows[0] || [];
  const width = Math.max(0, ...state.tables[index].rows.map((r) => r.length));
  const all = Array.from({ length: width }, (_, i) => i);
  const order = [...o.columns, ...all.filter((i) => !o.columns.includes(i))];
  box.replaceChildren();

  const hint = document.createElement('p');
  hint.className = 'muted';
  hint.textContent = t('columnsHint');
  box.appendChild(hint);

  order.forEach((colIndex) => {
    const row = document.createElement('div');
    row.className = 'col-row';
    const enabled = o.columns.includes(colIndex);

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = enabled;
    cb.setAttribute('aria-label', t('includeColumn', [String(colIndex + 1)]));
    cb.addEventListener('change', () => {
      if (cb.checked) o.columns.push(colIndex);
      else o.columns = o.columns.filter((c) => c !== colIndex);
      if (!o.columns.length) o.columns = [colIndex];
      refreshCard(index);
    });

    const name = document.createElement('input');
    name.type = 'text';
    name.value = o.renames[colIndex] ?? '';
    name.placeholder = original[colIndex] || t('columnN', [String(colIndex + 1)]);
    name.setAttribute('aria-label', t('renameColumn', [String(colIndex + 1)]));
    name.addEventListener('change', () => {
      o.renames[colIndex] = name.value.trim();
      renderPreview(card, index);
    });

    const move = (delta) => {
      const pos = o.columns.indexOf(colIndex);
      const target = pos + delta;
      if (pos < 0 || target < 0 || target >= o.columns.length) return;
      [o.columns[pos], o.columns[target]] = [o.columns[target], o.columns[pos]];
      refreshCard(index);
    };
    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'btn';
    up.textContent = '↑';
    up.disabled = !enabled;
    up.setAttribute('aria-label', t('moveUp'));
    up.addEventListener('click', () => move(-1));
    const down = document.createElement('button');
    down.type = 'button';
    down.className = 'btn';
    down.textContent = '↓';
    down.disabled = !enabled;
    down.setAttribute('aria-label', t('moveDown'));
    down.addEventListener('click', () => move(1));

    row.append(cb, name, up, down);
    box.appendChild(row);
  });
}

function refreshCard(index) {
  const card = document.querySelector(`.card[data-index="${index}"]`);
  if (!card) return;
  renderPreview(card, index);
  const rows = processedRows(index);
  const width = rows[0] ? rows[0].length : 0;
  card.querySelector('.card-meta').textContent =
    t('tableSize', [String(Math.max(0, rows.length - (state.opts[index].hasHeader ? 1 : 0))), String(width)]) +
    (state.tables[index].kind === 'aria' ? ` · ${t('divGrid')}` : '') +
    (state.tables[index].truncated ? ` · ${t('truncated')}` : '');
  if (state.opts[index].editing) renderColumnsEditor(card, index);
}

function renderTables() {
  const list = $('#tables');
  list.replaceChildren();
  const tpl = $('#table-template');
  state.tables.forEach((table, index) => {
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.index = String(index);
    localizePage(node);
    node.querySelector('.card-title').textContent = table.name || t('tableN', [String(index + 1)]);
    const header = node.querySelector('.has-header');
    header.checked = state.opts[index].hasHeader;
    header.addEventListener('change', () => {
      state.opts[index].hasHeader = header.checked;
      refreshCard(index);
    });
    if (table.kind === 'aria') {
      node.querySelectorAll('.act[data-act="copy"], .act[data-act="csv"]').forEach((b) => {
        b.classList.add('pro');
        b.insertAdjacentHTML('beforeend', ' <span class="lock" aria-hidden="true">🔒</span>');
      });
    }
    node.querySelectorAll('.act').forEach((btn) => {
      btn.addEventListener('click', () => onAction(btn.dataset.act, index));
    });
    list.appendChild(node);
    refreshCard(index);
  });
}

function renderPro() {
  document.body.classList.toggle('is-pro', state.pro);
  $('#pro-badge').hidden = !state.pro;
  $('#get-pro').hidden = state.pro;
}

async function renderLicense(status) {
  const el = $('#license-state');
  const remove = $('#remove-license');
  el.className = 'muted';
  if (status.pro && status.inGrace) {
    el.textContent = t('licenseGrace', [String(status.daysLeftOffline)]);
  } else if (status.pro) {
    el.textContent = t('licenseActive', [status.keyEnd || '']);
    el.className = 'ok';
  } else if (status.status === 'revoked') {
    el.textContent = t('licenseRevoked');
    el.className = 'error';
  } else if (status.status === 'active' && status.expiredOffline) {
    el.textContent = t('licenseOfflineExpired');
    el.className = 'error';
  } else {
    el.textContent = isGumroadConfigured() ? t('licenseNone', [CONFIG.PRICE_LABEL]) : t('salesNotOpen');
  }
  remove.hidden = status.status !== 'active' && status.status !== 'revoked';
}

function licenseErrorText(code) {
  const map = {
    not_found: 'licenseNotFound',
    invalid: 'licenseNotFound',
    wrong_product: 'licenseNotFound',
    ended: 'licenseNotFound',
    refunded: 'licenseRefunded',
    chargeback: 'licenseRefunded',
    disputed: 'licenseRefunded',
    offline: 'licenseOffline',
    unavailable: 'licenseOffline',
    not_configured: 'salesNotOpen',
    empty: 'licenseEmpty',
  };
  return t(map[code] || 'licenseOffline');
}

// Firefox only: built-in data collection consent for the license check.
// Chrome and Edge have no `browser` global, so this resolves to true there.
function requestLicenseConsent() {
  const api = globalThis.browser?.permissions;
  if (!api?.request) return Promise.resolve(true);
  try {
    return api.request({ data_collection: ['authenticationInfo'] }).catch(() => true);
  } catch {
    return Promise.resolve(true);
  }
}

// ---------- actions ----------

function showUpsell() {
  $('#upsell').hidden = false;
  $('#upsell-price').textContent = isGumroadConfigured()
    ? t('upsellPrice', [CONFIG.PRICE_LABEL])
    : t('salesNotOpen');
  $('#buy').focus();
}

function buy() {
  if (!isGumroadConfigured()) {
    toast(t('salesNotOpen'));
    return;
  }
  chrome.tabs.create({ url: CONFIG.GUMROAD_PRODUCT_URL });
}

async function onAction(act, index) {
  if (needsPro(act, index) && !state.pro) {
    showUpsell();
    return;
  }
  const rows = processedRows(index);
  const o = state.opts[index];
  const base = fileBase(index);
  switch (act) {
    case 'copy': {
      const ok = await copyText(toTSV(rows));
      toast(ok ? t('copied') : t('copyFailed'));
      break;
    }
    case 'csv':
      download(`${base}.csv`, toCSV(rows, { delimiter: csvDelimiter() }), 'text/csv;charset=utf-8');
      break;
    case 'xlsx': {
      const bytes = buildXlsx([{ name: state.tables[index].name || t('tableN', [String(index + 1)]), rows, hasHeader: o.hasHeader }], {
        convert: true,
        defaults: numberDefaults(),
      });
      download(`${base}.xlsx`, bytes, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      break;
    }
    case 'md':
      download(`${base}.md`, toMarkdown(rows, { hasHeader: o.hasHeader }), 'text/markdown;charset=utf-8');
      break;
    case 'json':
      download(`${base}.json`, toJSON(rows, { hasHeader: o.hasHeader }), 'application/json');
      break;
    case 'columns': {
      o.editing = !o.editing;
      const card = document.querySelector(`.card[data-index="${index}"]`);
      card.querySelector('.columns-editor').hidden = !o.editing;
      if (o.editing) renderColumnsEditor(card, index);
      break;
    }
    default:
      break;
  }
}

function exportAll() {
  if (!state.pro) {
    showUpsell();
    return;
  }
  const sheets = state.tables.map((table, i) => ({
    name: table.name || t('tableN', [String(i + 1)]),
    rows: processedRows(i),
    hasHeader: state.opts[i].hasHeader,
  }));
  const bytes = buildXlsx(sheets, { convert: true, defaults: numberDefaults() });
  const name = `${slug(state.page.host.replace(/^www\./, '')) || 'tables'}-all-tables.xlsx`;
  download(name, bytes, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

// ---------- setup ----------

async function loadSettings() {
  const data = await chrome.storage.sync.get(SETTINGS_KEY);
  state.settings = { ...DEFAULT_SETTINGS, ...(data[SETTINGS_KEY] || {}) };
  $('#number-format').value = state.settings.numberFormat;
  $('#delimiter').value = state.settings.delimiter;
}

async function saveSettings() {
  await chrome.storage.sync.set({ [SETTINGS_KEY]: state.settings });
}

async function refreshLicense(force = false) {
  const status = await chrome.runtime.sendMessage({ type: 'license:get', force });
  state.pro = !!status?.pro;
  renderPro();
  await renderLicense(status || {});
  return status;
}

async function scanPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    setStatus(t('cannotRead'), 'error');
    return;
  }
  try {
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractTablesInPage,
      args: [{ fillMerged: state.settings.fillMerged }],
    });
    const result = injection?.result || { tables: [] };
    state.page = { lang: result.lang || '', host: result.host || '', title: result.title || '' };
    state.tables = result.tables || [];
    state.opts = state.tables.map((table) => {
      const width = Math.max(0, ...table.rows.map((r) => r.length));
      return { hasHeader: table.hasHeader, columns: Array.from({ length: width }, (_, i) => i), renames: {}, editing: false };
    });
  } catch {
    setStatus(t('cannotRead'), 'error');
    return;
  }
  if (!state.tables.length) {
    setStatus(t('noTables'));
    return;
  }
  setStatus(state.tables.length === 1 ? t('oneTableFound') : t('tablesFound', [String(state.tables.length)]));
  $('#toolbar').hidden = false;
  renderTables();
}

async function init() {
  localizePage();
  const uiEs = chrome.i18n.getUILanguage().toLowerCase().startsWith('es');
  $('#help-link').href = CONFIG.WEBSITE_URL + (uiEs ? 'es/' : '');

  $('#get-pro').addEventListener('click', showUpsell);
  $('#buy').addEventListener('click', buy);
  $('#close-upsell').addEventListener('click', () => {
    $('#upsell').hidden = true;
  });
  $('#export-all').addEventListener('click', exportAll);
  $('#number-format').addEventListener('change', (e) => {
    state.settings.numberFormat = e.target.value;
    saveSettings();
  });
  $('#delimiter').addEventListener('change', (e) => {
    state.settings.delimiter = e.target.value;
    saveSettings();
  });
  $('#license-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    // Firefox asks the user to allow sending the key to Gumroad. The request
    // must start inside the click handler, before any await.
    const consent = requestLicenseConsent();
    const key = $('#license-key').value;
    const el = $('#license-state');
    el.className = 'muted';
    if (!(await consent)) {
      el.className = 'error';
      el.textContent = t('licenseConsentNeeded');
      return;
    }
    el.textContent = t('checking');
    const res = await chrome.runtime.sendMessage({ type: 'license:activate', key });
    if (res?.pro) {
      $('#license-key').value = '';
      $('#upsell').hidden = true;
      await refreshLicense();
      toast(t('proUnlocked'));
    } else {
      el.className = 'error';
      el.textContent = licenseErrorText(res?.error);
    }
  });
  $('#remove-license').addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ type: 'license:remove' });
    await refreshLicense();
  });

  await loadSettings();
  await Promise.all([refreshLicense(), scanPage()]);
}

init();
