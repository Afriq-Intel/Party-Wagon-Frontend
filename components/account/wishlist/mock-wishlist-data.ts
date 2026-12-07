/**
 * MOCK DATA: starting wishlist for the customer Wishlist screen.
 *
 * Product ids reference the existing demo catalogue fixtures in
 * lib/data/catalogue-demo.ts so names, imagery, prices and availability stay
 * defined in one place. Names/prices/stock remain demo placeholders — never
 * treat them as confirmed inventory.
 *
 * These ids are only seeded once per customer, on first visit; afterwards the
 * customer's own saved list (localStorage) is the source of truth.
 */

/** Demo wishlist covering sparkling, soda, ice cream and tequila. */
export const MOCK_WISHLIST_SEED_PRODUCT_IDS: readonly string[] = [
  "demo-sparkling-prestige",
  "demo-coca-cola-pack",
  "demo-party-platter",
  "demo-sex-on-beach",
];
