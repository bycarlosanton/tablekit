import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { firefoxManifest } from '../scripts/manifests.mjs';

const base = JSON.parse(readFileSync(new URL('../src/manifest.json', import.meta.url), 'utf8'));

test('Firefox manifest uses background scripts, an add-on ID and data consent', () => {
  const ff = firefoxManifest(base);
  assert.deepEqual(ff.background, { scripts: ['background.js'], type: 'module' });
  assert.equal(ff.minimum_chrome_version, undefined);
  assert.equal(ff.browser_specific_settings.gecko.id, 'tablekit@bycarlosanton.github.io');
  assert.deepEqual(ff.browser_specific_settings.gecko.data_collection_permissions, { required: ['none'], optional: ['authenticationInfo'] });
  assert.deepEqual(ff.permissions, base.permissions);
  assert.deepEqual(ff.host_permissions, base.host_permissions);
  // The source manifest is not modified.
  assert.ok(base.background.service_worker);
});
