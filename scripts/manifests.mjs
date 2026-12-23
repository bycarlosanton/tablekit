// Per-store manifest changes. Chrome and Edge use src/manifest.json as is.

// Firefox: background scripts instead of a service worker, a fixed add-on ID,
// and Firefox's built-in data-collection consent (required for new add-ons on
// addons.mozilla.org since November 2025). The license key counts as
// "authenticationInfo"; it is optional and requested only when the user clicks
// Activate, so free users are never asked.
export function firefoxManifest(m) {
  const out = structuredClone(m);
  delete out.minimum_chrome_version;
  out.background = { scripts: ['background.js'], type: 'module' };
  out.browser_specific_settings = {
    gecko: {
      id: 'tablekit@bycarlosanton.github.io',
      strict_min_version: '140.0',
      data_collection_permissions: { required: ['none'], optional: ['authenticationInfo'] },
    },
    gecko_android: { strict_min_version: '142.0' },
  };
  return out;
}
