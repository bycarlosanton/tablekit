// Text export formats. Each takes rows (string[][]) where row 0 is the header
// when hasHeader is true.

function csvEscape(value, delimiter) {
  const s = String(value ?? '');
  if (s.includes('"') || s.includes(delimiter) || /[\r\n]/.test(s) || /^\s|\s$/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * CSV with a UTF-8 BOM so Excel opens accents (á, ñ) correctly.
 * Cells starting with = + - @ are prefixed with ' to prevent formula injection
 * when the file is opened in a spreadsheet.
 */
export function toCSV(rows, { delimiter = ',', bom = true, safeFormulas = true } = {}) {
  const lines = rows.map((row) =>
    row
      .map((cell) => {
        let s = String(cell ?? '');
        if (safeFormulas && /^[=+\-@\t\r]/.test(s) && !/^-?\d/.test(s)) s = `'${s}`;
        return csvEscape(s, delimiter);
      })
      .join(delimiter),
  );
  return (bom ? '\ufeff' : '') + lines.join('\r\n') + '\r\n';
}

/** Tab-separated text: pastes straight into Excel and Google Sheets. */
export function toTSV(rows) {
  return rows
    .map((row) => row.map((c) => String(c ?? '').replace(/[\t\r\n]+/g, ' ')).join('\t'))
    .join('\n');
}

function mdEscape(s) {
  return String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/[\r\n]+/g, '<br>');
}

export function toMarkdown(rows, { hasHeader = true } = {}) {
  if (!rows.length) return '';
  const width = Math.max(...rows.map((r) => r.length), 1);
  const pad = (r) => Array.from({ length: width }, (_, i) => mdEscape(r[i]));
  const header = hasHeader ? pad(rows[0]) : Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
  const body = hasHeader ? rows.slice(1) : rows;
  const lines = [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...body.map((r) => `| ${pad(r).join(' | ')} |`),
  ];
  return lines.join('\n') + '\n';
}

/** Unique, non-empty keys from header cells. */
export function headerKeys(header, width) {
  const seen = new Map();
  return Array.from({ length: width }, (_, i) => {
    let key = String(header[i] ?? '').trim() || `column_${i + 1}`;
    const n = seen.get(key) || 0;
    seen.set(key, n + 1);
    if (n) key = `${key}_${n + 1}`;
    return key;
  });
}

export function toJSON(rows, { hasHeader = true } = {}) {
  if (!rows.length) return '[]\n';
  const width = Math.max(...rows.map((r) => r.length), 1);
  if (!hasHeader) return JSON.stringify(rows, null, 2) + '\n';
  const keys = headerKeys(rows[0], width);
  const objects = rows.slice(1).map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ''])));
  return JSON.stringify(objects, null, 2) + '\n';
}

function htmlEscape(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function toHTML(rows, { hasHeader = true } = {}) {
  const head = hasHeader && rows.length
    ? `  <thead>\n    <tr>${rows[0].map((c) => `<th>${htmlEscape(c)}</th>`).join('')}</tr>\n  </thead>\n`
    : '';
  const body = (hasHeader ? rows.slice(1) : rows)
    .map((r) => `    <tr>${r.map((c) => `<td>${htmlEscape(c)}</td>`).join('')}</tr>`)
    .join('\n');
  return `<table>\n${head}  <tbody>\n${body}\n  </tbody>\n</table>\n`;
}
