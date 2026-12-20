import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateVerifyResponse, activate, revalidate, licenseStatus, emptyState,
  DAY, REVALIDATE_EVERY, GRACE_PERIOD, normalizeKey, VERIFY_URL,
} from '../src/lib/license.js';

const PRODUCT = 'prod_123';
const okJson = { success: true, uses: 1, purchase: { product_id: PRODUCT, refunded: false, chargebacked: false, disputed: false } };

function fakeFetch(status, json, calls = []) {
  return async (url, init) => {
    calls.push({ url, body: String(init.body) });
    if (status === 'throw') throw new TypeError('Failed to fetch');
    return { status, json: async () => json };
  };
}

test('evaluates Gumroad responses', () => {
  assert.equal(evaluateVerifyResponse(200, okJson, PRODUCT).ok, true);
  assert.deepEqual(evaluateVerifyResponse(404, { success: false }, PRODUCT), { ok: false, reason: 'not_found' });
  assert.equal(evaluateVerifyResponse(200, { success: true, purchase: { refunded: true } }, PRODUCT).reason, 'refunded');
  assert.equal(evaluateVerifyResponse(200, { success: true, purchase: { chargebacked: true } }, PRODUCT).reason, 'chargeback');
  assert.equal(evaluateVerifyResponse(200, { success: true, purchase: { disputed: true } }, PRODUCT).reason, 'disputed');
  assert.equal(evaluateVerifyResponse(200, { success: true, purchase: { disputed: true, dispute_won: true } }, PRODUCT).ok, true);
  assert.equal(evaluateVerifyResponse(200, { success: true, purchase: { product_id: 'other' } }, PRODUCT).reason, 'wrong_product');
  assert.equal(evaluateVerifyResponse(503, null, PRODUCT).ok, null);
  assert.equal(evaluateVerifyResponse(200, null, PRODUCT).ok, null);
});

test('activation counts a use; revalidation does not', async () => {
  const calls = [];
  const now = 1_000_000_000_000;
  const { state, result } = await activate(' abcd-1234 ', { productId: PRODUCT, fetchImpl: fakeFetch(200, okJson, calls), now });
  assert.equal(result.ok, true);
  assert.equal(state.status, 'active');
  assert.equal(state.key, 'ABCD-1234');
  assert.equal(calls[0].url, VERIFY_URL);
  assert.ok(calls[0].body.includes('increment_uses_count=true'));
  assert.ok(calls[0].body.includes(`product_id=${PRODUCT}`));

  const later = now + REVALIDATE_EVERY + 1;
  const next = await revalidate(state, { productId: PRODUCT, fetchImpl: fakeFetch(200, okJson, calls), now: later });
  assert.ok(calls[1].body.includes('increment_uses_count=false'));
  assert.equal(next.lastVerifiedAt, later);
});

test('no revalidation before 7 days', async () => {
  const calls = [];
  const now = 5 * DAY;
  const state = { ...emptyState(), key: 'K', status: 'active', lastVerifiedAt: now - 6 * DAY };
  const next = await revalidate(state, { productId: PRODUCT, fetchImpl: fakeFetch(200, okJson, calls), now });
  assert.equal(calls.length, 0);
  assert.equal(next, state);
});

test('refund during revalidation revokes Pro', async () => {
  const now = 100 * DAY;
  const state = { ...emptyState(), key: 'K', status: 'active', lastVerifiedAt: now - 8 * DAY };
  const refunded = { success: true, purchase: { product_id: PRODUCT, refunded: true } };
  const next = await revalidate(state, { productId: PRODUCT, fetchImpl: fakeFetch(200, refunded), now });
  assert.equal(next.status, 'revoked');
  assert.equal(licenseStatus(next, now).pro, false);
});

test('offline: 14 days of grace after the 7-day check, then pause', async () => {
  const start = 100 * DAY;
  let state = { ...emptyState(), key: 'K', status: 'active', lastVerifiedAt: start };
  const day10 = start + 10 * DAY;
  state = await revalidate(state, { productId: PRODUCT, fetchImpl: fakeFetch('throw'), now: day10 });
  assert.equal(state.status, 'active');
  const s10 = licenseStatus(state, day10);
  assert.equal(s10.pro, true);
  assert.equal(s10.inGrace, true);
  assert.equal(s10.daysLeftOffline, 11);
  const s22 = licenseStatus(state, start + REVALIDATE_EVERY + GRACE_PERIOD + 1);
  assert.equal(s22.pro, false);
  assert.equal(s22.expiredOffline, true);
  // Coming back online restores Pro.
  const back = await revalidate(state, { productId: PRODUCT, fetchImpl: fakeFetch(200, okJson), now: start + 30 * DAY });
  assert.equal(licenseStatus(back, start + 30 * DAY).pro, true);
});

test('failed activation keeps nothing and reports why', async () => {
  const { state, result } = await activate('nope', { productId: PRODUCT, fetchImpl: fakeFetch(404, { success: false }) });
  assert.equal(state.status, 'none');
  assert.equal(result.reason, 'not_found');
  const empty = await activate('   ', { productId: PRODUCT, fetchImpl: fakeFetch(200, okJson) });
  assert.equal(empty.result.reason, 'empty');
  assert.equal(normalizeKey(' a b '), 'AB');
});
