import Link from "next/link";
import { Package, PartyPopper, Search, Truck, type LucideIcon } from "lucide-react";
import { DashboardCard } from "./DashboardCard";

type QuickAction = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const QUICK_ACTIONS: readonly QuickAction[] = [
  { label: "Shop now", href: "/catalogue", icon: Package },
  { label: "Track order", href: "/account/orders/track", icon: Truck },
  { label: "Plan a party", href: "/planner", icon: PartyPopper },
  { label: "Browse services", href: "/services", icon: Search },
];

export function QuickActionsCard() {
  return (
    <DashboardCard title="Let's get the party started">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <Link
              href={href}
              className="flex h-full flex-col items-center gap-3 rounded-xl px-2 py-4 text-center transition hover:bg-offwhite/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              <Icon className="h-8 w-8 text-midnight-party" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-outfit text-sm font-medium text-midnight-party">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}
