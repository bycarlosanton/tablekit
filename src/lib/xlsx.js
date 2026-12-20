// Minimal XLSX (Office Open XML) writer with no dependencies.
// Supports several sheets, a bold frozen header with filters, and typed cells
// (numbers, percentages, currency, dates) produced by numbers.js.

import { createZip } from './zip.js';
import { inferColumn, convertCell } from './numbers.js';

const STYLE = { text: 0, header: 1, number: 0, percent: 2, currency: 3, date: 4, datetime: 5 };

function xmlEscape(s) {
  return String(s ?? '')
    // Remove characters that are illegal in XML 1.0.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function columnLetter(index) {
  let n = index + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export function safeSheetNames(names) {
  const used = new Set();
  return names.map((raw, i) => {
    let base = String(raw ?? '').replace(/[[\]:*?/\\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!base) base = `Table ${i + 1}`;
    base = base.replace(/^'+|'+$/g, '').slice(0, 31) || `Table ${i + 1}`;
    let name = base;
    let n = 2;
    while (used.has(name.toLowerCase())) {
      const suffix = ` (${n++})`;
      name = base.slice(0, 31 - suffix.length) + suffix;
    }
    used.add(name.toLowerCase());
    return name;
  });
}

function sheetXml(rows, { hasHeader, convert, defaults }) {
  const width = Math.max(1, ...rows.map((r) => r.length));
  const body = hasHeader ? rows.slice(1) : rows;
  const infos = Array.from({ length: width }, (_, c) =>
    convert ? inferColumn(body.map((r) => r[c]), defaults) : null,
  );

  const widths = Array.from({ length: width }, () => 8);
  const rowXml = rows.map((row, r) => {
    const isHeader = hasHeader && r === 0;
    const cells = [];
    for (let c = 0; c < width; c++) {
      const raw = row[c] ?? '';
      const ref = `${columnLetter(c)}${r + 1}`;
      const len = String(raw).length;
      if (len + 2 > widths[c]) widths[c] = Math.min(60, len + 2);
      if (raw === '' || raw == null) continue;
      if (isHeader) {
        cells.push(`<c r="${ref}" t="inlineStr" s="${STYLE.header}"><is><t xml:space="preserve">${xmlEscape(raw)}</t></is></c>`);
        continue;
      }
      const cell = convertCell(raw, infos[c]);
      if (cell.t === 'n') {
        const s = STYLE[cell.fmt] ?? STYLE.number;
        cells.push(`<c r="${ref}" s="${s}"><v>${cell.v}</v></c>`);
      } else {
        cells.push(`<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(cell.v)}</t></is></c>`);
      }
    }
    return `<row r="${r + 1}">${cells.join('')}</row>`;
  });

  const lastRef = `${columnLetter(width - 1)}${Math.max(rows.length, 1)}`;
  const views = hasHeader && rows.length > 1
    ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
    : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
  const cols = `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`;
  const filter = hasHeader && rows.length > 1 ? `<autoFilter ref="A1:${lastRef}"/>` : '';

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<dimension ref="A1:${lastRef}"/>${views}${cols}<sheetData>${rowXml.join('')}</sheetData>${filter}</worksheet>`
  );
}

const STYLES_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd hh:mm"/></numFmts>' +
  '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
  '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="6">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '</cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  '</styleSheet>';

/**
 * Builds an .xlsx file.
 * @param {{name:string, rows:string[][], hasHeader?:boolean}[]} sheets
 * @param {{convert?:boolean, defaults?:{decimalSep?:string, dateOrder?:string}}} options
 * @returns {Uint8Array}
 */
export function buildXlsx(sheets, { convert = true, defaults = {} } = {}) {
  if (!sheets.length) throw new Error('buildXlsx: no sheets');
  const names = safeSheetNames(sheets.map((s) => s.name));
  const files = [];

  files.push({
    name: '[Content_Types].xml',
    data:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      sheets
        .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
        .join('') +
      '</Types>',
  });
  files.push({
    name: '_rels/.rels',
    data:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>',
  });
  files.push({
    name: 'xl/workbook.xml',
    data:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      `<sheets>${names.map((n, i) => `<sheet name="${xmlEscape(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>` +
      (sheets.some((s) => s.hasHeader !== false && s.rows.length > 1)
        ? `<definedNames>${sheets
            .map((s, i) => {
              if (s.hasHeader === false || s.rows.length < 2) return '';
              const width = Math.max(1, ...s.rows.map((r) => r.length));
              const quoted = `'${names[i].replace(/'/g, "''")}'`;
              return `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${xmlEscape(quoted)}!$A$1:$${columnLetter(width - 1)}$${s.rows.length}</definedName>`;
            })
            .join('')}</definedNames>`
        : '') +
      '</workbook>',
  });
  files.push({
    name: 'xl/_rels/workbook.xml.rels',
    data:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets
        .map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
        .join('') +
      `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
      '</Relationships>',
  });
  files.push({ name: 'xl/styles.xml', data: STYLES_XML });
  sheets.forEach((s, i) => {
    files.push({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: sheetXml(s.rows, { hasHeader: s.hasHeader !== false, convert, defaults }),
    });
  });
  return createZip(files);
}
