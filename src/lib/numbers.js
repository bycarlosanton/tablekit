// Locale-aware parsing of numbers, percentages, currencies and dates found in
// web tables. Understands both "1,234.56" (English) and "1.234,56" (Spanish).
// Pure functions, no DOM: shared by the popup and the unit tests.

const EMPTY_TOKENS = new Set(['', '-', '–', '—', 'n/a', 'na', 'n/d', 'nd', 's/d', 'null', 'none', '…', '...']);

const CURRENCY_RE =
  /(us\$|usd|mxn|mx\$|eur|gbp|cop|ars|clp|pen|brl|r\$|c\$|a\$|\$|€|£|¥|₩|₹|₽|₺|₱|₡|₲|bs\.|s\/\.)/gi;

const SPACE_RE = /[\s\u00a0\u2009\u202f]/g;

export function isEmptyToken(raw) {
  return EMPTY_TOKENS.has(String(raw ?? '').trim().toLowerCase());
}

/**
 * Splits a raw cell into sign, digits-with-separators and flags.
 * Returns null when the text is clearly not numeric.
 */
function tokenize(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return null;
  let negative = false;
  let percent = false;
  let currency = false;

  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }
  s = s.replace(/\u2212/g, '-'); // unicode minus
  if (/%$/.test(s) || /^%/.test(s)) {
    percent = true;
    s = s.replace(/%/g, '').trim();
  }
  const withoutCurrency = s.replace(CURRENCY_RE, '');
  if (withoutCurrency !== s) {
    currency = true;
    s = withoutCurrency.trim();
  }
  if (s.startsWith('-')) {
    negative = !negative;
    s = s.slice(1).trim();
  } else if (s.startsWith('+')) {
    s = s.slice(1).trim();
  }
  // Currency symbol after the sign, e.g. "-$5"
  const again = s.replace(CURRENCY_RE, '');
  if (again !== s) {
    currency = true;
    s = again.trim();
  }
  s = s.replace(SPACE_RE, '').replace(/'/g, ',');
  if (!/^\d[\d.,]*$/.test(s) && !/^[.,]\d+$/.test(s)) return null;
  if (/[.,]$/.test(s)) return null;
  return { body: s, negative, percent, currency };
}

/** Evidence about which character is the decimal separator in one token. */
function separatorEvidence(body) {
  const dots = (body.match(/\./g) || []).length;
  const commas = (body.match(/,/g) || []).length;
  if (dots && commas) return body.lastIndexOf('.') > body.lastIndexOf(',') ? '.' : ',';
  const sep = dots ? '.' : commas ? ',' : null;
  if (!sep) return null;
  const count = dots || commas;
  if (count > 1) return sep === '.' ? ',' : '.'; // repeated => thousands
  const after = body.length - body.indexOf(sep) - 1;
  if (after !== 3) return sep;
  if (body.indexOf(sep) === 0 || body.startsWith(`0${sep}`)) return sep; // ".500", "0,125"
  return `ambiguous${sep}`; // "1,234": thousands in one locale, decimals in another
}

function validGroups(intPart, thousandsSep) {
  if (!intPart.includes(thousandsSep)) return /^\d+$/.test(intPart);
  const groups = intPart.split(thousandsSep);
  if (!/^\d{1,3}$/.test(groups[0])) return false;
  return groups.slice(1).every((g) => /^\d{3}$/.test(g));
}

/**
 * Parses a numeric token given the decimal separator ('.' or ',').
 * @returns {{value:number, kind:'number'|'percent'|'currency'}|null}
 */
export function parseNumber(raw, decimalSep = '.') {
  const tok = tokenize(raw);
  if (!tok) return null;
  let { body } = tok;

  const dots = (body.match(/\./g) || []).length;
  const commas = (body.match(/,/g) || []).length;
  let decSep = decimalSep;
  if (dots && commas) {
    decSep = body.lastIndexOf('.') > body.lastIndexOf(',') ? '.' : ',';
  } else if ((dots && decimalSep === ',') || (commas && decimalSep === '.')) {
    // Only the "thousands" character is present. If it appears once and is
    // not followed by exactly three digits, it must be a decimal mark.
    const sep = dots ? '.' : ',';
    const count = dots || commas;
    const after = body.length - body.indexOf(sep) - 1;
    if (count === 1 && after !== 3) decSep = sep;
  }
  const thouSep = decSep === '.' ? ',' : '.';
  const decIndex = body.lastIndexOf(decSep);
  let intPart = body;
  let fracPart = '';
  if (decIndex !== -1) {
    if (body.indexOf(decSep) !== decIndex) return null; // two decimal marks
    intPart = body.slice(0, decIndex);
    fracPart = body.slice(decIndex + 1);
    if (!/^\d+$/.test(fracPart)) return null;
  }
  if (intPart === '') intPart = '0';
  if (!validGroups(intPart, thouSep)) return null;
  const digits = intPart.split(thouSep).join('');
  if (digits.length > 15) return null; // beyond double precision: keep as text
  let value = Number(fracPart ? `${digits}.${fracPart}` : digits);
  if (!Number.isFinite(value)) return null;
  if (tok.negative) value = -value;
  if (tok.percent) return { value: value / 100, kind: 'percent' };
  return { value, kind: tok.currency ? 'currency' : 'number' };
}

/**
 * Decides the decimal separator for a whole column by majority of evidence.
 * @param {string[]} values
 * @param {'.'|','} fallback
 */
