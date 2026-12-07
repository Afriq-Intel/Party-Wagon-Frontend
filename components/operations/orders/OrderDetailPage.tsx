"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Flag,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  formatOperationsOrderDateTime,
  formatOperationsOrderMoney,
  operationsOrderStatusLabel,
} from "@/lib/data/operations-orders";
import { formatCheckoutAddressLines } from "@/lib/checkout/checkout-session";
import { canApplyReviewDecision } from "@/lib/orders/order-transitions";
import { summarizeOrderStock } from "@/lib/operations/order-line-stock";
import { useOperationsOrders } from "@/lib/operations/orders-context";
import type { OperationsOrder } from "@/types/operations-orders";
import type { OrderLineStockLookup } from "@/types/operations-inventory";
import {
  ApproveOrderModal,
  FlagOrderAttentionModal,
  RejectOrderModal,
} from "./OrderActionModals";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { OrderStockStatusBadge } from "./OrderStockStatusBadge";

const cardClass =
  "rounded-2xl border border-black/5 bg-white shadow-[0_10px_28px_rgba(51,16,56,0.05)]";

const labelClass =
  "mb-1 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45";

type ReviewDialog = "approve" | "reject" | "flag";

function DetailField({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <div className="font-outfit text-[13.5px] leading-relaxed text-midnight-party">
        {value || "-"}
      </div>
    </div>
  );
}

function paymentChannelLabel(
  channel: OperationsOrder["payment"]["channel"],
): string {
  switch (channel) {
    case "mobile_money":
      return "Mobile Money";
    case "card":
      return "Card";
    default:
      return "Paystack";
  }
}

