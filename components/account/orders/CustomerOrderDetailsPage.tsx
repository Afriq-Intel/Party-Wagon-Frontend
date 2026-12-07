"use client";

import Image from "next/image";
import Link from "next/link";
import {
 useEffect,
 useId,
 useMemo,
 useState,
 type FormEvent,
} from "react";
import { ArrowLeft, Truck, X } from "lucide-react";
import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";
import { DashboardCard } from "@/components/account/dashboard/DashboardCard";
import { OrderStatusBadge } from "@/components/operations/orders/OrderStatusBadge";
import { formatCheckoutAddressLines } from "@/lib/checkout/checkout-session";
import {
  formatOperationsOrderDate,
  formatOperationsOrderDateTime,
  formatOperationsOrderMoney,
} from "@/lib/data/operations-orders";
import { useCustomerOrders } from "@/hooks/useCustomerOrders";
import { cancelOrderFromCustomer } from "@/lib/orders/order-mock-store";
import { canCancelOrderFromCustomer } from "@/lib/orders/order-transitions";
import type { OperationsOrder } from "@/types/operations-orders";
import {
  FULFILMENT_LABEL,
  PAYMENT_LABEL,
} from "./CustomerOrdersPage";
import {
  MOCK_CUSTOMER_ORDERS,
  MOCK_ORDER_TRACKING,
  type MockCustomerOrder,
} from "./mock-orders-data";

const ORDERS_PATH = "/account/orders";

type StatusHistoryEntry = {
  label: string;
  at: string;
  done: boolean;
};

type CancellationFeedback = {
  tone: "success" | "error";
  message: string;
};

/**
 * Status history comes only from data that exists: tracking steps for the
 * order that has live tracking, otherwise placed and delivered dates.
 * No status rules are invented here.
 */
function buildStatusHistory(order: MockCustomerOrder): StatusHistoryEntry[] {
  if (MOCK_ORDER_TRACKING.orderReference === order.reference) {
    return MOCK_ORDER_TRACKING.steps.map((step) => ({
      label: step.label,
      at: step.at,
      done: step.status === "done",
    }));
  }

  const history: StatusHistoryEntry[] = [
    { label: "Order placed", at: order.placedOn, done: true },
  ];
  if (order.deliveredOn) {
    history.push({ label: "Delivered", at: order.deliveredOn, done: true });
  }
  return history;
}

