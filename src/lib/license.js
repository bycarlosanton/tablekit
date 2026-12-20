// Gumroad license logic. Pure functions plus one network call with an
// injectable fetch so it can be unit-tested.
//
// Rules:
// - A key is checked against https://api.gumroad.com/v2/licenses/verify.
// - The first activation counts one use; revalidations send
//   increment_uses_count=false.
// - Refunded, charged-back or disputed purchases are rejected.
// - Revalidate every 7 days. If Gumroad cannot be reached, Pro keeps working
//   for 14 more days (grace period). Past that, Pro pauses until a check works.
// A technical user could bypass this check; that is accepted (no server).

export const DAY = 24 * 60 * 60 * 1000;
export const REVALIDATE_EVERY = 7 * DAY;
export const GRACE_PERIOD = 14 * DAY;
export const MIN_RETRY = 60 * 60 * 1000; // don't hammer the API when offline

export const VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';

export function emptyState() {
  return { key: '', status: 'none', lastVerifiedAt: 0, lastAttemptAt: 0, reason: '' };
}

export function normalizeKey(key) {
  return String(key ?? '').trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Turns Gumroad's HTTP status + JSON into a decision.
 * ok: true = valid, false = definitely invalid, null = could not decide.
 */
export function evaluateVerifyResponse(httpStatus, json, productId) {
  if (httpStatus >= 500 || httpStatus === 429 || httpStatus === 0) return { ok: null, reason: 'unavailable' };
  if (!json || typeof json !== 'object') return { ok: null, reason: 'unavailable' };
  if (json.success !== true) {
    return { ok: false, reason: httpStatus === 404 ? 'not_found' : 'invalid' };
  }
  const p = json.purchase || {};
  if (productId && p.product_id && p.product_id !== productId) return { ok: false, reason: 'wrong_product' };
  if (p.refunded) return { ok: false, reason: 'refunded' };
  if (p.chargebacked) return { ok: false, reason: 'chargeback' };
  if (p.disputed && !p.dispute_won) return { ok: false, reason: 'disputed' };
  if (p.subscription_ended_at || p.subscription_cancelled_at || p.subscription_failed_at) {
    return { ok: false, reason: 'ended' };
  }
  return { ok: true, reason: '' };
}

/** Calls Gumroad. Never throws. */
export async function verifyWithGumroad(key, { productId, increment, fetchImpl = fetch }) {
  const body = new URLSearchParams({
    product_id: productId,
    license_key: normalizeKey(key),
    increment_uses_count: increment ? 'true' : 'false',
  });
  try {
    const res = await fetchImpl(VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    let json = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    return evaluateVerifyResponse(res.status, json, productId);
  } catch {
    return { ok: null, reason: 'offline' };
  }
}

/** What the UI needs to know right now. */
export function licenseStatus(state, now = Date.now()) {
  const s = state || emptyState();
  if (s.status !== 'active') return { pro: false, needsCheck: false, inGrace: false, status: s.status };
  const age = now - (s.lastVerifiedAt || 0);
  const pro = age < REVALIDATE_EVERY + GRACE_PERIOD;
  return {
    pro,
    needsCheck: age >= REVALIDATE_EVERY && now - (s.lastAttemptAt || 0) >= MIN_RETRY,
    inGrace: age >= REVALIDATE_EVERY && pro,
    expiredOffline: !pro,
    status: s.status,
    daysLeftOffline: pro ? Math.ceil((REVALIDATE_EVERY + GRACE_PERIOD - age) / DAY) : 0,
  };
}

/** First activation of a key. */
export async function activate(key, { productId, fetchImpl, now = Date.now() }) {
  const k = normalizeKey(key);
  if (!k) return { state: emptyState(), result: { ok: false, reason: 'empty' } };
  const result = await verifyWithGumroad(k, { productId, increment: true, fetchImpl });
  if (result.ok === true) {
    return { state: { key: k, status: 'active', lastVerifiedAt: now, lastAttemptAt: now, reason: '' }, result };
  }
  return { state: { ...emptyState(), lastAttemptAt: now, reason: result.reason }, result };
}

/** Periodic revalidation (no use counted). Returns the new state. */
export async function revalidate(state, { productId, fetchImpl, now = Date.now(), force = false }) {
  const st = licenseStatus(state, now);
  if (state.status !== 'active' || (!st.needsCheck && !force)) return state;
  const result = await verifyWithGumroad(state.key, { productId, increment: false, fetchImpl });
  if (result.ok === true) return { ...state, lastVerifiedAt: now, lastAttemptAt: now, reason: '' };
  if (result.ok === false) return { ...state, status: 'revoked', lastAttemptAt: now, reason: result.reason };
  return { ...state, lastAttemptAt: now, reason: result.reason }; // offline: keep grace
}
