// Table clean-up operations. Pure functions over string[][].

export function normalizeWidth(rows) {
  const width = Math.max(0, ...rows.map((r) => r.length));
  return rows.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
}

export function trimCells(rows) {
  return rows.map((r) => r.map((c) => String(c ?? '').replace(/\s+/g, ' ').trim()));
}

export function removeEmptyRows(rows) {
  return rows.filter((r) => r.some((c) => String(c ?? '').trim() !== ''));
}

export function removeEmptyColumns(rows) {
  if (!rows.length) return rows;
  const width = Math.max(...rows.map((r) => r.length));
  const keep = [];
  for (let i = 0; i < width; i++) {
    if (rows.some((r) => String(r[i] ?? '').trim() !== '')) keep.push(i);
  }
  return rows.map((r) => keep.map((i) => r[i] ?? ''));
}

/**
 * Keeps and orders columns.
 * @param {string[][]} rows
 * @param {number[]} order column indexes, in output order
 */
export function selectColumns(rows, order) {
  return rows.map((r) => order.map((i) => r[i] ?? ''));
}

/** Replaces header names: renames maps original index -> new name. */
export function renameHeader(rows, renames) {
  if (!rows.length) return rows;
  const [header, ...rest] = rows;
  return [header.map((h, i) => (renames[i] != null && renames[i] !== '' ? renames[i] : h)), ...rest];
}

/**
 * Applies the user's export options.
 * @param {string[][]} rows
 * @param {{trim?:boolean, dropEmptyRows?:boolean, dropEmptyColumns?:boolean,
 *          columns?:number[]|null, renames?:Object<number,string>, hasHeader?:boolean}} opts
 */
export function applyOptions(rows, opts = {}) {
  let out = normalizeWidth(rows);
  if (opts.renames && opts.hasHeader !== false) out = renameHeader(out, opts.renames);
  if (opts.columns && opts.columns.length) out = selectColumns(out, opts.columns);
  if (opts.trim !== false) out = trimCells(out);
  if (opts.dropEmptyRows !== false) out = removeEmptyRows(out);
  if (opts.dropEmptyColumns) out = removeEmptyColumns(out);
  return out;
}
