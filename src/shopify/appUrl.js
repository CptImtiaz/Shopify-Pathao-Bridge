'use strict';

// The app's page inside Shopify admin for one store.
// Uses the Client ID (SHOPIFY_API_KEY): Shopify opens the app from
// admin.shopify.com/store/<store>/apps/<client id>, and unlike the app handle
// it never changes, so billing returns and install redirects can't 404.
function appAdminUrl(config, shop) {
  const store = String(shop).replace(/\.myshopify\.com$/, '');
  return `https://admin.shopify.com/store/${store}/apps/${config.shopifyApiKey}`;
}

module.exports = { appAdminUrl };
