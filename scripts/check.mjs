// Static checks for Chrome Web Store policies. Fails the build on problems.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const SRC = new URL('../src/', import.meta.url).pathname;
const errors = [];
const manifest = JSON.parse(readFileSync(join(SRC, 'manifest.json'), 'utf8'));

if (manifest.manifest_version !== 3) errors.push('manifest_version must be 3');
const allowedPermissions = new Set(['activeTab', 'scripting', 'storage']);
for (const p of manifest.permissions || []) {
  if (!allowedPermissions.has(p)) errors.push(`unexpected permission: ${p} (justify it in store-listing/permissions.md first)`);
}
const hosts = manifest.host_permissions || [];
if (hosts.length !== 1 || hosts[0] !== 'https://api.gumroad.com/*') errors.push(`host_permissions must be only https://api.gumroad.com/* (got ${hosts.join(', ')})`);
if (manifest.content_scripts) errors.push('content_scripts are not allowed (use activeTab + scripting)');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) errors.push('version must be x.y.z');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(SRC);
for (const file of files) {
  const ext = extname(file);
  if (!['.js', '.html', '.json', '.css'].includes(ext)) continue;
  const text = readFileSync(file, 'utf8');
  const rel = file.slice(SRC.length);
  if (ext === '.js') {
    if (/\beval\s*\(/.test(text)) errors.push(`${rel}: eval() is not allowed`);
    if (/new\s+Function\s*\(/.test(text)) errors.push(`${rel}: new Function() is not allowed`);
    if (/\bimport\s*\(\s*['"`]https?:/.test(text)) errors.push(`${rel}: remote import is not allowed`);
    const urls = text.match(/https?:\/\/[^\s'"`)]+/g) || [];
    for (const u of urls) {
      if (!u.startsWith('https://api.gumroad.com/') && !u.startsWith('https://gumroad.com/') &&
          !u.startsWith('https://bycarlosanton.github.io/') && !u.startsWith('http://schemas.openxmlformats.org/') &&
          !u.startsWith('https://www.w3.org/')) {
        errors.push(`${rel}: unexpected URL ${u}`);
      }
    }
  }
  if (ext === '.html') {
    if (/<script[^>]+src=["']https?:/i.test(text)) errors.push(`${rel}: remote <script> is not allowed`);
    if (/<script(?![^>]*\bsrc=)[^>]*>[^<]+<\/script>/i.test(text)) errors.push(`${rel}: inline <script> is blocked by MV3 CSP`);
    if (/\son[a-z]+=["']/i.test(text)) errors.push(`${rel}: inline event handlers are blocked by MV3 CSP`);
  }
}

// Every locale must define the same keys.
const locales = readdirSync(join(SRC, '_locales'));
const keySets = locales.map((l) => [l, Object.keys(JSON.parse(readFileSync(join(SRC, '_locales', l, 'messages.json'), 'utf8')))]);
const base = new Set(keySets[0][1]);
for (const [l, keys] of keySets) {
  const set = new Set(keys);
  for (const k of base) if (!set.has(k)) errors.push(`_locales/${l}: missing ${k}`);
  for (const k of set) if (!base.has(k)) errors.push(`_locales/${keySets[0][0]}: missing ${k}`);
}
for (const [l] of keySets) {
  const m = JSON.parse(readFileSync(join(SRC, '_locales', l, 'messages.json'), 'utf8'));
  if (m.extName.message.length > 75) errors.push(`${l}: extName over 75 characters`);
  if (m.extDescription.message.length > 132) errors.push(`${l}: extDescription over 132 characters`);
}

// Every i18n key used in code or HTML must exist.
const messages = new Set(keySets[0][1]);
for (const file of files) {
  if (!/\.(js|html)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/data-i18n(?:-placeholder|-title)?="([A-Za-z0-9_]+)"/g)) {
    if (!messages.has(m[1])) errors.push(`${file.slice(SRC.length)}: unknown message ${m[1]}`);
  }
  for (const m of text.matchAll(/\bt\('([A-Za-z0-9_]+)'/g)) {
    if (!messages.has(m[1])) errors.push(`${file.slice(SRC.length)}: unknown message ${m[1]}`);
  }
}

if (errors.length) {
  console.error(`check failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`check ok: ${files.length} files, locales ${locales.join(', ')}`);
