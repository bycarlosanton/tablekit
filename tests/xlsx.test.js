import test from 'node:test';
import assert from 'node:assert/strict';
import { buildXlsx, columnLetter, safeSheetNames } from '../src/lib/xlsx.js';
import { createZip, crc32 } from '../src/lib/zip.js';
import { readZip } from './helpers.js';

test('crc32 matches the reference value', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('zip round-trips', () => {
  const files = readZip(createZip([{ name: 'a.txt', data: 'hola ñ' }, { name: 'dir/b.txt', data: 'x' }]));
  assert.deepEqual(files, { 'a.txt': 'hola ñ', 'dir/b.txt': 'x' });
});

test('column letters', () => {
  assert.deepEqual([0, 25, 26, 27, 701, 702].map(columnLetter), ['A', 'Z', 'AA', 'AB', 'ZZ', 'AAA']);
});

test('sheet names are valid and unique', () => {
  assert.deepEqual(safeSheetNames(['Sales/2026', 'Sales/2026', '', 'x'.repeat(40)]), [
    'Sales 2026', 'Sales 2026 (2)', 'Table 3', 'x'.repeat(31),
  ]);
});

test('xlsx has typed cells, header style and escaped text', () => {
  const bytes = buildXlsx(
    [{ name: 'Ventas', rows: [['Producto', 'Total', 'Cambio', 'Fecha'], ['Café <b>', '$1.234,50', '12,5 %', '31/01/2026'], ['Té', '$99,00', '-3 %', '01/02/2026']] }],
    { defaults: { decimalSep: ',', dateOrder: 'dmy' } },
  );
  const files = readZip(bytes);
  assert.ok(files['[Content_Types].xml']);
  assert.ok(files['xl/workbook.xml'].includes('name="Ventas"'));
  const sheet = files['xl/worksheets/sheet1.xml'];
  assert.ok(sheet.includes('<c r="A1" t="inlineStr" s="1">'));
  assert.ok(sheet.includes('Café &lt;b&gt;'));
  assert.ok(sheet.includes('<c r="B2" s="3"><v>1234.5</v></c>'));
  assert.ok(sheet.includes('<c r="C2" s="2"><v>0.125</v></c>'));
  assert.ok(sheet.includes('<c r="D2" s="4"><v>46053</v></c>'));
  assert.ok(sheet.includes('<pane ySplit="1"'));
  assert.ok(sheet.includes('<autoFilter ref="A1:D3"/>'));
});

test('xlsx without conversion keeps text', () => {
  const files = readZip(buildXlsx([{ name: 'T', rows: [['a'], ['1']], hasHeader: false }], { convert: false }));
  assert.ok(files['xl/worksheets/sheet1.xml'].includes('<t xml:space="preserve">1</t>'));
});
