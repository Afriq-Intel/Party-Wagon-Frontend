"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Truck } from "lucide-react";
import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";
import { DashboardCard } from "@/components/account/dashboard/DashboardCard";
import type { MockOrderStatus } from "@/components/account/dashboard/mock-data";
import { OrderStatusBadge } from "@/components/operations/orders/OrderStatusBadge";
import {
  formatOperationsOrderDate,
  formatOperationsOrderMoney,
  operationsOrderStatusLabel,
} from "@/lib/data/operations-orders";
import { useCustomerOrders } from "@/hooks/useCustomerOrders";
import type { OperationsOrder } from "@/types/operations-orders";
import {
  MOCK_CUSTOMER_ORDERS,
  MOCK_ORDER_FILTERS,
  MOCK_ORDER_TRACKING,
  type MockCustomerOrder,
  type MockOrderFilter,
  type MockPaymentStatus,
} from "./mock-orders-data";

const ORDERS_PATH = "/account/orders";

export const FULFILMENT_LABEL: Record<MockOrderStatus, string> = {
  confirmed: "Confirmed",
  packed: "Packed",
  on_its_way: "On its way",
  delivered: "Delivered",
};

export const PAYMENT_LABEL: Record<MockPaymentStatus, string> = {
  paid: "Paid",
  pending: "Payment pending",
  failed: "Payment failed",
};

/**
 * Customer My Orders screen. Auth is enforced by the route's RequireAuth gate.
 *
 * Order data sources, in priority order:
 *   1. The shared order store (orders the customer actually placed via
 *      mock checkout), filtered to the signed-in customer by
 *      useCustomerOrders().
 *   2. Demo data from ./mock-orders-data, kept as a separate fallback so
 *      the page has something to show for visitors without orders.
 *
 * No mock status is invented for live records — the live card renders
 * OperationsOrderStatus directly through the existing OrderStatusBadge.
 */
export function CustomerOrdersPage() {
  const { orders: liveOrders, ready: liveReady } = useCustomerOrders();
  const hasLiveOrders = liveReady && liveOrders.length > 0;

  const [filter, setFilter] = useState<MockOrderFilter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: MOCK_CUSTOMER_ORDERS.length,
      on_its_way: MOCK_CUSTOMER_ORDERS.filter((o) => o.fulfilmentStatus === "on_its_way").length,
      delivered: MOCK_CUSTOMER_ORDERS.filter((o) => o.fulfilmentStatus === "delivered").length,
    }),
    [],
  );

  const visibleOrders = useMemo(() => {
    const term = query.trim().toLowerCase();
    return MOCK_CUSTOMER_ORDERS.filter((order) => {
      if (filter !== "all" && order.fulfilmentStatus !== filter) return false;
      if (!term) return true;
      return (
        order.reference.toLowerCase().includes(term) ||
        order.title.toLowerCase().includes(term) ||
        order.summary.toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term))
      );
    });
  }, [filter, query]);

  const activeOrder = MOCK_CUSTOMER_ORDERS.find((o) => o.fulfilmentStatus === "on_its_way");

  return (
    <CustomerDashboardShell
      activeHref={ORDERS_PATH}
      badges={{ [ORDERS_PATH]: hasLiveOrders ? liveOrders.length : counts.all }}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-outfit text-xs text-midnight-party/60">My account / My orders</p>
            <h1 className="mt-2 font-oswald text-3xl font-bold uppercase tracking-wide text-midnight-party sm:text-4xl">
              Your happy mail
            </h1>
            <p className="mt-2 font-outfit text-sm text-midnight-party/70">
              From party wish list to your doorstep. Follow every little detail.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex w-fit shrink-0 items-center rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            Keep shopping →
          </Link>
        </div>

        {hasLiveOrders ? (
          <LiveOrdersView orders={liveOrders} />
        ) : (
          <>
            {activeOrder ? (
              <section className="flex flex-col gap-3 rounded-2xl bg-lilac-luster/10 p-5 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-midnight-party text-white">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-oswald text-xl font-semibold uppercase tracking-wide text-midnight-party">
                    Good things are on their way.
                  </h2>
                  <p className="font-outfit text-sm text-midnight-party/70">
                    You have {counts.on_its_way} active {counts.on_its_way === 1 ? "delivery" : "deliveries"}. We&apos;ll keep you in the loop.
                  </p>
                </div>
                <span className="w-fit rounded-full bg-white px-4 py-2 font-outfit text-xs font-semibold text-midnight-party">
                  Next arrival · {MOCK_ORDER_TRACKING.estimatedArrival.split(",")[0]}
                </span>
              </section>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="flex min-w-0 flex-col gap-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div role="tablist" aria-label="Filter orders by status" className="flex flex-wrap gap-2">
                    {MOCK_ORDER_FILTERS.map((option) => {
                      const isActive = filter === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setFilter(option.value)}
                          className={`inline-flex items-center gap-3 rounded-full px-4 py-2 font-outfit text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster ${
                            isActive
                              ? "bg-midnight-party text-white"
                              : "bg-white text-midnight-party hover:bg-offwhite"
                          }`}
                        >
                          {option.label}
                          <span className={isActive ? "text-white/80" : "text-midnight-party/60"}>
                            {counts[option.value]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="relative block w-full sm:max-w-xs">
                    <span className="sr-only">Search orders</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-midnight-party/50" aria-hidden="true" />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search order or item"
                      className="w-full rounded-xl border border-black/10 bg-white py-2.5 pl-9 pr-3 font-outfit text-sm text-midnight-party placeholder:text-midnight-party/45 focus:border-lilac-luster focus:outline-none"
                    />
                  </label>
                </div>

                {visibleOrders.length === 0 ? (
                  <p className="rounded-2xl border border-black/10 bg-white p-8 text-center font-outfit text-sm text-midnight-party/70">
                    No orders match that search. Try a different reference or item.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-4">
                    {visibleOrders.map((order) => (
                      <li key={order.id}>
                        <OrderCard order={order} />
                      </li>
                    ))}
                  </ul>
                )}

                <p className="font-outfit text-sm text-midnight-party/60">
                  Showing {visibleOrders.length} of {MOCK_CUSTOMER_ORDERS.length} orders
                </p>
              </div>

              <aside className="min-w-0">
                {activeOrder ? <FollowTheJoyCard /> : null}
              </aside>
            </div>
          </>
        )}
      </div>
    </CustomerDashboardShell>
  );
}

/**
 * Live order list rendered when the signed-in customer has at least one
 * order in the shared store. Uses OperationsOrder fields directly; the
 * existing OrderStatusBadge component renders OperationsOrderStatus, so
 * no status mapping is invented here.
 */
function LiveOrdersView({ orders }: { orders: OperationsOrder[] }) {
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.id}>
            <LiveOrderCard order={order} />
          </li>
        ))}
      </ul>
      <p className="font-outfit text-sm text-midnight-party/60">
        Showing {orders.length} of {orders.length} orders
      </p>
    </div>
  );
}

