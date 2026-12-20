// Runs inside the web page through chrome.scripting.executeScript({ func }).
// It must be self-contained: Chrome serializes this function's source, so it
// cannot use imports or variables from the rest of the module.
// It only reads the page; it never changes it and never sends data anywhere.

export function extractTablesInPage(options) {
  const opts = Object.assign({ fillMerged: true, includeSmall: false, maxRows: 100000 }, options || {});

  const cellText = (el) => {
    let text = (el.innerText ?? el.textContent ?? '').replace(/\u00a0/g, ' ');
    text = text.replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
    if (!text) {
      const img = el.querySelector && el.querySelector('img[alt]');
      if (img) text = img.getAttribute('alt').trim();
      const input = el.querySelector && el.querySelector('input:not([type=hidden]),select,textarea');
      if (!text && input) text = String(input.value ?? '').trim();
    }
    return text;
  };

  const isVisible = (el) => el.getClientRects().length > 0;

  // Builds a rectangular grid honouring rowspan/colspan.
  const buildGrid = (rowCells) => {
    const grid = [];
    rowCells.forEach((cells, r) => {
      grid[r] = grid[r] || [];
      let c = 0;
      for (const cell of cells) {
        while (grid[r][c] !== undefined) c++;
        const rs = Math.max(1, Math.min(cell.rowspan || 1, rowCells.length - r));
        const cs = Math.max(1, Math.min(cell.colspan || 1, 1000));
        for (let i = 0; i < rs; i++) {
          grid[r + i] = grid[r + i] || [];
          for (let j = 0; j < cs; j++) {
            const first = i === 0 && j === 0;
            grid[r + i][c + j] = first || opts.fillMerged ? cell.text : '';
          }
        }
        c += cs;
      }
    });
    const width = Math.max(0, ...grid.map((row) => (row ? row.length : 0)));
    return grid.map((row) => Array.from({ length: width }, (_, i) => (row && row[i] !== undefined ? row[i] : '')));
  };

  const headingBefore = (el) => {
    let node = el;
    for (let depth = 0; node && depth < 6; depth++) {
      let sib = node.previousElementSibling;
      for (let steps = 0; sib && steps < 8; steps++) {
        if (/^H[1-6]$/.test(sib.tagName)) return sib.textContent.trim();
        const all = sib.querySelectorAll ? sib.querySelectorAll('h1,h2,h3,h4,h5,h6') : [];
        if (all.length) return all[all.length - 1].textContent.trim();
        sib = sib.previousElementSibling;
      }
      node = node.parentElement;
    }
    return '';
  };

  const tableName = (el, index) => {
    const caption = el.caption ? el.caption.textContent.trim() : '';
    const label = el.getAttribute('aria-label') || '';
    const labelledBy = el.getAttribute('aria-labelledby');
    const labelled = labelledBy ? (document.getElementById(labelledBy.split(/\s+/)[0])?.textContent || '').trim() : '';
    const name = caption || label.trim() || labelled || headingBefore(el);
    return (name || '').replace(/\s+/g, ' ').slice(0, 80);
  };

  const results = [];

  document.querySelectorAll('table').forEach((table) => {
    if (!isVisible(table)) return;
    const role = (table.getAttribute('role') || '').toLowerCase();
    if (role === 'presentation' || role === 'none') return;
    const rows = Array.from(table.rows).slice(0, opts.maxRows);
    const rowCells = rows.map((tr) =>
      Array.from(tr.cells).map((td) => ({ text: cellText(td), rowspan: td.rowSpan, colspan: td.colSpan, th: td.tagName === 'TH' })),
    );
    const grid = buildGrid(rowCells);
    const width = grid[0] ? grid[0].length : 0;
    if (!opts.includeSmall && (grid.length < 2 || width < 2)) return;
    const firstRowTh = rowCells[0] && rowCells[0].length > 0 && rowCells[0].every((c) => c.th);
    const hasThead = !!table.tHead && table.tHead.rows.length > 0;
    results.push({
      kind: 'table',
      name: tableName(table),
      rows: grid,
      hasHeader: firstRowTh || hasThead || grid.length > 1,
      truncated: table.rows.length > opts.maxRows,
    });
  });

  // ARIA grids built with <div>s (for example data grids in web apps).
  document.querySelectorAll('[role=grid],[role=table],[role=treegrid]').forEach((grid) => {
    if (grid.tagName === 'TABLE' || !isVisible(grid)) return;
    const rowEls = Array.from(grid.querySelectorAll('[role=row]')).filter(
      (row) => row.closest('[role=grid],[role=table],[role=treegrid]') === grid,
    );
    const rowCells = rowEls.slice(0, opts.maxRows).map((row) =>
      Array.from(row.querySelectorAll('[role=gridcell],[role=cell],[role=columnheader],[role=rowheader]'))
        .filter((cell) => cell.closest('[role=row]') === row)
        .map((cell) => ({
          text: cellText(cell),
          rowspan: Number(cell.getAttribute('aria-rowspan')) || 1,
          colspan: Number(cell.getAttribute('aria-colspan')) || 1,
          th: cell.getAttribute('role') === 'columnheader',
        })),
    );
    const data = buildGrid(rowCells);
    const width = data[0] ? data[0].length : 0;
    if (!opts.includeSmall && (data.length < 2 || width < 2)) return;
    results.push({
      kind: 'aria',
      name: tableName(grid),
      rows: data,
      hasHeader: true,
      truncated: rowEls.length > opts.maxRows,
    });
  });

  return {
    lang: document.documentElement.lang || navigator.language || '',
    title: document.title || '',
    host: location.hostname || '',
    tables: results,
  };
}
