import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseNumber, detectDecimalSeparator, inferColumn, convertCell, parseDate,
  detectDateOrder, localeDefaults, toExcelSerial, isEmptyToken,
} from '../src/lib/numbers.js';

test('parses English-style numbers', () => {
  assert.deepEqual(parseNumber('1,234.56', '.'), { value: 1234.56, kind: 'number' });
  assert.deepEqual(parseNumber('1,234,567', '.'), { value: 1234567, kind: 'number' });
  assert.deepEqual(parseNumber('0.5', '.'), { value: 0.5, kind: 'number' });
  assert.deepEqual(parseNumber('.5', '.'), { value: 0.5, kind: 'number' });
});

test('parses Spanish-style numbers', () => {
  assert.deepEqual(parseNumber('1.234,56', ','), { value: 1234.56, kind: 'number' });
  assert.deepEqual(parseNumber('1.234.567', ','), { value: 1234567, kind: 'number' });
  assert.deepEqual(parseNumber('12,5', ','), { value: 12.5, kind: 'number' });
  assert.deepEqual(parseNumber('1 234,56', ','), { value: 1234.56, kind: 'number' });
});

test('ambiguous "1,234" follows the column separator', () => {
  assert.equal(parseNumber('1,234', '.').value, 1234);
  assert.equal(parseNumber('1,234', ',').value, 1.234);
});

test('a lone separator not followed by 3 digits is a decimal mark', () => {
  assert.equal(parseNumber('3,5', '.').value, 3.5);
  assert.equal(parseNumber('3.25', ',').value, 3.25);
});

test('currency, percent and negatives', () => {
  assert.deepEqual(parseNumber('$1,234.50', '.'), { value: 1234.5, kind: 'currency' });
  assert.deepEqual(parseNumber('€ 1.234,50', ','), { value: 1234.5, kind: 'currency' });
  assert.deepEqual(parseNumber('MXN 2,500', '.'), { value: 2500, kind: 'currency' });
  assert.deepEqual(parseNumber('15%', '.'), { value: 0.15, kind: 'percent' });
  assert.deepEqual(parseNumber('12,5 %', ','), { value: 0.125, kind: 'percent' });
  assert.equal(parseNumber('-42', '.').value, -42);
  assert.equal(parseNumber('−42', '.').value, -42);
  assert.equal(parseNumber('(1,000)', '.').value, -1000);
  assert.equal(parseNumber('-$5.00', '.').value, -5);
});

test('rejects things that are not numbers', () => {
  for (const s of ['abc', '1.2.3.4', '192.168.0.1', 'Q1 2024', '12-34', '1,2,3', '', '1.', '5 apples', '1234567890123456789']) {
    assert.equal(parseNumber(s, '.'), null, s);
  }
});

test('detects the decimal separator of a column', () => {
  assert.equal(detectDecimalSeparator(['1.234,56', '12,5', '3'], '.'), ',');
  assert.equal(detectDecimalSeparator(['1,234.56', '12.5', '3'], ','), '.');
  // Only "1,234"-style values: treated as thousands whatever the fallback.
  assert.equal(detectDecimalSeparator(['1,234', '5,678', '980'], ','), '.');
  assert.equal(detectDecimalSeparator(['1.234', '980'], '.'), ',');
  assert.equal(detectDecimalSeparator(['0,125', '0,5'], '.'), ',');
  assert.equal(detectDecimalSeparator(['12', '980'], ','), ',');
  assert.equal(detectDecimalSeparator(['1.234.567', '2'], '.'), ',');
});

test('infers column types and keeps identifiers as text', () => {
  assert.equal(inferColumn(['1.234,56', '12,5', '-', '7']).type, 'number');
  assert.equal(inferColumn(['00123', '00456']).type, 'text');
  assert.equal(inferColumn(['12', 'twelve']).type, 'text');
  assert.equal(inferColumn(['2026-01-31', '2026-02-01']).type, 'date');
  assert.equal(inferColumn(['', '—', 'N/A']).type, 'text');
});

test('dates: ISO, day-first and month-first', () => {
  assert.equal(parseDate('2026-01-31').value, toExcelSerial(2026, 1, 31));
  assert.equal(parseDate('31/01/2026', 'dmy').value, toExcelSerial(2026, 1, 31));
  assert.equal(parseDate('01/31/2026', 'mdy').value, toExcelSerial(2026, 1, 31));
  assert.equal(parseDate('31/01/2026', 'mdy'), null);
  assert.equal(parseDate('2026-02-30'), null);
  assert.equal(detectDateOrder(['01/02/2026', '25/02/2026'], 'mdy'), 'dmy');
  assert.equal(detectDateOrder(['02/25/2026'], 'dmy'), 'mdy');
  assert.equal(parseDate('2026-01-31 14:30').kind, 'datetime');
  // Excel serial for 2026-01-31 is 46053.
  assert.equal(toExcelSerial(2026, 1, 31), 46053);
});

test('convertCell produces typed values', () => {
  const info = inferColumn(['$1,000.00', '$250.50']);
  assert.deepEqual(convertCell('$1,000.00', info), { t: 'n', v: 1000, fmt: 'currency' });
  assert.deepEqual(convertCell('N/A', info), { t: 's', v: 'N/A' });
  assert.deepEqual(convertCell('hello', { type: 'text' }), { t: 's', v: 'hello' });
});

test('locale defaults', () => {
  assert.deepEqual(localeDefaults('es-ES'), { decimalSep: ',', dateOrder: 'dmy' });
  assert.deepEqual(localeDefaults('es-MX'), { decimalSep: '.', dateOrder: 'dmy' });
  assert.deepEqual(localeDefaults('en-US'), { decimalSep: '.', dateOrder: 'mdy' });
  assert.deepEqual(localeDefaults('en-GB'), { decimalSep: '.', dateOrder: 'dmy' });
  assert.deepEqual(localeDefaults('de'), { decimalSep: ',', dateOrder: 'dmy' });
  assert.equal(isEmptyToken(' — '), true);
});