function livePaymentLabel(
  status: OperationsOrder["payment"]["status"],
): string {
  switch (status) {
    case "paid":
      return "Paid";
    case "pending":
      return "Payment pending";
    case "failed":
      return "Payment failed";
  }
}

function LiveOrderCard({ order }: { order: OperationsOrder }) {
  return (
    <article className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_12px_32px_rgba(51,16,56,0.06)] sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-oswald text-xl font-semibold uppercase tracking-wide text-midnight-party sm:text-2xl">
            Order {order.reference}
          </h2>
          <p className="mt-1 font-outfit text-sm text-midnight-party/65">
            Placed {formatOperationsOrderDate(order.createdAt)} ·{" "}
            {order.itemCount} items
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <div className="my-4 border-t border-midnight-party/10" />

      <div className="flex gap-3 overflow-x-auto sm:gap-4">
        {order.lines.map((line) => (
          <div
            key={`${line.productId}-${line.variantId}`}
            className="flex w-36 shrink-0 flex-col gap-2 sm:w-40"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-offwhite/50">
              <Image
                src={line.image}
                alt={line.name}
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
            <p className="font-outfit text-xs font-medium text-midnight-party">
              {line.name}
              {line.quantity > 1 ? ` × ${line.quantity}` : ""}
            </p>
          </div>
        ))}
        <div className="min-w-0 flex-1 self-center">
          <p className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
            {operationsOrderStatusLabel(order.status)}
          </p>
          <p className="font-outfit text-sm text-midnight-party/70">
            Delivery to {order.address.city}
            {order.address.area ? ` · ${order.address.area}` : ""}
          </p>
          <p className="mt-1 font-outfit text-xs text-midnight-party/60">
            {livePaymentLabel(order.payment.status)}
          </p>
        </div>
      </div>

      <footer className="mt-5 flex flex-col gap-4 border-t border-midnight-party/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-outfit text-sm text-midnight-party/65">
          Total{" "}
          <span className="ml-2 font-oswald text-xl font-semibold text-midnight-party">
            {formatOperationsOrderMoney(order.totalGhs)}
          </span>
        </p>
        <Link
          href={`/account/orders/${order.id}`}
          className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
        >
          View order details →
        </Link>
      </footer>
    </article>
  );
}

