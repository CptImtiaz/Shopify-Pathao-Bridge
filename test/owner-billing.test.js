'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { billingKind } = require('../src/plans');
const { startApp } = require('./helpers');

const NOW = Date.parse('2026-12-10T00:00:00Z');
const sub = (o) => ({ id: 'gid://shopify/AppSubscription/9', status: 'ACTIVE', trialDays: 7, createdAt: '2026-12-01T00:00:00Z', test: false, ...o });

test('billingKind: free, test, trial, paid; yearly counted per month', () => {
  assert.equal(billingKind(null, NOW).kind, 'free');
  assert.equal(billingKind(sub({ name: 'AutoCourier BD Pro', test: true }), NOW).kind, 'test');
  assert.equal(billingKind(sub({ name: 'AutoCourier BD Pro', test: true }), NOW).monthly, 0);
  const trial = billingKind(sub({ name: 'AutoCourier BD Starter', createdAt: '2026-12-08T00:00:00Z' }), NOW);
  assert.equal(trial.kind, 'trial');
  assert.equal(trial.trialEnds.toISOString().slice(0, 10), '2026-12-15');
  const paid = billingKind(sub({ name: 'AutoCourier BD Pro' }), NOW);
  assert.deepEqual([paid.kind, paid.plan, paid.interval, paid.monthly], ['paid', 'pro', 'monthly', 9.99]);
  const yearly = billingKind(sub({ name: 'AutoCourier BD Pro (yearly)', trialDays: 0 }), NOW);
  assert.equal(yearly.kind, 'paid');
  assert.equal(yearly.monthly.toFixed(2), '8.33');
  assert.equal(billingKind(sub({ name: 'ShipBridge Starter' }), NOW).plan, 'starter');
});

const login = { Authorization: 'Basic ' + Buffer.from('x:owner-pass-123').toString('base64') };

test('owner page: test charge shown as not billed and not counted as revenue', async (t) => {
  const a = await startApp({ adminPassword: 'owner-pass-123' });
  t.after(() => a.close());
  await a.api('/bootstrap');
  a.fake.state.activeSubscriptions = [sub({ name: 'AutoCourier BD Pro', test: true })];
  const html = await (await fetch(a.base + '/admin', { headers: login })).text();
  assert.match(html, /Pro · monthly <span class="b i">Test · not billed<\/span>/);
  assert.match(html, /Test · not billed<\/span><b>1/);
  assert.match(html, /Monthly revenue \(paid only\)<\/span><b>\$0\.00/);
});

test('owner page: a real plan past its trial counts as paid revenue', async (t) => {
  const a = await startApp({ adminPassword: 'owner-pass-123' });
  t.after(() => a.close());
  await a.api('/bootstrap');
  a.fake.state.activeSubscriptions = [sub({ name: 'AutoCourier BD Starter', createdAt: '2026-01-01T00:00:00Z' })];
  const html = await (await fetch(a.base + '/admin', { headers: login })).text();
  assert.match(html, /Starter · monthly <span class="b g">Paid · \$4\.99\/mo/);
  assert.match(html, /Paid \(real money\)<\/span><b>1/);
  assert.match(html, /Monthly revenue \(paid only\)<\/span><b>\$4\.99/);
});
