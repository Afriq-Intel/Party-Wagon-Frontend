"use client";

import { RotateCcw } from "lucide-react";
import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";

const WISHLIST_PATH = "/account/wishlist";

export default function CustomerWishlistError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <CustomerDashboardShell activeHref={WISHLIST_PATH}>
      <section
        role="alert"
        className="flex flex-col items-center gap-4 rounded-2xl border border-radiant-rose/25 bg-white px-6 py-14 text-center"
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-radiant-rose/10 text-radiant-rose">
          <RotateCcw className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="max-w-md font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party sm:text-3xl">
          We couldn&apos;t load your wishlist
        </h1>
        <p className="max-w-md font-outfit text-sm leading-relaxed text-midnight-party/70">
          The catalogue could not be loaded just now. Check your connection and
          try again.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      </section>
    </CustomerDashboardShell>
  );
}
