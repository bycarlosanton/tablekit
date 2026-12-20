import test from 'node:test';
import assert from 'node:assert/strict';
import { toCSV, toTSV, toMarkdown, toJSON, toHTML, headerKeys } from '../src/lib/formats.js';
import { applyOptions, removeEmptyColumns, selectColumns } from '../src/lib/transform.js';

const rows = [['Name', 'Price'], ['Café "Olé"', '1,50'], ['Line\nbreak', '2']];

test('CSV quotes, BOM and delimiter', () => {
  const csv = toCSV(rows, { delimiter: ';' });
  assert.ok(csv.startsWith('\ufeffName;Price\r\n'));
  assert.ok(csv.includes('"Café ""Olé""";1,50'));
  assert.ok(csv.includes('"Line\nbreak";2'));
  assert.ok(toCSV([['a,b']], { bom: false }).startsWith('"a,b"'));
});

test('CSV neutralizes spreadsheet formulas but keeps negative numbers', () => {
  const csv = toCSV([['=HYPERLINK("x")', '-5', '+1 phone', '@cmd']], { bom: false });
  assert.equal(csv, `"'=HYPERLINK(""x"")",-5,'+1 phone,'@cmd\r\n`);
});

test('TSV flattens tabs and newlines', () => {
  assert.equal(toTSV([['a\tb', 'c\nd']]), 'a b\tc d');
});

test('Markdown escapes pipes and pads rows', () => {
  const md = toMarkdown([['A', 'B'], ['x|y'], ['1', '2']]);
  assert.equal(md, '| A | B |\n| --- | --- |\n| x\\|y |  |\n| 1 | 2 |\n');
});

test('JSON uses unique header keys', () => {
  assert.deepEqual(headerKeys(['a', 'a', ''], 3), ['a', 'a_2', 'column_3']);
  assert.deepEqual(JSON.parse(toJSON([['a', 'a'], ['1', '2']])), [{ a: '1', a_2: '2' }]);
  assert.deepEqual(JSON.parse(toJSON([['1', '2']], { hasHeader: false })), [['1', '2']]);
});

test('HTML escapes content', () => {
  assert.ok(toHTML([['<b>'], ['&']]).includes('<th>&lt;b&gt;</th>'));
});

test('transform options', () => {
  const out = applyOptions([['A', 'B', ''], [' 1 ', '', ''], ['', '', ''], ['2', 'x', '']], {
    columns: [1, 0, 2], renames: { 0: 'Alpha' }, dropEmptyColumns: true,
  });
  assert.deepEqual(out, [['B', 'Alpha'], ['', '1'], ['x', '2']]);
  assert.deepEqual(removeEmptyColumns([['a', ''], ['b', '']]), [['a'], ['b']]);
  assert.deepEqual(selectColumns([['a', 'b']], [1]), [['b']]);
});
