// Central configuration. Every value comes from environment variables so the
// same code runs locally, on Railway, or anywhere else.

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function bool(name, fallback = false) {
  const v = process.env[name];
  if (v === undefined || v === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
}

function load() {
  const encryptionKey = required('ENCRYPTION_KEY');
  if (!/^[0-9a-fA-F]{64}$/.test(encryptionKey)) {
    throw new Error('ENCRYPTION_KEY must be 64 hex characters (32 bytes). Generate one with: openssl rand -hex 32');
  }

  return {
    port: Number(process.env.PORT) || 3000,

    // Shopify app credentials (Partner Dashboard / Dev Dashboard -> your app -> Settings)
    shopifyApiKey: required('SHOPIFY_API_KEY'),
    shopifyApiSecret: required('SHOPIFY_API_SECRET'),
    shopifyApiVersion: process.env.SHOPIFY_API_VERSION || '2026-10',
    // Public HTTPS URL of this server, e.g. https://shipbridge.up.railway.app
    appUrl: required('APP_URL').replace(/\/$/, ''),
    // Old setting, no longer used for links: admin links use the Client ID (SHOPIFY_API_KEY),
    // which can't go out of date the way the app handle did (Shopify review, 2026-12-01).
    appHandle: process.env.SHOPIFY_APP_HANDLE || '',

    databaseUrl: required('DATABASE_URL'),
    encryptionKey,

    // Billing. Keep BILLING_TEST=true until the app is approved; test charges cost nothing.
    billingTest: bool('BILLING_TEST', true),
    adminPassword: process.env.ADMIN_PASSWORD || '',
    apiRatePerMinute: Number(process.env.API_RATE_PER_MINUTE) || 300,
    supportEmail: process.env.SUPPORT_EMAIL || '',
    supportWhatsapp: process.env.SUPPORT_WHATSAPP || '+60199944971',

    pathaoProductionUrl: process.env.PATHAO_BASE_URL || 'https://api-hermes.pathao.com',
    steadfastBaseUrl: process.env.STEADFAST_BASE_URL || 'https://portal.packzy.com/api/v1',
    pathaoSandboxUrl: process.env.PATHAO_SANDBOX_URL || 'https://courier-api-sandbox.pathao.com',
    // Value Pathao's merchant panel expects back when you register a webhook.
    // SMS is 'coming soon' in the UI; set SMS_FEATURE=on to enable it.
    smsFeature: bool('SMS_FEATURE', false),
    smsApiUrl: process.env.SSL_API_URL || 'https://smsplus.sslwireless.com/api/v3/send-sms/dynamic',
    // Value Pathao's merchant docs ask webhook endpoints to send back when a webhook is saved.
    // Kept in the environment like every other credential-shaped value (no literal in the code).
    pathaoIntegrationSecret: process.env.PATHAO_WEBHOOK_INTEGRATION_SECRET || '',
  };
}

module.exports = { load };