function OrderCard({ order }: { order: MockCustomerOrder }) {
  const isOnTheWay = order.fulfilmentStatus === "on_its_way";

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-[0_12px_32px_rgba(51,16,56,0.06)] sm:p-6 ${
        isOnTheWay ? "border-midnight-party" : "border-black/10"
      }`}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-oswald text-xl font-semibold uppercase tracking-wide text-midnight-party sm:text-2xl">
            Order {order.reference}
          </h2>
          <p className="mt-1 font-outfit text-sm text-midnight-party/65">
            Placed {order.placedOn} · {order.partyFavourites} party favourites
          </p>
        </div>
        <span
          className={`w-fit rounded-full px-3 py-1 font-outfit text-xs font-semibold ${
            isOnTheWay ? "bg-lilac-luster/10 text-lilac-luster" : "bg-blue-lagoon/20 text-midnight-party"
          }`}
        >
          {FULFILMENT_LABEL[order.fulfilmentStatus]}
        </span>
      </header>

      <div className="my-4 border-t border-midnight-party/10" />

      <div className="flex gap-3 overflow-x-auto sm:gap-4">
        {order.items.map((item) => (
          <div key={item.name} className="flex w-36 shrink-0 flex-col gap-2 sm:w-40">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-offwhite/50">
              <Image src={item.image} alt={item.name} fill sizes="160px" className="object-cover" />
            </div>
            <p className="font-outfit text-xs font-medium text-midnight-party">
              {item.name}
              {item.quantity > 1 ? ` × ${item.quantity}` : ""}
            </p>
          </div>
        ))}
        <div className="min-w-0 flex-1 self-center">
          <p className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">{order.title}</p>
          <p className="font-outfit text-sm text-midnight-party/70">{order.summary}</p>
          <p className="mt-1 font-outfit text-sm text-midnight-party/65">{order.deliveryLine}</p>
          <p className="mt-1 font-outfit text-xs text-midnight-party/60">{PAYMENT_LABEL[order.paymentStatus]}</p>
        </div>
      </div>

      <footer className="mt-5 flex flex-col gap-4 border-t border-midnight-party/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-outfit text-sm text-midnight-party/65">
          Total{" "}
          <span className="ml-2 font-oswald text-xl font-semibold text-midnight-party">
            GH₵ {order.totalGhs.toFixed(2)}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/account/orders/${order.id}`}
            className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            View order details →
          </Link>
          {isOnTheWay ? (
            <Link
              href="/account/orders/track"
              className="rounded-lg bg-midnight-party px-4 py-2.5 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              Tracking now →
            </Link>
          ) : (
            <Link
              href="/catalogue"
              className="rounded-lg bg-lilac-luster/10 px-4 py-2.5 font-outfit text-sm font-semibold text-midnight-party transition hover:bg-lilac-luster/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              Buy again ↗
            </Link>
          )}
        </div>
      </footer>
    </article>
  );
}

function FollowTheJoyCard() {
  return (
    <DashboardCard title="Follow the joy">
      <p className="-mt-2 mb-4 font-outfit text-sm text-midnight-party/65">Order {MOCK_ORDER_TRACKING.orderReference}</p>

      <div className="mb-6 rounded-xl bg-amber-100/70 p-4">
        <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/70">
          Estimated arrival
        </p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-oswald text-xl font-semibold text-midnight-party">{MOCK_ORDER_TRACKING.estimatedArrival}</p>
          <p className="font-outfit text-sm text-midnight-party/70">{MOCK_ORDER_TRACKING.window}</p>
        </div>
      </div>

      <ol className="relative flex flex-col gap-5">
        {MOCK_ORDER_TRACKING.steps.map((step, index, all) => {
          const isLast = index === all.length - 1;
          return (
            <li key={step.label} className="relative flex gap-4">
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={`absolute left-[11px] top-6 h-[calc(100%-0.25rem)] w-0.5 ${
                    step.status === "done" ? "bg-midnight-party" : "bg-midnight-party/15"
                  }`}
                />
              ) : null}
              <span
                className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  step.status === "done" ? "bg-midnight-party text-white" : "bg-offwhite"
                }`}
                aria-hidden="true"
              >
                {step.status === "done" ? "✓" : null}
              </span>
              <div>
                <p
                  className={`font-outfit text-sm ${
                    step.status === "done" ? "font-semibold text-midnight-party" : "text-midnight-party/55"
                  }`}
                >
                  {step.label}
                </p>
                <p className="font-outfit text-xs text-midnight-party/60">{step.at}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-6 font-outfit text-xs text-midnight-party/55">{MOCK_ORDER_TRACKING.lastUpdated}</p>
    </DashboardCard>
  );
}
