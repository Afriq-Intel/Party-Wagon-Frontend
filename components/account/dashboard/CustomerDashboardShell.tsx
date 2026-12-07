"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { CircleHelp, LogOut, ShoppingCart } from "lucide-react";
import { PartyWagonLogo } from "@/components/brand/PartyWagonLogo";
import { useWishlist } from "@/lib/account/use-wishlist";
import { useAuth } from "@/lib/auth/auth-context";
import { getLoginPathForRole } from "@/lib/auth/post-login";
import { useCart } from "@/lib/cart/cart-context";
import { CustomerNav, type CustomerNavProps } from "./CustomerNav";
import { CustomerProfileMenu } from "./CustomerProfileMenu";

type CustomerDashboardShellProps = {
  activeHref: string;
  badges?: CustomerNavProps["badges"];
  children: ReactNode;
};

export function CustomerDashboardShell({
  activeHref,
  badges,
  children,
}: CustomerDashboardShellProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const { itemCount } = useCart();
  const { ready: wishlistReady, count: wishlistCount } = useWishlist();

  // Live wishlist count from the shared store, so every customer page shows it.
  // A page-supplied badge (the wishlist page's catalogue-resolved count) wins.
  const navBadges = useMemo(
    () => ({
      ...(wishlistReady ? { "/account/wishlist": wishlistCount } : {}),
      ...badges,
    }),
    [wishlistReady, wishlistCount, badges],
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#fbf7f9] lg:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col bg-offwhite/70 px-4 py-6 lg:flex">
        <Link
          href="/account/dashboard"
          className="-mx-4 -mt-6 mb-6 flex items-center justify-center bg-midnight-party px-6 py-5"
        >
          <PartyWagonLogo tone="white" className="h-14" priority />
        </Link>

        <p className="px-2 font-outfit text-[11px] font-semibold uppercase tracking-[0.15em] text-midnight-party">
          Let&apos;s make memories
        </p>
        <p className="mb-6 px-2 font-outfit text-sm text-midnight-party/70">
          Your party starts here.
        </p>

        <CustomerNav activeHref={activeHref} badges={navBadges} variant="sidebar" />

        <div className="mt-auto space-y-4 pt-8">
          <div className="mb-0 border-t border-midnight-party/10" aria-hidden="true" />
          <div className="rounded-2xl bg-white/70 p-4">
            <CircleHelp className="mb-3 h-6 w-6 text-radiant-rose" aria-hidden="true" />
            <p className="font-outfit text-sm font-semibold text-midnight-party">
              A little party help?
            </p>
            <p className="mb-3 font-outfit text-xs text-midnight-party/65">
              Try Party Planner
            </p>
            <Link
              href="/planner"
              className="font-outfit text-sm font-semibold text-midnight-party underline-offset-4 hover:text-radiant-rose hover:underline"
            >
              Chat with us →
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              void logout().then((role) =>
        router.replace(getLoginPathForRole(role)),
      );
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-outfit text-[15px] font-medium text-midnight-party transition hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-midnight-party/10 bg-white px-4 py-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3 lg:hidden">
            <Link href="/account/dashboard" className="shrink-0">
              <PartyWagonLogo tone="dark" className="h-9" />
            </Link>
          </div>

          <p className="hidden font-outfit text-xs font-medium uppercase tracking-wide text-midnight-party/60 lg:block">
            What are your plans for the night?
          </p>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <Link
              href="/catalogue"
              aria-label={`Cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
              className="relative inline-flex items-center gap-2 rounded-full px-2 py-1.5 font-outfit text-sm font-medium text-midnight-party transition hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              {itemCount > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-radiant-rose px-1.5 text-xs font-semibold text-white">
                  {itemCount}
                </span>
              ) : null}
            </Link>

            <CustomerProfileMenu />
          </div>
        </header>

        <div className="border-b border-midnight-party/10 bg-white px-4 py-3 lg:hidden">
          <CustomerNav activeHref={activeHref} badges={navBadges} variant="strip" />
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
