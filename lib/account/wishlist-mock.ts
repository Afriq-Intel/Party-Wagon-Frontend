/**
 * Demo-only customer wishlist persistence.
 *
 * Saved product ids live in localStorage, keyed per signed-in customer, and are
 * resolved against the existing demo catalogue at render time. This store never
 * calls an API, never mutates auth state, and is intentionally separate from the
 * cart store (lib/cart/cart-context.tsx).
 *
 * Replace with a confirmed wishlist API when one exists; keep the exported
 * helpers' shapes so the screen stays intact.
 */

import { MOCK_WISHLIST_SEED_PRODUCT_IDS } from "@/components/account/wishlist/mock-wishlist-data";

const STORAGE_KEY_PREFIX = "party-wagon-customer-wishlist-mock-v1";
const WISHLIST_CHANGE_EVENT = "party-wagon-customer-wishlist-mock-change";

let storageUnavailable = false;

function canUseStorage() {
  return typeof window !== "undefined";
}

function storageKeyFor(customerId: string) {
  return `${STORAGE_KEY_PREFIX}:${customerId}`;
}

/** Parse a stored snapshot; anything malformed is treated as "no saved ids". */
export function parseWishlistProductIds(
  raw: string | null | undefined,
): string[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    for (const value of parsed) {
      if (typeof value === "string" && value.trim()) {
        seen.add(value);
      }
    }
    return Array.from(seen);
  } catch {
    return [];
  }
}

/**
 * Stable primitive snapshot for useSyncExternalStore — React re-reads it
 * whenever the wishlist change event (or another tab's write) fires.
 */
export function getWishlistSnapshot(
  customerId: string | null | undefined,
): string | null {
  if (!customerId || !canUseStorage() || storageUnavailable) return null;

  try {
    return (
      window.localStorage.getItem(storageKeyFor(customerId)) ??
      WISHLIST_UNINITIALIZED_PLACEHOLDER
    );
  } catch {
    storageUnavailable = true;
    return null;
  }
}

/**
 * Server-render sentinel shown before the browser store is read.
 *
 * This must never be valid wishlist storage JSON. The previous implementation
 * used the seeded ID array itself as the sentinel, which meant a successfully
 * seeded localStorage value was indistinguishable from the server placeholder
 * and left the page on its loading skeleton indefinitely.
 */
export const WISHLIST_SSR_PLACEHOLDER =
  "__PARTY_WAGON_WISHLIST_SERVER_RENDER__";

/**
 * Client state for a customer who has not saved a wishlist on this device yet.
 * It is distinct from both valid storage JSON and the server sentinel.
 */
export const WISHLIST_UNINITIALIZED_PLACEHOLDER =
  "__PARTY_WAGON_WISHLIST_UNINITIALIZED__";

/** Saved ids for a raw snapshot, with the seeded list used before initialization. */
export function resolveWishlistProductIds(
  raw: string | null | undefined,
): string[] {
  return raw === WISHLIST_SSR_PLACEHOLDER ||
    raw === WISHLIST_UNINITIALIZED_PLACEHOLDER
    ? [...MOCK_WISHLIST_SEED_PRODUCT_IDS]
    : parseWishlistProductIds(raw);
}

export function subscribeToWishlistChanges(onChange: () => void): () => void {
  if (!canUseStorage()) return () => undefined;

  window.addEventListener("storage", onChange);
  window.addEventListener(WISHLIST_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(WISHLIST_CHANGE_EVENT, onChange);
  };
}

/** Used on a customer's first visit so the demo starts with saved products. */
export function hasStoredWishlist(customerId: string | null | undefined) {
  if (!customerId || !canUseStorage()) return false;

  try {
    return window.localStorage.getItem(storageKeyFor(customerId)) !== null;
  } catch {
    return false;
  }
}

/**
 * Replace the whole saved list in one write (used to seed the demo basket for
 * a first-time customer). Returns false when storage is blocked.
 */
export function writeWishlistProductIds(
  customerId: string | null | undefined,
  productIds: readonly string[],
): boolean {
  if (!customerId || !canUseStorage()) return false;

  try {
    window.localStorage.setItem(
      storageKeyFor(customerId),
      JSON.stringify(Array.from(new Set(productIds))),
    );
    window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
    return true;
  } catch {
    storageUnavailable = true;
    window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
    return false;
  }
}

/** Adds or removes one product id. Returns false when storage is blocked. */
export function setWishlistProductSaved(
  customerId: string,
  productId: string,
  saved: boolean,
): boolean {
  if (!canUseStorage()) return false;

  // Persist as a list so the stored shape stays the same either way.
  const next = new Set(
    parseWishlistProductIds(getWishlistSnapshot(customerId)),
  );

  if (saved) {
    next.add(productId);
  } else {
    next.delete(productId);
  }

  try {
    window.localStorage.setItem(
      storageKeyFor(customerId),
      JSON.stringify(Array.from(next)),
    );
    window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
    return true;
  } catch {
    storageUnavailable = true;
    window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
    return false;
  }
}
