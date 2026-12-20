// Copies src/ to dist/extension/ and writes dist/tablekit-<version>.zip
// ready to upload to the Chrome Web Store. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createZip } from '../src/lib/zip.js';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const out = join(root, 'dist', 'extension');

execFileSync(process.execPath, [join(root, 'scripts', 'check.mjs')], { stdio: 'inherit' });

rmSync(join(root, 'dist'), { recursive: true, force: true });
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(src).filter((f) => !f.endsWith('.DS_Store')).sort();
for (const f of files) {
  const target = join(out, relative(src, f));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(f, target);
}
const { version } = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));
const zip = createZip(files.map((f) => ({ name: relative(src, f).split('\\').join('/'), data: readFileSync(f) })));
const zipPath = join(root, 'dist', `tablekit-${version}.zip`);
writeFileSync(zipPath, zip);
console.log(`built ${relative(root, zipPath)} (${files.length} files, ${(zip.length / 1024).toFixed(1)} KB)`);
