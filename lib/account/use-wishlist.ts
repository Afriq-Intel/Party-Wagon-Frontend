"use client";

/**
 * React bindings for the existing demo wishlist store (lib/account/wishlist-mock.ts).
 *
 * This file adds no storage of its own: every read and write goes through that
 * module, so catalogue cards, product details, the wishlist page and the
 * customer navigation all share one per-customer localStorage list and update
 * together through its change event.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MOCK_WISHLIST_SEED_PRODUCT_IDS } from "@/components/account/wishlist/mock-wishlist-data";
import { useAuth } from "@/lib/auth/auth-context";
import {
  getWishlistSnapshot,
  hasStoredWishlist,
  resolveWishlistProductIds,
  setWishlistProductSaved,
  subscribeToWishlistChanges,
  WISHLIST_SSR_PLACEHOLDER,
  writeWishlistProductIds,
} from "./wishlist-mock";

const FEEDBACK_MS = 2000;

/** Saved ids for the signed-in customer (empty for everyone else). */
export function useWishlist() {
  const { user } = useAuth();
  const customerId = user?.role === "customer" ? user.id : null;

  const snapshot = useSyncExternalStore(
    subscribeToWishlistChanges,
    () => getWishlistSnapshot(customerId),
    () => WISHLIST_SSR_PLACEHOLDER,
  );

  // `ready` stays false on the server render and when storage is unreadable, so
  // counts and hearts never flash a value that the client then contradicts.
  const ready =
    customerId !== null &&
    snapshot !== null &&
    snapshot !== WISHLIST_SSR_PLACEHOLDER;

  const savedIds = useMemo(
    () => (ready ? new Set(resolveWishlistProductIds(snapshot)) : new Set<string>()),
    [ready, snapshot],
  );

  return { user, customerId, ready, savedIds, count: savedIds.size };
}

export type WishlistFeedback = {
  tone: "added" | "removed" | "info" | "error";
  message: string;
  /** True when the visitor needs to sign in as a customer to save items. */
  needsSignIn?: boolean;
};

/** Saved state, toggle action and a short-lived confirmation for one product. */
export function useProductWishlist(productId: string, productName: string) {
  const { user, customerId, savedIds } = useWishlist();
  const [feedback, setFeedback] = useState<WishlistFeedback | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const saved = savedIds.has(productId);

  const toggle = useCallback(() => {
    const show = (next: WishlistFeedback) => {
      setFeedback(next);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setFeedback(null), FEEDBACK_MS);
    };

    if (!customerId) {
      show(
        user
          ? { tone: "info", message: "Wishlists are saved on customer accounts." }
          : {
              tone: "info",
              message: "Sign in to save favourites.",
              needsSignIn: true,
            },
      );
      return;
    }

    // Read fresh so a rapid double tap or another tab can't flip the wrong way.
    const currentlySaved = resolveWishlistProductIds(
      getWishlistSnapshot(customerId),
    ).includes(productId);

    // A first-time customer is shown the demo list as saved. Persist it before
    // changing anything so removing one item doesn't wipe the rest.
    if (
      !hasStoredWishlist(customerId) &&
      !writeWishlistProductIds(customerId, MOCK_WISHLIST_SEED_PRODUCT_IDS)
    ) {
      show({ tone: "error", message: "Couldn't update your wishlist." });
      return;
    }

    if (!setWishlistProductSaved(customerId, productId, !currentlySaved)) {
      show({ tone: "error", message: "Couldn't update your wishlist." });
      return;
    }

    show(
      currentlySaved
        ? { tone: "removed", message: `${productName} removed from wishlist.` }
        : { tone: "added", message: `${productName} saved to wishlist.` },
    );
  }, [customerId, user, productId, productName]);

  return { saved, toggle, feedback };
}