export function detectDecimalSeparator(values, fallback = '.') {
  let dot = 0;
  let comma = 0;
  let ambiguousDot = 0;
  let ambiguousComma = 0;
  for (const v of values) {
    const tok = tokenize(v);
    if (!tok) continue;
    const ev = separatorEvidence(tok.body);
    if (ev === '.') dot++;
    else if (ev === ',') comma++;
    else if (ev === 'ambiguous.') ambiguousDot++;
    else if (ev === 'ambiguous,') ambiguousComma++;
  }
  if (dot > comma) return '.';
  if (comma > dot) return ',';
  // Only values like "1,234": grouping by thousands is far more common than
  // exactly three decimals, so the ambiguous character is the thousands mark.
  if (ambiguousComma > ambiguousDot) return '.';
  if (ambiguousDot > ambiguousComma) return ',';
  return fallback;
}

const ISO_DATE_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;
const DMY_RE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/;

function validDate(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 9999) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const EXCEL_EPOCH = Date.UTC(1899, 11, 30);

export function toExcelSerial(y, m, d, hh = 0, mm = 0, ss = 0) {
  return (Date.UTC(y, m - 1, d, hh, mm, ss) - EXCEL_EPOCH) / 86400000;
}

/**
 * Parses a date. order is 'dmy' or 'mdy' for slash dates.
 * @returns {{value:number, kind:'date'}|null} value is an Excel serial.
 */
export function parseDate(raw, order = 'dmy') {
  const s = String(raw ?? '').trim();
  let m = s.match(ISO_DATE_RE);
  if (m) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (!validDate(y, mo, d)) return null;
    const hh = Number(m[4] || 0);
    const mi = Number(m[5] || 0);
    const ss = Number(m[6] || 0);
    if (hh > 23 || mi > 59 || ss > 59) return null;
    return { value: toExcelSerial(y, mo, d, hh, mi, ss), kind: m[4] ? 'datetime' : 'date' };
  }
  m = s.match(DMY_RE);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const y = Number(m[3]);
    const [d, mo] = order === 'mdy' ? [b, a] : [a, b];
    if (!validDate(y, mo, d)) return null;
    return { value: toExcelSerial(y, mo, d), kind: 'date' };
  }
  return null;
}

export function detectDateOrder(values, fallback = 'dmy') {
  for (const v of values) {
    const m = String(v ?? '').trim().match(DMY_RE);
    if (!m) continue;
    if (Number(m[1]) > 12) return 'dmy';
    if (Number(m[2]) > 12) return 'mdy';
  }
  return fallback;
}

/** Picks defaults from a BCP-47 language tag, e.g. "es-MX" or "en-US". */
export function localeDefaults(lang) {
  const l = String(lang || '').toLowerCase();
  const commaDecimal = /^(es|pt|fr|de|it|nl|ru|tr|pl|id|da|sv|nb|fi|cs|ro)/.test(l) &&
    !/^es-(mx|us|gt|hn|sv|ni|pa|do|pr|pe)/.test(l);
  const mdy = /^en-(us|ph)$/.test(l) || l === 'en';
  return { decimalSep: commaDecimal ? ',' : '.', dateOrder: mdy ? 'mdy' : 'dmy' };
}

/**
 * Infers how to convert a column. Columns are only converted when every
 * non-empty value parses, so IDs, ZIP codes and mixed text stay as text.
 * @param {string[]} values
 * @param {{decimalSep?:'.'|',', dateOrder?:'dmy'|'mdy'}} defaults
 * @returns {{type:'number'|'date'|'text', decimalSep:'.'|',', dateOrder:'dmy'|'mdy'}}
 */
export function inferColumn(values, defaults = {}) {
  const fallbackSep = defaults.decimalSep || '.';
  const fallbackOrder = defaults.dateOrder || 'dmy';
  const present = values.map((v) => String(v ?? '').trim()).filter((v) => !isEmptyToken(v));
  const result = { type: 'text', decimalSep: fallbackSep, dateOrder: fallbackOrder };
  if (!present.length) return result;

  // Leading zeros (e.g. "007", "01234") mean an identifier, not a quantity.
  const hasLeadingZeroId = present.some((v) => /^0\d+$/.test(v.replace(SPACE_RE, '')));

  const decimalSep = detectDecimalSeparator(present, fallbackSep);
  if (!hasLeadingZeroId && present.every((v) => parseNumber(v, decimalSep))) {
    return { ...result, type: 'number', decimalSep };
  }
  const dateOrder = detectDateOrder(present, fallbackOrder);
  if (present.every((v) => parseDate(v, dateOrder))) {
    return { ...result, type: 'date', dateOrder };
  }
  return result;
}

/**
 * Converts one cell according to its column info.
 * @returns {{t:'n', v:number, fmt:string}|{t:'s', v:string}}
 */
export function convertCell(raw, info) {
  const text = String(raw ?? '');
  if (!info || info.type === 'text' || isEmptyToken(text)) return { t: 's', v: text };
  if (info.type === 'number') {
    const n = parseNumber(text, info.decimalSep);
    if (n) return { t: 'n', v: n.value, fmt: n.kind };
  }
  if (info.type === 'date') {
    const d = parseDate(text, info.dateOrder);
    if (d) return { t: 'n', v: d.value, fmt: d.kind };
  }
  return { t: 's', v: text };
}
