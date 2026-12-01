// Subscription plans. Edit prices/limits here. Prices are in USD because
// Shopify bills app charges in USD.

const PLANS = {
  free: {
    key: 'free',
    name: 'Free',
    price: 0,
    yearlyPrice: 0,
    monthlyOrderLimit: 50,
    tagline: 'For trying AutoCourier BD',
    features: ['50 orders a month', 'Auto-send, bulk send & retry', 'Fraud check on every order', 'Live delivery status in Shopify'],
  },
  starter: {
    key: 'starter',
    name: 'Starter',
    price: 4.99,
    yearlyPrice: 49.9,
    trialDays: 7,
    monthlyOrderLimit: 300,
    tagline: 'For growing stores',
    features: ['300 orders a month', 'Every feature in Free', 'WhatsApp support'],
  },
  pro: {
    key: 'pro',
    name: 'Pro',
    price: 9.99,
    yearlyPrice: 99.9,
    trialDays: 7,
    monthlyOrderLimit: null, // unlimited
    featured: true,
    tagline: 'For busy stores',
    features: ['Unlimited orders', 'Every feature in Free', 'New couriers as they launch', 'Priority support'],
  },
};

const INTERVALS = { monthly: 'EVERY_30_DAYS', yearly: 'ANNUAL' };

// Name used for the Shopify subscription. Must stay stable: we match on it.
// The app was called ShipBridge until 2026-11-10; subscriptions made under that name still count.
const BRAND = 'AutoCourier BD';
const OLD_BRANDS = ['ShipBridge'];
function subscriptionName(planKey, interval = 'monthly', brand = BRAND) {
  return `${brand} ${PLANS[planKey].name}${interval === 'yearly' ? ' (yearly)' : ''}`;
}

function planFromSubscriptionName(name) {
  for (const plan of Object.values(PLANS)) {
    if (plan.price <= 0) continue;
    for (const brand of [BRAND, ...OLD_BRANDS]) {
      if (subscriptionName(plan.key, 'monthly', brand) === name || subscriptionName(plan.key, 'yearly', brand) === name) return plan.key;
    }
  }
  return 'free';
}

function intervalFromSubscriptionName(name) {
  return /\(yearly\)$/.test(String(name || '')) ? 'yearly' : 'monthly';
}

// What a store's Shopify subscription really means for money (owner page):
// test = development-store/test charge, never billed; trial = real plan still in its free days;
// paid = real plan being billed; free = no subscription.
function billingKind(sub, now = Date.now()) {
  if (!sub) return { kind: 'free', plan: 'free', interval: null, trialEnds: null, monthly: 0 };
  const plan = planFromSubscriptionName(sub.name);
  const interval = intervalFromSubscriptionName(sub.name);
  const p = PLANS[plan] || PLANS.free;
  const monthly = interval === 'yearly' ? (p.yearlyPrice || 0) / 12 : p.price || 0;
  const start = sub.createdAt ? new Date(sub.createdAt).getTime() : NaN;
  const trialEnds = sub.trialDays > 0 && Number.isFinite(start) ? new Date(start + sub.trialDays * 86400000) : null;
  if (sub.test) return { kind: 'test', plan, interval, trialEnds, monthly: 0 };
  if (trialEnds && trialEnds.getTime() > now) return { kind: 'trial', plan, interval, trialEnds, monthly };
  return { kind: 'paid', plan, interval, trialEnds, monthly };
}

module.exports = { PLANS, INTERVALS, subscriptionName, planFromSubscriptionName, intervalFromSubscriptionName, billingKind };
