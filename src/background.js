// Service worker. Two jobs only:
// 1. Open the welcome page after install.
// 2. Check Gumroad licenses (the only network call the extension makes).

import { CONFIG, isGumroadConfigured } from './config.js';
import { activate, revalidate, licenseStatus, emptyState } from './lib/license.js';

const STORAGE_KEY = 'license';

async function loadState() {
  const data = await chrome.storage.sync.get(STORAGE_KEY);
  return data[STORAGE_KEY] || emptyState();
}

async function saveState(state) {
  await chrome.storage.sync.set({ [STORAGE_KEY]: state });
}

// Firefox: only contact Gumroad while the user allows sending the license key.
async function mayContactGumroad() {
  const api = globalThis.browser?.permissions;
  if (!api?.contains) return true;
  try {
    return await api.contains({ data_collection: ['authenticationInfo'] });
  } catch {
    return true;
  }
}

async function currentStatus({ force = false } = {}) {
  let state = await loadState();
  if (isGumroadConfigured() && state.status === 'active' && (await mayContactGumroad())) {
    const next = await revalidate(state, { productId: CONFIG.GUMROAD_PRODUCT_ID, force });
    if (next !== state) {
      state = next;
      await saveState(state);
    }
  }
  return { ...licenseStatus(state), reason: state.reason, keyEnd: state.key ? state.key.slice(-4) : '' };
}

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === chrome.runtime.OnInstalledReason.INSTALL) {
    chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });
  }
});

chrome.runtime.onStartup.addListener(() => {
  currentStatus().catch(() => {});
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Only accept messages from this extension's own pages.
  if (sender.id !== chrome.runtime.id || !msg || typeof msg.type !== 'string') return false;

  (async () => {
    switch (msg.type) {
      case 'license:get':
        return currentStatus({ force: !!msg.force });
      case 'license:activate': {
        if (!isGumroadConfigured()) return { pro: false, error: 'not_configured' };
        const { state, result } = await activate(msg.key, { productId: CONFIG.GUMROAD_PRODUCT_ID });
        if (result.ok === true) await saveState(state);
        return { ...licenseStatus(state), error: result.ok === true ? '' : result.reason };
      }
      case 'license:remove':
        await saveState(emptyState());
        return licenseStatus(emptyState());
      default:
        return { error: 'unknown_message' };
    }
  })()
    .then(sendResponse)
    .catch(() => sendResponse({ error: 'internal' }));
  return true; // async response
});
