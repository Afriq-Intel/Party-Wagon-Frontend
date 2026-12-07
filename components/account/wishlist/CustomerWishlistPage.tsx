"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Heart,
  Plus,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";
import {
  getWishlistSnapshot,
  hasStoredWishlist,
  resolveWishlistProductIds,
  setWishlistProductSaved,
  subscribeToWishlistChanges,
  WISHLIST_SSR_PLACEHOLDER,
  writeWishlistProductIds,
} from "@/lib/account/wishlist-mock";
import { useAuth } from "@/lib/auth/auth-context";
import { useCart } from "@/lib/cart/cart-context";
import {
  cartLineKey,
  formatGhs,
  getCataloguePriceLabel,
  getDefaultVariant,
  getVariantOptionSummary,
  productHasMultipleVariants,
  resolveVariantImage,
} from "@/lib/catalogue/variants";
import type { CatalogueProduct } from "@/types/catalogue";
import { MOCK_WISHLIST_SEED_PRODUCT_IDS } from "./mock-wishlist-data";

const WISHLIST_PATH = "/account/wishlist";

type CustomerWishlistPageProps = {
  /** Demo catalogue products, loaded by the route from getCatalogue(). */
  products: readonly CatalogueProduct[];
};

/** "1 saved item" / "4 saved items" — availability is counted separately. */
function formatSavedCount(count: number) {
  return `${count} saved item${count === 1 ? "" : "s"}`;
}

/**
 * Customer Wishlist screen. Auth is enforced by the route's RequireAuth gate.
 *
 * Saved product ids come from the demo wishlist store (localStorage, per
 * customer) and are resolved against the existing catalogue fixtures; cart
 * actions reuse the cart store. No API is called and no auth state is touched.
 */