function ReviewActions({
  order,
  onApprove,
  onReject,
  onFlag,
  onReturnToQueue,
}: {
  order: OperationsOrder;
  onApprove: () => void;
  onReject: () => void;
  onFlag: () => void;
  onReturnToQueue: () => void;
}) {
  const canApprove = canApplyReviewDecision(order.status, { type: "approve" });
  const canReject = canApplyReviewDecision(order.status, {
    type: "reject",
    reason: "x",
  });
  const canFlag = canApplyReviewDecision(order.status, {
    type: "flag_attention",
  });
  const canReturn = canApplyReviewDecision(order.status, {
    type: "return_to_queue",
  });

  if (!canApprove && !canReject && !canFlag && !canReturn) {
    return (
      <div className="rounded-xl border border-dashed border-midnight-party/15 bg-[#fbf8fa] px-4 py-3 font-outfit text-[13px] text-midnight-party/65">
        This order is already{" "}
        <span className="font-semibold text-midnight-party">
          {operationsOrderStatusLabel(order.status).toLowerCase()}
        </span>
        . Further review actions are closed in this mock.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {canApprove ? (
        <button
          type="button"
          onClick={onApprove}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-midnight-party px-4 py-2.5 font-outfit text-[13px] font-semibold text-white transition hover:bg-lilac-luster"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          Approve order
        </button>
      ) : null}
      {canFlag ? (
        <button
          type="button"
          onClick={onFlag}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-lilac-luster/40 bg-lilac-luster/10 px-4 py-2.5 font-outfit text-[13px] font-semibold text-lilac-luster transition hover:bg-lilac-luster hover:text-white"
        >
          <Flag size={16} aria-hidden="true" />
          Flag for attention
        </button>
      ) : null}
      {canReturn ? (
        <button
          type="button"
          onClick={onReturnToQueue}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-midnight-party/15 bg-white px-4 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster"
        >
          <RotateCcw size={16} aria-hidden="true" />
          Return to queue
        </button>
      ) : null}
      {canReject ? (
        <button
          type="button"
          onClick={onReject}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-radiant-rose/30 bg-radiant-rose/8 px-4 py-2.5 font-outfit text-[13px] font-semibold text-radiant-rose transition hover:bg-radiant-rose hover:text-white"
        >
          <XCircle size={16} aria-hidden="true" />
          Reject order
        </button>
      ) : null}
    </div>
  );
}

export function OrderDetailPage({ orderId }: { orderId: string }) {
  const { orders, applyReviewDecision, ready } = useOperationsOrders();
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [dialog, setDialog] = useState<ReviewDialog | null>(null);

  useEffect(() => {
    if (!ready) return;
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(timer);
  }, [orderId, ready]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const order = useMemo(() => {
    const key = orderId.trim().toLowerCase();
    return orders.find(
      (entry) =>
        entry.id.toLowerCase() === key ||
        entry.reference.toLowerCase() === key,
    );
  }, [orders, orderId]);

  const stockSummary = useMemo(
    () => summarizeOrderStock(order?.lines ?? []),
    [order?.lines],
  );
  const stockByLineKey = useMemo(() => {
    const map = new Map<string, OrderLineStockLookup>();
    for (const entry of stockSummary.lines) {
      map.set(`${entry.productId}::${entry.variantId}`, entry);
    }
    return map;
  }, [stockSummary.lines]);

  const backHref =
    order &&
    (order.status === "approved" ||
      order.status === "rejected" ||
      order.status === "cancelled")
      ? "/operations/orders/history"
      : "/operations/orders/review";

  if (loading || !ready) {
    return (
      <main className="mx-auto flex w-full min-w-0 max-w-[1100px] flex-1 flex-col items-center justify-center gap-3 px-4 py-16">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-midnight-party/15 border-t-midnight-party"
          aria-hidden="true"
        />
        <p className="font-outfit text-sm text-midnight-party/60">
          Loading order…
        </p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto flex w-full min-w-0 max-w-[1100px] flex-1 flex-col gap-4 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/operations/orders/review"
          className="inline-flex items-center gap-2 self-start font-outfit text-[13px] font-semibold text-lilac-luster transition hover:text-midnight-party"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to order review
        </Link>
        <div className={`${cardClass} px-5 py-12 text-center`}>
          <p className="font-oswald text-xl font-bold uppercase text-midnight-party">
            Order not found
          </p>
          <p className="mt-2 font-outfit text-[13px] text-midnight-party/55">
            This order is not in the current mock dataset.
          </p>
        </div>
      </main>
    );
  }

  const current = order;
  const addressLines = formatCheckoutAddressLines(current.address);

  function closeDialog() {
    setDialog(null);
  }

  function decisionFailedMessage(action: string) {
    return `Couldn't ${action} order ${current.reference}. This status change isn't allowed from the current state, or the order is no longer available.`;
  }

  function handleApprove(notes?: string) {
    const result = applyReviewDecision(current.id, {
      type: "approve",
      notes,
    });
    setDialog(null);
    if (result) {
      setNotice({
        tone: "success",
        message: `Order ${result.order.reference} approved for fulfilment.`,
      });
      return;
    }
    setNotice({
      tone: "error",
      message: decisionFailedMessage("approve"),
    });
  }

  function handleReject(reason: string) {
    const result = applyReviewDecision(current.id, {
      type: "reject",
      reason,
    });
    setDialog(null);
    if (result) {
      setNotice({
        tone: "success",
        message: `Order ${result.order.reference} was rejected.`,
      });
      return;
    }
    setNotice({
      tone: "error",
      message: decisionFailedMessage("reject"),
    });
  }

  function handleFlag(notes?: string) {
    const result = applyReviewDecision(current.id, {
      type: "flag_attention",
      notes,
    });
    setDialog(null);
    if (result) {
      setNotice({
        tone: "success",
        message: `Order ${result.order.reference} flagged for attention.`,
      });
      return;
    }
    setNotice({
      tone: "error",
      message: decisionFailedMessage("flag"),
    });
  }

  function handleReturnToQueue() {
    const result = applyReviewDecision(current.id, {
      type: "return_to_queue",
    });
    if (result) {
      setNotice({
        tone: "success",
        message: `Order ${result.order.reference} returned to the review queue.`,
      });
      return;
    }
    setNotice({
      tone: "error",
      message: decisionFailedMessage("return"),
    });
  }

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-[1100px] flex-1 flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
      <div className="flex flex-col gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 self-start font-outfit text-[13px] font-semibold text-lilac-luster transition hover:text-midnight-party"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {backHref.includes("history")
            ? "Back to order history"
            : "Back to order review"}
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-[0.16em] text-midnight-party/45">
              Order review
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="font-oswald text-[1.7rem] font-bold uppercase leading-[1.05] tracking-wide text-midnight-party sm:text-[2rem]">
                Order #{current.reference}
              </h1>
              <OrderStatusBadge status={current.status} />
            </div>
            <p className="mt-1.5 font-outfit text-[13px] text-midnight-party/55">
              Submitted {formatOperationsOrderDateTime(current.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {notice ? (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 font-outfit text-[13px] text-midnight-party ${
            notice.tone === "error"
              ? "border border-radiant-rose/30 bg-radiant-rose/10"
              : "border border-blue-lagoon/30 bg-blue-lagoon/10"
          }`}
        >
          {notice.message}
        </div>
      ) : null}

      {stockSummary.hasShortages || stockSummary.hasUnknown ? (
        <div
          role="status"
          className={`flex gap-3 rounded-xl px-4 py-3.5 ${
            stockSummary.hasShortages
              ? "border border-radiant-rose/30 bg-radiant-rose/10"
              : "border border-lemon-twist/40 bg-lemon-twist/15"
          }`}
        >
          <CircleAlert
            size={18}
            className={`mt-0.5 shrink-0 ${
              stockSummary.hasShortages
                ? "text-radiant-rose"
                : "text-midnight-party"
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0 font-outfit text-[13px] text-midnight-party">
            <p className="font-semibold">
              {stockSummary.hasShortages
                ? "Stock shortage — Attention Required"
                : "Some items have unknown stock"}
            </p>
            <p className="mt-1 leading-relaxed text-midnight-party/75">
              {stockSummary.insufficientCount > 0
                ? `${stockSummary.insufficientCount} line${
                    stockSummary.insufficientCount === 1 ? "" : "s"
                  } request more units than available stock.`
                : null}
              {stockSummary.insufficientCount > 0 && stockSummary.unknownCount > 0
                ? " "
                : null}
              {stockSummary.unknownCount > 0
                ? `${stockSummary.unknownCount} line${
                    stockSummary.unknownCount === 1 ? "" : "s"
                  } could not be matched to inventory.`
                : null}{" "}
              Compare requested, available, and shortage below. Informational
              only — approve, reject, and flag actions stay unchanged.
            </p>
            {stockSummary.hasShortages ? (
              <ul className="mt-2 space-y-1 text-midnight-party/80">
                {stockSummary.lines
                  .filter((entry) => entry.status === "insufficient")
                  .map((entry) => {
                    const line = current.lines.find(
                      (item) =>
                        item.productId === entry.productId &&
                        item.variantId === entry.variantId,
                    );
                    return (
                      <li
                        key={`${entry.productId}::${entry.variantId}`}
                        className="font-outfit text-[12.5px]"
                      >
                        <span className="font-semibold">
                          {line?.name ?? entry.sku ?? "Item"}
                        </span>
                        {": requested "}
                        {entry.orderedQuantity}
                        {", available "}
                        {entry.availableQuantity ?? "—"}
                        {", shortage "}
                        {entry.shortfall}
                      </li>
                    );
                  })}
              </ul>
            ) : null}
          </div>
        </div>
      ) : (
        <div
          role="status"
          className="rounded-xl border border-blue-lagoon/25 bg-blue-lagoon/10 px-4 py-3 font-outfit text-[13px] text-midnight-party"
        >
          Mock stock covers all {stockSummary.lineCount} line
          {stockSummary.lineCount === 1 ? "" : "s"} on this order.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <section className={`${cardClass} overflow-hidden`}>
            <div className="border-b border-black/5 px-4 py-3.5 sm:px-5">
              <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
                Order items
              </h2>
              <p className="mt-1 font-outfit text-[12px] text-midnight-party/55">
                Ordered vs available mock stock for Ops review.
              </p>
            </div>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-black/5 bg-[#fbf8fa]">
                    {[
                      "Product",
                      "Requested",
                      "Available",
                      "Shortage",
                      "Stock",
                      "Unit price",
                      "Total",
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-4 py-2.5 font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45 sm:px-5"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {current.lines.map((line) => {
                    const stock = stockByLineKey.get(
                      `${line.productId}::${line.variantId}`,
                    );
                    const hasShortage = stock?.status === "insufficient";
                    return (
                      <tr
                        key={`${line.productId}-${line.variantId}`}
                        className={`border-b border-black/5 last:border-b-0 ${
                          hasShortage ? "bg-radiant-rose/[0.04]" : ""
                        }`}
                      >
                        <td className="px-4 py-3 sm:px-5">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-[#f3eef2]">
                              <Image
                                src={line.image}
                                alt=""
                                fill
                                sizes="40px"
                                className="object-cover object-[center_30%]"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-outfit text-[13px] font-semibold text-midnight-party">
                                {line.name}
                              </p>
                              <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/50">
                                {line.variantName}
                                {stock?.sku ? ` · ${stock.sku}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-outfit text-[13px] tabular-nums text-midnight-party/75 sm:px-5">
                          {line.quantity}
                        </td>
                        <td
                          className={`px-4 py-3 font-outfit text-[13px] tabular-nums sm:px-5 ${
                            hasShortage
                              ? "font-semibold text-radiant-rose"
                              : "text-midnight-party/75"
                          }`}
                        >
                          {stock?.availableQuantity == null
                            ? "—"
                            : stock.availableQuantity}
                        </td>
                        <td
                          className={`px-4 py-3 font-outfit text-[13px] tabular-nums sm:px-5 ${
                            hasShortage || stock?.status === "unknown"
                              ? "font-semibold text-radiant-rose"
                              : "text-midnight-party/55"
                          }`}
                        >
                          {stock == null
                            ? "—"
                            : stock.shortfall > 0
                              ? stock.shortfall
                              : "0"}
                        </td>
                        <td className="px-4 py-3 sm:px-5">
                          {stock ? (
                            <OrderStockStatusBadge status={stock.status} />
                          ) : (
                            <OrderStockStatusBadge status="unknown" />
                          )}
                        </td>
                        <td className="px-4 py-3 font-outfit text-[13px] tabular-nums text-midnight-party/75 sm:px-5">
                          {formatOperationsOrderMoney(line.unitPriceGhs)}
                        </td>
                        <td className="px-4 py-3 font-outfit text-[13px] font-semibold tabular-nums text-midnight-party sm:px-5">
                          {formatOperationsOrderMoney(line.lineTotalGhs)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-black/5 lg:hidden">
              {current.lines.map((line) => {
                const stock = stockByLineKey.get(
                  `${line.productId}::${line.variantId}`,
                );
                const hasShortage = stock?.status === "insufficient";
                return (
                  <li
                    key={`${line.productId}-${line.variantId}`}
                    className={`flex gap-3 px-4 py-3 ${
                      hasShortage ? "bg-radiant-rose/[0.04]" : ""
                    }`}
                  >
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f3eef2]">
                      <Image
                        src={line.image}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover object-[center_30%]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-outfit text-[13px] font-semibold text-midnight-party">
                        {line.name}
                      </p>
                      <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/50">
                        {line.variantName}
                        {stock?.sku ? ` · ${stock.sku}` : ""}
                      </p>
                      <p
                        className={`mt-1 font-outfit text-[12.5px] ${
                          hasShortage
                            ? "font-semibold text-radiant-rose"
                            : "text-midnight-party/70"
                        }`}
                      >
                        Requested {line.quantity}
                        {" · "}
                        Available{" "}
                        {stock?.availableQuantity == null
                          ? "—"
                          : stock.availableQuantity}
                        {" · "}
                        Shortage{" "}
                        {stock == null
                          ? "—"
                          : stock.shortfall > 0
                            ? stock.shortfall
                            : "0"}
                      </p>
                      <div className="mt-2">
                        <OrderStockStatusBadge
                          status={stock?.status ?? "unknown"}
                        />
                      </div>
                      <p className="mt-1 font-outfit text-[12.5px] font-semibold tabular-nums text-midnight-party">
                        {formatOperationsOrderMoney(line.lineTotalGhs)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={`${cardClass} p-4 sm:p-5`}>
            <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
              Customer details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <DetailField label="Name" value={current.customer.name} />
              <DetailField label="Phone" value={current.customer.phone} />
              <DetailField
                label="Email"
                value={current.customer.email ?? "Not provided"}
              />
              <DetailField
                label="Address label"
                value={current.address.label}
              />
            </div>
          </section>

          <section className={`${cardClass} p-4 sm:p-5`}>
            <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
              Delivery address
            </h2>
            <div className="mt-4 space-y-3">
              <DetailField
                label="Deliver to"
                value={
                  <div className="space-y-0.5">
                    {addressLines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                }
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailField
                  label="City / area"
                  value={`${current.address.city}${
                    current.address.area ? ` · ${current.address.area}` : ""
                  }`}
                />
                <DetailField
                  label="Location pin"
                  value={
                    current.location.title
                      ? `${current.location.title}${
                          current.location.subtitle
                            ? ` · ${current.location.subtitle}`
                            : ""
                        }`
                      : "-"
                  }
                />
              </div>
              {current.notes ? (
                <DetailField label="Delivery notes" value={current.notes} />
              ) : null}
            </div>
          </section>

          {(current.reviewNotes || current.rejectionReason) && (
            <section className={`${cardClass} p-4 sm:p-5`}>
              <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
                Ops notes
              </h2>
              <div className="mt-4 space-y-3">
                {current.reviewNotes ? (
                  <DetailField
                    label="Review notes"
                    value={current.reviewNotes}
                  />
                ) : null}
                {current.rejectionReason ? (
                  <DetailField
                    label="Rejection reason"
                    value={current.rejectionReason}
                  />
                ) : null}
              </div>
            </section>
          )}

          <section className={`${cardClass} p-4 sm:p-5`}>
            <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
              Order activity
            </h2>
            <ol className="mt-4 space-y-3">
              {[...current.activity].reverse().map((entry) => (
                <li
                  key={entry.id}
                  className="relative border-l border-midnight-party/10 pl-4"
                >
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-lilac-luster" />
                  <p className="font-outfit text-[13px] font-semibold text-midnight-party">
                    {entry.label}
                  </p>
                  {entry.detail ? (
                    <p className="mt-0.5 font-outfit text-[12.5px] text-midnight-party/60">
                      {entry.detail}
                    </p>
                  ) : null}
                  <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/45">
                    {formatOperationsOrderDateTime(entry.at)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className={`${cardClass} p-4 sm:p-5`}>
            <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
              Payment summary
            </h2>
            <dl className="mt-4 space-y-2.5 font-outfit text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-midnight-party/60">Subtotal</dt>
                <dd className="font-semibold tabular-nums text-midnight-party">
                  {formatOperationsOrderMoney(current.subtotalGhs)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-midnight-party/60">Delivery fee</dt>
                <dd className="font-semibold tabular-nums text-midnight-party">
                  {current.deliveryFeeLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-black/5 pt-3">
                <dt className="font-semibold text-midnight-party">Order total</dt>
                <dd className="font-oswald text-xl font-bold tabular-nums text-midnight-party">
                  {formatOperationsOrderMoney(current.totalGhs)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-xl border border-blue-lagoon/25 bg-blue-lagoon/10 px-3.5 py-3">
              <p className="font-outfit text-[12.5px] font-semibold text-midnight-party">
                {current.payment.status === "paid" ? "Paid" : current.payment.status}{" "}
                · {paymentChannelLabel(current.payment.channel)}
              </p>
              <p className="mt-1 font-outfit text-[11.5px] text-midnight-party/60">
                Ref {current.payment.reference}
              </p>
              {current.payment.paidAt ? (
                <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/55">
                  {formatOperationsOrderDateTime(current.payment.paidAt)}
                </p>
              ) : null}
            </div>
          </section>

          <section className={`${cardClass} p-4 sm:p-5`}>
            <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
              Review &amp; decision
            </h2>
            <p className="mt-2 font-outfit text-[12.5px] leading-relaxed text-midnight-party/60">
              Mock Ops actions only. Controlled transitions keep approved and
              rejected orders in history.
            </p>
            <div className="mt-4">
              <ReviewActions
                order={current}
                onApprove={() => setDialog("approve")}
                onReject={() => setDialog("reject")}
                onFlag={() => setDialog("flag")}
                onReturnToQueue={handleReturnToQueue}
              />
            </div>
          </section>
        </aside>
      </div>

      {dialog === "approve" ? (
        <ApproveOrderModal
          order={current}
          onClose={closeDialog}
          onConfirm={handleApprove}
        />
      ) : null}
      {dialog === "reject" ? (
        <RejectOrderModal
          order={current}
          onClose={closeDialog}
          onConfirm={handleReject}
        />
      ) : null}
      {dialog === "flag" ? (
        <FlagOrderAttentionModal
          order={current}
          onClose={closeDialog}
          onConfirm={handleFlag}
        />
      ) : null}
    </main>
  );
}
