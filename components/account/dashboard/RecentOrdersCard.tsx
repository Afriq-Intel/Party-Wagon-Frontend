import Link from "next/link";
import { DashboardCard } from "./DashboardCard";
import type { MockOrder, MockOrderStatus } from "./mock-data";

const STATUS_LABEL: Record<MockOrderStatus, string> = {
  confirmed: "Confirmed",
  packed: "Packed",
  on_its_way: "On its way",
  delivered: "Delivered",
};

type RecentOrdersCardProps = {
  orders: readonly MockOrder[];
};

export function RecentOrdersCard({ orders }: RecentOrdersCardProps) {
  return (
    <DashboardCard title="Recent orders" action={{ label: "View all orders", href: "/account/orders" }}>
      {orders.length === 0 ? (
        <p className="py-6 text-center font-outfit text-sm text-midnight-party/65">
          No orders yet. Your next party order will show up here.
        </p>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="hidden grid-cols-[1.2fr_1.2fr_1fr_1fr_auto] gap-4 border-b border-midnight-party/15 pb-2 font-outfit text-[11px] font-medium uppercase tracking-wide text-midnight-party/60 sm:grid"
          >
            <span>Order</span>
            <span>Placed on</span>
            <span>Total</span>
            <span>Status</span>
            <span className="w-5" />
          </div>
          <ul className="divide-y divide-midnight-party/10">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 transition hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster sm:grid-cols-[1.2fr_1.2fr_1fr_1fr_auto]"
                >
                  <span className="font-outfit text-sm font-semibold text-midnight-party">
                    {order.reference}
                  </span>
                  <span className="hidden font-outfit text-sm text-midnight-party/65 sm:block">
                    {order.placedOn}
                  </span>
                  <span className="font-outfit text-sm font-semibold text-midnight-party">
                    GH₵ {order.totalGhs.toFixed(2)}
                  </span>
                  <span className="justify-self-start font-outfit text-sm font-medium text-midnight-party sm:justify-self-auto">
                    {STATUS_LABEL[order.status]}
                  </span>
                  <span
                    aria-hidden="true"
                    className="row-span-2 hidden h-5 w-5 items-center justify-center text-midnight-party sm:flex"
                  >
                    ›
                  </span>
                  <span className="col-span-2 font-outfit text-xs text-midnight-party/60 sm:hidden">
                    Placed {order.placedOn}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </DashboardCard>
  );
}
