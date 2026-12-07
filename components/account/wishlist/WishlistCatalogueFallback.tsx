import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";

const WISHLIST_PATH = "/account/wishlist";

/** Shell-only placeholder while the demo catalogue fixtures resolve. */
export function WishlistCatalogueFallback() {
  return (
    <CustomerDashboardShell activeHref={WISHLIST_PATH}>
      <div aria-busy="true" aria-live="polite" className="flex flex-col gap-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-midnight-party/10" />
        <div className="h-5 w-80 animate-pulse rounded bg-midnight-party/8" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl bg-midnight-party/5" />
          <div className="h-64 animate-pulse rounded-2xl bg-midnight-party/5" />
          <div className="h-64 animate-pulse rounded-2xl bg-midnight-party/5" />
        </div>
      </div>
    </CustomerDashboardShell>
  );
}