export function CustomerWishlistPage({ products }: CustomerWishlistPageProps) {
  const { user } = useAuth();
  const { addItem, recentlyAddedId } = useCart();
  const customerId = user?.id ?? null;

  // The server render uses a sentinel that cannot be valid localStorage JSON.
  // The client snapshot is the real saved list and becomes available as soon as
  // the authenticated customer is known.
  const snapshot = useSyncExternalStore(
    subscribeToWishlistChanges,
    () => getWishlistSnapshot(customerId),
    () => WISHLIST_SSR_PLACEHOLDER,
  );
  const ready = customerId !== null && snapshot !== WISHLIST_SSR_PLACEHOLDER;
  const storeFailed = customerId !== null && snapshot === null;

  const [announcement, setAnnouncement] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [locallyAddedId, setLocallyAddedId] = useState<string | null>(null);

  const saveProduct = useCallback(
    (productId: string, saved: boolean) => {
      if (!customerId) return false;
      if (setWishlistProductSaved(customerId, productId, saved)) {
        setStorageError(null);
        return true;
      }
      setStorageError(
        "We couldn't update your wishlist. Your browser may be blocking local storage.",
      );
      return false;
    },
    [customerId],
  );

  // Give a first-time customer the demo basket rather than an unexplained
  // empty list. Only runs when this device has never stored a wishlist.
  useEffect(() => {
    if (!ready || !customerId) return;
    if (hasStoredWishlist(customerId)) return;
    writeWishlistProductIds(customerId, MOCK_WISHLIST_SEED_PRODUCT_IDS);
  }, [ready, customerId]);

  const savedIds = useMemo(
    () => resolveWishlistProductIds(snapshot),
    [snapshot],
  );

  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const savedProducts = useMemo(
    () =>
      savedIds
        .map((id) => productsById.get(id))
        .filter((product): product is CatalogueProduct => Boolean(product)),
    [savedIds, productsById],
  );

  const availability = useMemo(() => {
    const inStock = savedProducts.filter((product) => product.inStock).length;
    return { inStock, soldOut: savedProducts.length - inStock };
  }, [savedProducts]);

  function removeProduct(product: CatalogueProduct) {
    if (!saveProduct(product.id, false)) return;
    setAnnouncement(`${product.name} removed from your wishlist.`);
  }

  function moveToCart(product: CatalogueProduct) {
    const variant = getDefaultVariant(product);
    if (!variant.inStock) return;

    addItem({
      productId: product.id,
      variantId: variant.id,
      variantName: variant.name,
      slug: product.slug,
      name: product.name,
      image: resolveVariantImage(product, variant),
      priceGhs: variant.priceGhs,
      priceLabel: variant.priceLabel,
    });

    setLocallyAddedId(product.id);
    setAnnouncement(`${product.name} added to your cart.`);
    window.setTimeout(
      () => setLocallyAddedId((current) => (current === product.id ? null : current)),
      1600,
    );
  }

  return (
    <CustomerDashboardShell
      activeHref={WISHLIST_PATH}
      badges={{ [WISHLIST_PATH]: savedProducts.length }}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-outfit text-xs text-midnight-party/60">
              My account / Wishlist
            </p>
            <h1 className="mt-2 font-oswald text-3xl font-bold uppercase tracking-wide text-midnight-party sm:text-4xl">
              Your party shortlist
            </h1>
            <p className="mt-2 font-outfit text-sm text-midnight-party/70">
              Keep the good stuff here so it’s one tap away when you’re ready
              to celebrate.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Find more to save
          </Link>
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>

        {storageError ? (
          <p
            role="alert"
            className="rounded-xl border border-radiant-rose/30 bg-radiant-rose/5 px-4 py-3 font-outfit text-[13px] leading-relaxed text-radiant-rose"
          >
            {storageError}
          </p>
        ) : null}

        {storeFailed ? (
          <WishlistLoadError onRetry={() => window.location.reload()} />
        ) : !ready ? (
          <WishlistSkeleton />
        ) : savedProducts.length === 0 ? (
          <WishlistEmpty />
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3 sm:max-w-xl sm:grid-cols-3 sm:gap-4">
              <WishlistStat
                label="Saved items"
                value={String(savedProducts.length)}
              />
              <WishlistStat label="Ready to ship" value={String(availability.inStock)} />
              <WishlistStat
                label="Out of stock"
                value={String(availability.soldOut)}
              />
            </dl>

            <section aria-label="Saved products" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-oswald text-xl font-semibold uppercase tracking-wide text-midnight-party sm:text-2xl">
                  {formatSavedCount(savedProducts.length)}
                </h2>
                <Link
                  href="/catalogue"
                  className="font-outfit text-sm font-semibold text-midnight-party underline-offset-4 hover:text-radiant-rose hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
                >
                  Browse the catalogue →
                </Link>
              </div>

              <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {savedProducts.map((product) => (
                  <li key={product.id} className="min-w-0">
                    <WishlistCard
                      product={product}
                      added={locallyAddedId === product.id}
                      recentlyAddedId={recentlyAddedId}
                      onRemove={() => removeProduct(product)}
                      onAddToCart={() => moveToCart(product)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </CustomerDashboardShell>
  );
}

function WishlistStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-black/10 bg-white px-4 py-3">
      <dt className="font-outfit text-[11px] font-semibold uppercase tracking-[0.12em] text-midnight-party/55">
        {label}
      </dt>
      <dd className="mt-1 font-oswald text-2xl font-semibold tabular-nums text-midnight-party">
        {value}
      </dd>
    </div>
  );
}

type WishlistCardProps = {
  product: CatalogueProduct;
  added: boolean;
  recentlyAddedId: string | null;
  onRemove: () => void;
  onAddToCart: () => void;
};

function WishlistCard({
  product,
  added,
  recentlyAddedId,
  onRemove,
  onAddToCart,
}: WishlistCardProps) {
  const hasMultiple = productHasMultipleVariants(product);
  const defaultVariant = getDefaultVariant(product);
  const optionsSummary = getVariantOptionSummary(product);
  const inCart = recentlyAddedId === cartLineKey(product.id, defaultVariant.id);
  const canAdd =
    product.inStock &&
    (hasMultiple
      ? product.variants.some((variant) => variant.inStock)
      : defaultVariant.inStock);
  const showAdded = canAdd && (inCart || added);

  const status = !product.inStock
    ? { label: "Out of stock", tone: "sold-out" as const }
    : { label: "In stock", tone: "in-stock" as const };

  return (
    <article className="group relative flex h-full min-w-0 flex-col rounded-2xl border border-black/10 bg-white p-3 transition duration-300 hover:border-lilac-luster/30 hover:shadow-[0_12px_32px_rgba(51,16,56,0.08)] motion-reduce:transition-none sm:p-3.5">
      <Link
        href={`/catalogue/${product.slug}`}
        className="relative block overflow-hidden rounded-xl bg-[#f3eef2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={product.image}
            alt={product.name}
            fill
            quality={90}
            sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 360px"
            className="object-cover object-[center_35%] transition duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      </Link>

      <div className="mt-3 flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="truncate font-outfit text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-lagoon">
          {product.brand}
          {product.categoryName ? (
            <>
              <span className="mx-1.5 text-midnight-party/25">·</span>
              {product.categoryName}
            </>
          ) : null}
        </p>
        <h3 className="line-clamp-2 font-outfit text-[0.95rem] font-semibold leading-snug text-midnight-party">
          <Link
            href={`/catalogue/${product.slug}`}
            className="transition hover:text-lilac-luster focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            {product.name}
          </Link>
        </h3>

        <div className="flex flex-wrap items-baseline gap-2">
          <p className="font-outfit text-base font-bold text-midnight-party">
            {getCataloguePriceLabel(product)}
          </p>
          <p className="font-outfit text-xs text-midnight-party/50">
            {hasMultiple
              ? `${formatGhs(defaultVariant.priceGhs)} per ${defaultVariant.name}`
              : `per ${defaultVariant.name}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-outfit text-[11px] font-semibold uppercase tracking-wide ${
              status.tone === "in-stock"
                ? "bg-blue-lagoon/12 text-[#0f6f6a]"
                : "bg-midnight-party/8 text-midnight-party/60"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                status.tone === "in-stock" ? "bg-blue-lagoon" : "bg-midnight-party/40"
              }`}
            />
            {status.label}
          </span>
          {optionsSummary ? (
            <span className="font-outfit text-[11px] font-medium text-midnight-party/50">
              {optionsSummary}
              {hasMultiple ? (
                <>
                  {" · "}
                  <Link
                    href={`/catalogue/${product.slug}`}
                    className="font-semibold text-midnight-party underline-offset-2 transition hover:text-radiant-rose hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
                  >
                    Choose options
                  </Link>
                </>
              ) : null}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-midnight-party/8 pt-3">
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!canAdd}
          aria-label={
            showAdded
              ? `${product.name} added to cart`
              : hasMultiple
                ? `Add ${product.name} (${defaultVariant.name}) to cart`
                : `Add ${product.name} to cart`
          }
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 font-outfit text-[13px] font-semibold text-white transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-midnight-party/25 disabled:text-white/70 ${
            showAdded
              ? "bg-blue-lagoon"
              : "bg-midnight-party hover:bg-[#4a1a52]"
          }`}
        >
          {showAdded ? (
            <>
              <Check size={16} aria-hidden="true" strokeWidth={2.5} />
              Added
            </>
          ) : (
            <>
              <ShoppingCart size={16} aria-hidden="true" strokeWidth={2.25} />
              {canAdd ? "Add to Cart" : "Sold out"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party/60 transition hover:bg-radiant-rose/10 hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-radiant-rose"
          aria-label={`Remove ${product.name} from your wishlist`}
          title="Remove from wishlist"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Remove</span>
        </button>
      </div>
    </article>
  );
}

function WishlistLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <section
      role="alert"
      className="flex flex-col items-center gap-4 rounded-2xl border border-radiant-rose/25 bg-white px-6 py-14 text-center"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-radiant-rose/10 text-radiant-rose">
        <RotateCcw className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="max-w-md font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party sm:text-3xl">
        We couldn&apos;t load your wishlist
      </h2>
      <p className="max-w-md font-outfit text-sm leading-relaxed text-midnight-party/70">
        Your saved items could not be read. Check that browser storage is
        available, then try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Try again
      </button>
    </section>
  );
}

function WishlistEmpty() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-midnight-party/20 bg-white px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lilac-luster/10 text-lilac-luster">
        <Heart className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="max-w-md font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party sm:text-3xl">
        Nothing saved yet
      </h2>
      <p className="max-w-md font-outfit text-sm leading-relaxed text-midnight-party/70">
        Tap the heart on any drink, platter or party extra and it lands here.
        Keep your favourites in one place, then send them straight to your cart.
      </p>
      <Link
        href="/catalogue"
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Start your shortlist
      </Link>
    </section>
  );
}

function WishlistSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">Loading your wishlist…</span>
      <div className="grid grid-cols-2 gap-3 sm:max-w-xl sm:grid-cols-3 sm:gap-4">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className="h-[74px] animate-pulse rounded-xl bg-midnight-party/5"
          />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className="h-64 animate-pulse rounded-2xl bg-midnight-party/5"
          />
        ))}
      </div>
    </div>
  );
}
