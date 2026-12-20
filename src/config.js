// Product configuration. Change these values when the Gumroad product exists.
// See MAINTENANCE.md ("Change the price or the Gumroad product").

export const CONFIG = {
  // Gumroad product ID (Product > Content > "License key" section shows it).
  // While it is the placeholder, the Pro purchase box explains that sales are not open yet.
  GUMROAD_PRODUCT_ID: 'REPLACE_WITH_GUMROAD_PRODUCT_ID',
  // Public product page where users buy Pro.
  // Placeholder until the Gumroad product exists (Gumroad shows the real link).
  GUMROAD_PRODUCT_URL: 'https://gumroad.com/l/REPLACE_WITH_PERMALINK',
  PRICE_LABEL: '$9',
  // Public support address; decided by the owner (see DECISIONS.md).
  SUPPORT_EMAIL: 'REPLACE_WITH_SUPPORT_EMAIL',
  WEBSITE_URL: 'https://bycarlosanton.github.io/tablekit/',
};

export function isGumroadConfigured() {
  return !!CONFIG.GUMROAD_PRODUCT_ID && !CONFIG.GUMROAD_PRODUCT_ID.startsWith('REPLACE_');
}
