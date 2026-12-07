import Link from "next/link";
import {
  CalendarDays,
  Heart,
  House,
  Package,
  PartyPopper,
  Truck,
  User,
  type LucideIcon,
} from "lucide-react";

export type CustomerNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

/** Customer account routes. Routes not yet built will 404 until their screens land. */
export const CUSTOMER_NAV_ITEMS: readonly CustomerNavItem[] = [
  { label: "Dashboard", href: "/account/dashboard", icon: House },
  { label: "My Orders", href: "/account/orders", icon: Package },
  { label: "Track Orders", href: "/account/orders/track", icon: Truck },
  { label: "My Party Plans", href: "/account/plans", icon: PartyPopper },
  { label: "My Bookings", href: "/account/bookings", icon: CalendarDays },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "My Profile", href: "/account/profile", icon: User },
];

export type CustomerNavProps = {
  activeHref: string;
  /** Optional count badges keyed by nav href. */
  badges?: Partial<Record<string, number>>;
  /** Vertical list for the desktop sidebar, horizontal scroller on small screens. */
  variant: "sidebar" | "strip";
};

export function CustomerNav({ activeHref, badges, variant }: CustomerNavProps) {
  const isSidebar = variant === "sidebar";

  return (
    <nav aria-label="Customer account" className={isSidebar ? "" : "overflow-x-auto"}>
      <ul className={isSidebar ? "flex flex-col gap-1" : "flex gap-2 pb-1"}>
        {CUSTOMER_NAV_ITEMS.map((item) => {
          const isActive = item.href === activeHref;
          const Icon = item.icon;
          const badge = badges?.[item.href];

          return (
            <li key={item.href} className={isSidebar ? "" : "shrink-0"}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl font-outfit text-[15px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster ${
                  isSidebar ? "px-4 py-3" : "px-3 py-2 text-sm"
                } ${
                  isActive
                    ? "bg-midnight-party font-semibold text-white"
                    : "font-medium text-midnight-party hover:bg-white/70"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{item.label}</span>
                {badge !== undefined && badge > 0 ? (
                  <span
                    className={`ml-auto rounded-md px-2 py-0.5 text-xs font-semibold ${
                      isActive ? "bg-white/20 text-white" : "bg-white text-midnight-party"
                    }`}
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
