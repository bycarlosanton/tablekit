// Builds one package per store from src/:
//   dist/chrome/   + dist/tablekit-<version>-chrome.zip   (Chrome Web Store)
//   dist/edge/     + dist/tablekit-<version>-edge.zip     (Microsoft Edge Add-ons; same code as Chrome)
//   dist/firefox/  + dist/tablekit-<version>-firefox.zip  (Firefox Add-ons / AMO)
// No dependencies.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createZip } from '../src/lib/zip.js';
import { firefoxManifest } from './manifests.mjs';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'src');
const dist = join(root, 'dist');

execFileSync(process.execPath, [join(root, 'scripts', 'check.mjs')], { stdio: 'inherit' });

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const baseManifest = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));
const { version } = baseManifest;

const targets = {
  chrome: (m) => m,
  edge: (m) => m,
  firefox: firefoxManifest,
};

rmSync(dist, { recursive: true, force: true });
const files = walk(src).filter((f) => !f.endsWith('.DS_Store')).sort();

for (const [target, transform] of Object.entries(targets)) {
  const out = join(dist, target);
  const zipEntries = [];
  for (const f of files) {
    const rel = relative(src, f).split('\\').join('/');
    const targetPath = join(out, rel);
    mkdirSync(dirname(targetPath), { recursive: true });
    if (rel === 'manifest.json') {
      const text = JSON.stringify(transform(baseManifest), null, 2) + '\n';
      writeFileSync(targetPath, text);
      zipEntries.push({ name: rel, data: text });
    } else {
      copyFileSync(f, targetPath);
      zipEntries.push({ name: rel, data: readFileSync(f) });
    }
  }
  const zip = createZip(zipEntries);
  const zipPath = join(dist, `tablekit-${version}-${target}.zip`);
  writeFileSync(zipPath, zip);
  console.log(`built ${relative(root, zipPath)} (${zipEntries.length} files, ${(zip.length / 1024).toFixed(1)} KB)`);
}