export function CustomerOrderDetailsPage({ orderId }: { orderId: string }) {
  // Live lookup first — orders the customer actually placed live in the
  // shared store and are filtered to this customer by useCustomerOrders.
  const { orders: liveOrders, ready: liveReady } = useCustomerOrders();
  const liveOrder = useMemo<OperationsOrder | undefined>(() => {
    if (!liveReady) return undefined;
    const key = orderId.trim().toLowerCase();
    return liveOrders.find(
      (entry) =>
        entry.id.toLowerCase() === key ||
        entry.reference.toLowerCase() === key,
    );
  }, [liveOrders, liveReady, orderId]);

  if (liveReady && liveOrder) {
    return (
      <CustomerDashboardShell activeHref={ORDERS_PATH}>
        <LiveOrderDetail order={liveOrder} />
      </CustomerDashboardShell>
    );
  }

  // Fall back to the demo dataset so visitors without live orders still
  // see the original presentation.
  const order = MOCK_CUSTOMER_ORDERS.find((o) => o.id === orderId);

  if (!order) {
    return (
      <CustomerDashboardShell activeHref={ORDERS_PATH}>
        <OrderNotFound />
      </CustomerDashboardShell>
    );
  }

  const isOnTheWay = order.fulfilmentStatus === "on_its_way";
  const tracking = MOCK_ORDER_TRACKING.orderReference === order.reference ? MOCK_ORDER_TRACKING : null;
  const history = buildStatusHistory(order);
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CustomerDashboardShell activeHref={ORDERS_PATH}>
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href={ORDERS_PATH}
            className="inline-flex items-center gap-2 font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to my orders
          </Link>
          <p className="mt-4 font-outfit text-xs text-midnight-party/60">My account / My orders / {order.reference}</p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-oswald text-3xl font-bold uppercase tracking-wide text-midnight-party sm:text-4xl">
                Order {order.reference}
              </h1>
              <span
                className={`rounded-full px-3 py-1 font-outfit text-xs font-semibold ${
                  isOnTheWay ? "bg-lilac-luster/10 text-lilac-luster" : "bg-blue-lagoon/20 text-midnight-party"
                }`}
              >
                {FULFILMENT_LABEL[order.fulfilmentStatus]}
              </span>
            </div>
            <p className="mt-2 font-outfit text-sm text-midnight-party/65">
              Placed {order.placedOn} · {order.partyFavourites} party favourites
            </p>
          </div>
          {tracking ? (
            <Link
              href="/account/orders/track"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              Tracking now →
            </Link>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <DashboardCard title="Order items" action={undefined}>
              <p className="-mt-2 mb-4 font-outfit text-sm text-midnight-party/65">
                {order.items.length} {order.items.length === 1 ? "item" : "items"} · {totalQuantity} in total
              </p>
              <ul className="divide-y divide-midnight-party/10">
                {order.items.map((item) => (
                  <li key={item.name} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-offwhite/50 sm:h-20 sm:w-24">
                      <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-outfit text-sm font-semibold text-midnight-party">{item.name}</p>
                      <p className="font-outfit text-xs text-midnight-party/60">Quantity {item.quantity}</p>
                    </div>
                    <p className="shrink-0 font-outfit text-sm font-semibold text-midnight-party">× {item.quantity}</p>
                  </li>
                ))}
              </ul>
            </DashboardCard>

            <DashboardCard title="Delivery">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/60">
                    Deliver to
                  </p>
                  <p className="mt-1 font-outfit text-sm font-semibold text-midnight-party">{order.deliveryLine}</p>
                </div>
                <div>
                  <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/60">
                    {tracking ? "Estimated arrival" : "Delivered"}
                  </p>
                  <p className="mt-1 font-outfit text-sm font-semibold text-midnight-party">
                    {tracking ? `${tracking.estimatedArrival} · ${tracking.window}` : order.deliveredOn ?? "Not yet delivered"}
                  </p>
                </div>
              </div>
            </DashboardCard>

            <DashboardCard title="Order status history">
              <ol className="relative flex flex-col gap-5">
                {history.map((entry, index, all) => {
                  const isLast = index === all.length - 1;
                  return (
                    <li key={`${entry.label}-${index}`} className="relative flex gap-4">
                      {!isLast ? (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[11px] top-6 h-[calc(100%-0.25rem)] w-0.5 ${
                            entry.done ? "bg-midnight-party" : "bg-midnight-party/15"
                          }`}
                        />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          entry.done ? "bg-midnight-party text-white" : "bg-offwhite"
                        }`}
                      >
                        {entry.done ? "✓" : null}
                      </span>
                      <div>
                        <p
                          className={`font-outfit text-sm ${
                            entry.done ? "font-semibold text-midnight-party" : "text-midnight-party/55"
                          }`}
                        >
                          {entry.label}
                        </p>
                        <p className="font-outfit text-xs text-midnight-party/60">{entry.at}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </DashboardCard>
          </div>

          <aside className="flex min-w-0 flex-col gap-6">
            <DashboardCard title="Payment summary">
              <div className="flex items-center justify-between gap-4 font-outfit text-sm text-midnight-party/70">
                <span>Payment</span>
                <span className="font-semibold text-midnight-party">{PAYMENT_LABEL[order.paymentStatus]}</span>
              </div>
              <div className="my-4 border-t border-midnight-party/10" />
              <div className="flex items-center justify-between gap-4">
                <span className="font-outfit text-sm text-midnight-party/70">Order total</span>
                <span className="font-oswald text-2xl font-semibold text-midnight-party">
                  GH₵ {order.totalGhs.toFixed(2)}
                </span>
              </div>
            </DashboardCard>

            <DashboardCard title="Need a hand?">
              <p className="font-outfit text-sm text-midnight-party/70">
                Questions about this order? Chat with the Party Wagon team.
              </p>
              <Link
                href="/planner"
                className="mt-4 inline-flex font-outfit text-sm font-semibold text-midnight-party underline-offset-4 hover:text-radiant-rose hover:underline"
              >
                Chat with us →
              </Link>
            </DashboardCard>
          </aside>
        </div>
      </div>
    </CustomerDashboardShell>
  );
}

function OrderNotFound() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-midnight-party/20 bg-white px-6 py-12 text-center">
      <h1 className="font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party sm:text-3xl">
        We couldn&apos;t find that order
      </h1>
      <p className="max-w-md font-outfit text-sm text-midnight-party/70">
        Check the link or pick the order from your list. It may have been removed or the reference may be wrong.
      </p>
      <Link
        href={ORDERS_PATH}
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to my orders
      </Link>
    </section>
  );
}

/**
 * Detail view for an order that lives in the shared store. Renders the
 * OperationsOrder fields directly — no mock status is invented; the
 * status history is the existing audit trail recorded by the store.
 */
function LiveOrderDetail({ order }: { order: OperationsOrder }) {
  const addressLines = formatCheckoutAddressLines(order.address);
  const reversedActivity = [...order.activity].reverse();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [feedback, setFeedback] = useState<CancellationFeedback | null>(null);
  // The shared transition rule decides eligibility, so this view can never
  // offer a cancellation the store would reject.
  const canCancel = canCancelOrderFromCustomer(order.status);

  function handleConfirmCancellation(reason: string): string | null {
    const result = cancelOrderFromCustomer(order.id, reason);

    if (!result) {
      const message =
        "We couldn't cancel this order. It may have moved on since you opened this page — refresh and try again.";
      setFeedback({ tone: "error", message });
      return message;
    }

    setFeedback({
      tone: "success",
      message: `Order ${result.order.reference} is cancelled. The party team has been notified.`,
    });
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={ORDERS_PATH}
          className="inline-flex items-center gap-2 font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to my orders
        </Link>
        <p className="mt-4 font-outfit text-xs text-midnight-party/60">
          My account / My orders / {order.reference}
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-oswald text-3xl font-bold uppercase tracking-wide text-midnight-party sm:text-4xl">
              Order {order.reference}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-2 font-outfit text-sm text-midnight-party/65">
            Placed {formatOperationsOrderDate(order.createdAt)} ·{" "}
            {order.itemCount} items
          </p>
        </div>
        {canCancel ? (
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setCancelOpen(true);
            }}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-radiant-rose/30 bg-white px-5 py-3 font-outfit text-sm font-semibold text-radiant-rose transition hover:border-radiant-rose/60 hover:bg-radiant-rose/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            Cancel order
          </button>
        ) : null}
      </div>

      {feedback ? (
        <p
          role={feedback.tone === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 font-outfit text-sm ${
            feedback.tone === "success"
              ? "border-blue-lagoon/30 bg-blue-lagoon/10 text-midnight-party"
              : "border-radiant-rose/30 bg-radiant-rose/5 text-radiant-rose"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <DashboardCard title="Order items">
            <ul className="divide-y divide-midnight-party/10">
              {order.lines.map((line) => (
                <li
                  key={`${line.productId}-${line.variantId}`}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-offwhite/50 sm:h-20 sm:w-24">
                    <Image
                      src={line.image}
                      alt={line.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-outfit text-sm font-semibold text-midnight-party">
                      {line.name}
                    </p>
                    <p className="font-outfit text-xs text-midnight-party/60">
                      {line.variantName}
                    </p>
                    <p className="font-outfit text-xs text-midnight-party/60">
                      Quantity {line.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-outfit text-sm font-semibold text-midnight-party">
                    {formatOperationsOrderMoney(line.lineTotalGhs)}
                  </p>
                </li>
              ))}
            </ul>
          </DashboardCard>

          <DashboardCard title="Delivery">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/60">
                  Deliver to
                </p>
                <div className="mt-1 space-y-0.5">
                  {addressLines.map((line) => (
                    <p
                      key={line}
                      className="font-outfit text-sm font-semibold text-midnight-party"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/60">
                  Delivery fee
                </p>
                <p className="mt-1 font-outfit text-sm font-semibold text-midnight-party">
                  {order.deliveryFeeLabel}
                </p>
              </div>
              {order.notes ? (
                <div className="sm:col-span-2">
                  <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/60">
                    Delivery notes
                  </p>
                  <p className="mt-1 font-outfit text-sm text-midnight-party/80">
                    {order.notes}
                  </p>
                </div>
              ) : null}
            </div>
          </DashboardCard>

          <DashboardCard title="Order activity">
            {reversedActivity.length === 0 ? (
              <p className="font-outfit text-sm text-midnight-party/60">
                No activity recorded yet.
              </p>
            ) : (
              <ol className="relative flex flex-col gap-5">
                {reversedActivity.map((entry, index, all) => {
                  const isLast = index === all.length - 1;
                  return (
                    <li
                      key={entry.id}
                      className="relative flex gap-4"
                    >
                      {!isLast ? (
                        <span
                          aria-hidden="true"
                          className="absolute left-[11px] top-6 h-[calc(100%-0.25rem)] w-0.5 bg-midnight-party/15"
                        />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-midnight-party text-white"
                      >
                        ✓
                      </span>
                      <div>
                        <p className="font-outfit text-sm font-semibold text-midnight-party">
                          {entry.label}
                        </p>
                        {entry.detail ? (
                          <p className="font-outfit text-xs text-midnight-party/70">
                            {entry.detail}
                          </p>
                        ) : null}
                        <p className="font-outfit text-xs text-midnight-party/55">
                          {formatOperationsOrderDateTime(entry.at)}
                          {entry.actor ? ` · ${entry.actor}` : ""}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </DashboardCard>
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <DashboardCard title="Payment summary">
            <div className="flex items-center justify-between gap-4 font-outfit text-sm text-midnight-party/70">
              <span>Payment</span>
              <span className="font-semibold text-midnight-party">
                {livePaymentLabel(order.payment.status)}
              </span>
            </div>
            <div className="my-4 border-t border-midnight-party/10" />
            <div className="flex items-center justify-between gap-4 font-outfit text-sm text-midnight-party/70">
              <span>Subtotal</span>
              <span className="font-semibold text-midnight-party">
                {formatOperationsOrderMoney(order.subtotalGhs)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-4 font-outfit text-sm text-midnight-party/70">
              <span>Delivery fee</span>
              <span className="font-semibold text-midnight-party">
                {order.deliveryFeeLabel}
              </span>
            </div>
            <div className="my-3 border-t border-midnight-party/10" />
            <div className="flex items-center justify-between gap-4">
              <span className="font-outfit text-sm text-midnight-party/70">
                Order total
              </span>
              <span className="font-oswald text-2xl font-semibold text-midnight-party">
                {formatOperationsOrderMoney(order.totalGhs)}
              </span>
            </div>
          </DashboardCard>

          <DashboardCard title="Need a hand?">
            <p className="font-outfit text-sm text-midnight-party/70">
              Questions about this order? Chat with the Party Wagon team.
            </p>
            <Link
              href="/planner"
              className="mt-4 inline-flex font-outfit text-sm font-semibold text-midnight-party underline-offset-4 hover:text-radiant-rose hover:underline"
            >
              Chat with us →
            </Link>
          </DashboardCard>
        </aside>
      </div>

      {canCancel && cancelOpen ? (
        <CancelOrderModal
          order={order}
          onClose={() => setCancelOpen(false)}
          onConfirm={handleConfirmCancellation}
        />
      ) : null}
    </div>
  );
}

/**
 * Confirmation dialog for a customer-initiated cancellation. The store's
 * transition rule decides eligibility, and the shell mirrors the Ops
 * action modals so the interaction stays consistent across the app.
 */
function CancelOrderModal({
  order,
  onClose,
  onConfirm,
}: {
  order: OperationsOrder;
  onClose: () => void;
  /** Returns an error message, or null once the cancellation is recorded. */
  onConfirm: (reason: string) => string | null;
}) {
  const titleId = useId();
  const reasonId = useId();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onEscape);
    };
  }, [onClose]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = reason.trim();

    if (!trimmed) {
      setError("Tell us why you're cancelling before continuing.");
      return;
    }

    const failure = onConfirm(trimmed);
    if (failure) {
      setError(failure);
      return;
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-midnight-party/45"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[81] flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-black/5 bg-white shadow-[0_24px_60px_rgba(51,16,56,0.22)] sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-black/5 px-4 py-3.5 sm:px-5">
          <h2
            id={titleId}
            className="font-oswald text-[1.15rem] font-bold uppercase tracking-wide text-midnight-party"
          >
            Cancel order
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-midnight-party/10 text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <X size={16} aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5"
        >
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-black/5 bg-[#fbf8fa] px-3.5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-outfit text-[13px] font-semibold text-midnight-party">
                  {order.reference}
                </p>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="mt-1 font-outfit text-[12.5px] text-midnight-party/55">
                {order.itemCount} items · {formatOperationsOrderMoney(order.totalGhs)}
              </p>
            </div>
            <p className="font-outfit text-[13px] leading-relaxed text-midnight-party/70">
              Cancelling releases this order and can&apos;t be undone. Let us
              know why so the team can follow up properly.
            </p>
            <div>
              <label
                htmlFor={reasonId}
                className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
              >
                Reason for cancelling
              </label>
              <textarea
                id={reasonId}
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  if (error) setError(null);
                }}
                rows={3}
                required
                autoFocus
                placeholder="What changed?"
                className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] px-3 py-2.5 font-outfit text-[13px] text-midnight-party outline-none transition placeholder:text-midnight-party/35 focus:border-lilac-luster/40 focus:bg-white"
              />
              {error ? (
                <p className="mt-1.5 font-outfit text-[12px] text-radiant-rose">
                  {error}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-black/5 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-midnight-party/15 px-4 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster"
              >
                Keep order
              </button>
              <button
                type="submit"
                className="rounded-full border border-radiant-rose/30 bg-radiant-rose px-4 py-2.5 font-outfit text-[13px] font-semibold text-white transition hover:bg-radiant-rose/90"
              >
                Cancel order
              </button>
            </div>
          </div>
        </form>
      </div>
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
