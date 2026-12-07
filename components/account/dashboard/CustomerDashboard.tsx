"use client";

import { useAuth } from "@/lib/auth/auth-context";
import { CustomerDashboardShell } from "./CustomerDashboardShell";
import { DashboardStatCards, type DashboardStat } from "./DashboardStatCards";
import { DashboardWelcomeBanner } from "./DashboardWelcomeBanner";
import { DeliveryProgressCard } from "./DeliveryProgressCard";
import { PickedProductsCard } from "./PickedProductsCard";
import { QuickActionsCard } from "./QuickActionsCard";
import { RecentOrdersCard } from "./RecentOrdersCard";
import { SavedPartyPlansCard } from "./SavedPartyPlansCard";
import { UpcomingBookingsCard } from "./UpcomingBookingsCard";
import {
  MOCK_ACTIVE_DELIVERY,
  MOCK_ACTIVE_DELIVERY_COUNT,
  MOCK_BOOKING_COUNT,
  MOCK_ORDER_COUNT,
  MOCK_PARTY_PLAN_COUNT,
  MOCK_PICKED_PRODUCTS,
  MOCK_RECENT_ORDERS,
  MOCK_SAVED_PARTY_PLAN,
  MOCK_UPCOMING_BOOKING,
} from "./mock-data";

const DASHBOARD_PATH = "/account/dashboard";

/**
 * Customer dashboard composition. Auth is enforced by the route's RequireAuth gate.
 * Data shown below is MOCK DATA from ./mock-data, except the user's name, which
 * comes from the existing auth session.
 */
export function CustomerDashboard() {
  const { user } = useAuth();
  const firstName =
    user?.profile?.first_name || user?.profile?.preferred_name || "there";

  const stats: DashboardStat[] = [
    { label: "My Orders", value: MOCK_ORDER_COUNT, href: "/account/orders" },
    {
      label: "Active Deliveries",
      value: MOCK_ACTIVE_DELIVERY_COUNT,
      href: "/account/orders/track",
    },
    {
      label: "My Bookings",
      value: MOCK_BOOKING_COUNT,
      caption: "Your next event, sorted",
      href: "/account/bookings",
    },
    {
      label: "My Party Plans",
      value: MOCK_PARTY_PLAN_COUNT,
      caption: "Big ideas in the making",
      href: "/account/plans",
    },
  ];

  return (
    <CustomerDashboardShell
      activeHref={DASHBOARD_PATH}
      badges={{ "/account/orders": MOCK_ORDER_COUNT }}
    >
      <div className="flex flex-col gap-6">
        <DashboardWelcomeBanner firstName={firstName} />

        <DashboardStatCards stats={stats} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <RecentOrdersCard orders={MOCK_RECENT_ORDERS} />
            <DeliveryProgressCard delivery={MOCK_ACTIVE_DELIVERY} />
            <UpcomingBookingsCard bookings={[MOCK_UPCOMING_BOOKING]} />
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <QuickActionsCard />
            <SavedPartyPlansCard plans={[MOCK_SAVED_PARTY_PLAN]} />
            <PickedProductsCard products={MOCK_PICKED_PRODUCTS} />
          </div>
        </div>
      </div>
    </CustomerDashboardShell>
  );
}
