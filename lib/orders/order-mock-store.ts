/**
 * Shared mock retail order store for checkout → Ops review.
 *
 * Persists in localStorage so customer mock checkout and Operations pages
 * share the same queue across reloads. Replace with a real order API later;
 * do not treat this module as a backend contract.
 */
import {
  cloneOperationsOrder,
  createMockOperationsOrders,
  OPERATIONS_ORDERS_STORAGE_KEY,
} from "@/lib/data/operations-orders";
import {
  nextStatusForCustomerCancellation,
  nextStatusForReviewDecision,
} from "@/lib/orders/order-transitions";
import type {
  CreateOperationsOrderInput,
  OperationsOrder,
  OperationsOrderActivity,
  OperationsOrderReviewDecision,
  OperationsOrderReviewDecisionResult,
} from "@/types/operations-orders";

const ORDER_STORE_EVENT = "party-wagon-orders-store-change";

type PersistedOrdersState = {
  version: 1;
  orders: OperationsOrder[];
};

let orders: OperationsOrder[] = [];
let hydrated = false;
let referenceSeq = 210;

function canUseStorage() {
  return typeof window !== "undefined";
}

function notifySubscribers() {
  if (!canUseStorage()) return;
  window.dispatchEvent(new Event(ORDER_STORE_EVENT));
}

function readPersistedState(): PersistedOrdersState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(OPERATIONS_ORDERS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedOrdersState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.orders)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedState() {
  if (!canUseStorage()) return;
  const payload: PersistedOrdersState = {
    version: 1,
    orders: orders.map(cloneOperationsOrder),
  };
  window.localStorage.setItem(
    OPERATIONS_ORDERS_STORAGE_KEY,
    JSON.stringify(payload),
  );
}

function bumpReferenceSeqFromOrders(list: OperationsOrder[]) {
  let max = referenceSeq;
  for (const order of list) {
    const match = /^PW(\d+)$/i.exec(order.reference.trim());
    if (!match) continue;
    const value = Number.parseInt(match[1], 10);
    if (Number.isFinite(value) && value >= max) {
      max = value + 1;
    }
  }
  referenceSeq = max;
}

function ensureHydrated() {
  if (hydrated) return;
  hydrated = true;

  const persisted = readPersistedState();
  if (persisted && persisted.orders.length > 0) {
    orders = persisted.orders.map(cloneOperationsOrder);
  } else {
    orders = createMockOperationsOrders();
    writePersistedState();
  }
  bumpReferenceSeqFromOrders(orders);
}

function nextOrderReference(): string {
  const reference = `PW${String(referenceSeq).padStart(4, "0")}`;
  referenceSeq += 1;
  return reference;
}

function nextOrderId(reference: string): string {
  return `ord-${reference.toLowerCase()}`;
}

function channelLabel(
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

function buildCreatedActivity(
  now: string,
  payment: OperationsOrder["payment"],
): OperationsOrderActivity[] {
  return [
    {
      id: `act-placed-${now}`,
      kind: "placed",
      label: "Order placed by customer",
      at: now,
      detail: null,
    },
    {
      id: `act-paid-${now}`,
      kind: "payment_received",
      label: "Payment received",
      at: payment.paidAt ?? now,
      detail: `Paystack · ${channelLabel(payment.channel)}`,
    },
    {
      id: `act-queue-${now}`,
      kind: "awaiting_review",
      label: "Awaiting operations review",
      at: now,
      detail: null,
    },
  ];
}

function activityForCustomerCancellation(
  reason: string,
  at: string,
): OperationsOrderActivity {
  const trimmed = reason.trim();
  return {
    id: `act-customer-cancelled-${at}`,
    kind: "cancelled",
    label: "Order cancelled by customer",
    at,
    actor: "customer",
    detail: trimmed || null,
  };
}

function activityForDecision(
  decision: OperationsOrderReviewDecision,
  at: string,
): OperationsOrderActivity {
  switch (decision.type) {
    case "approve":
      return {
        id: `act-approved-${at}`,
        kind: "approved",
        label: "Order approved",
        at,
        detail: decision.notes?.trim() || null,
      };
    case "reject":
      return {
        id: `act-rejected-${at}`,
        kind: "rejected",
        label: "Order rejected",
        at,
        detail: decision.reason.trim(),
      };
    case "flag_attention":
      return {
        id: `act-flagged-${at}`,
        kind: "flagged",
        label: "Flagged for attention",
        at,
        detail: decision.notes?.trim() || null,
      };
    case "return_to_queue":
      return {
        id: `act-requeue-${at}`,
        kind: "awaiting_review",
        label: "Returned to review queue",
        at,
        detail: decision.notes?.trim() || null,
      };
  }
}

export function getOrdersSnapshot(): OperationsOrder[] {
  ensureHydrated();
  return orders.map(cloneOperationsOrder);
}

export function getOrderFromStore(
  orderIdOrReference: string,
): OperationsOrder | undefined {
  ensureHydrated();
  const key = orderIdOrReference.trim().toLowerCase();
  const found = orders.find(
    (order) =>
      order.id.toLowerCase() === key || order.reference.toLowerCase() === key,
  );
  return found ? cloneOperationsOrder(found) : undefined;
}

export function countAwaitingReviewFromStore(): number {
  ensureHydrated();
  return orders.filter(
    (order) =>
      order.status === "awaiting_review" || order.status === "needs_attention",
  ).length;
}

/**
 * Create a mock order after successful (mock) checkout.
 * Call from the payment flow — no Ops React provider required.
 */
export function createOrderFromCheckout(
  input: CreateOperationsOrderInput,
): OperationsOrder {
  ensureHydrated();

  const now = new Date().toISOString();
  const reference = nextOrderReference();
  const subtotalGhs = input.lines.reduce(
    (sum, line) => sum + line.lineTotalGhs,
    0,
  );
  const deliveryFeeGhs = input.deliveryQuote.feeGhs;
  const itemCount = input.lines.reduce((sum, line) => sum + line.quantity, 0);
  const paymentStatus = input.payment.status ?? "paid";
  const paidAt =
    input.payment.paidAt === undefined
      ? paymentStatus === "paid"
        ? now
        : null
      : input.payment.paidAt;

  const payment: OperationsOrder["payment"] = {
    provider: "paystack",
    reference: input.payment.reference,
    status: paymentStatus,
    channel: input.payment.channel,
    amountGhs: input.payment.amountGhs,
    paidAt,
  };

  const order: OperationsOrder = {
    id: nextOrderId(reference),
    reference,
    status: "awaiting_review",
    customer: { ...input.customer },
    lines: input.lines.map((line) => ({ ...line })),
    itemCount,
    subtotalGhs,
    deliveryFeeGhs,
    deliveryFeeLabel: input.deliveryQuote.feeLabel,
    totalGhs: subtotalGhs + deliveryFeeGhs,
    address: { ...input.address },
    addressPayload: { ...input.addressPayload },
    location: { ...input.location },
    deliveryQuote: { ...input.deliveryQuote },
    payment,
    notes: input.notes?.trim() || null,
    reviewNotes: null,
    rejectionReason: null,
    activity: buildCreatedActivity(now, payment),
    createdAt: now,
    updatedAt: now,
  };

  orders = [order, ...orders.map(cloneOperationsOrder)];
  writePersistedState();
  notifySubscribers();
  return cloneOperationsOrder(order);
}

export function applyOrderReviewDecision(
  orderIdOrReference: string,
  decision: OperationsOrderReviewDecision,
): OperationsOrderReviewDecisionResult | null {
  ensureHydrated();

  const index = orders.findIndex(
    (order) =>
      order.id === orderIdOrReference ||
      order.reference === orderIdOrReference,
  );
  if (index < 0) return null;

  const current = orders[index];
  const nextStatus = nextStatusForReviewDecision(current.status, decision);
  if (!nextStatus) return null;

  const now = new Date().toISOString();
  const previousStatus = current.status;
  const updated = cloneOperationsOrder(current);
  updated.status = nextStatus;
  updated.updatedAt = now;
  updated.activity = [
    ...updated.activity,
    activityForDecision(decision, now),
  ];

  if (decision.type === "approve") {
    updated.rejectionReason = null;
    updated.reviewNotes = decision.notes?.trim() || "Approved for fulfilment.";
  } else if (decision.type === "reject") {
    updated.rejectionReason = decision.reason.trim();
    updated.reviewNotes = null;
  } else if (decision.type === "flag_attention") {
    updated.reviewNotes =
      decision.notes?.trim() || "Flagged for Ops attention.";
  } else if (decision.type === "return_to_queue") {
    updated.reviewNotes = decision.notes?.trim() || null;
  }

  orders = orders.map((order, i) =>
    i === index ? updated : cloneOperationsOrder(order),
  );
  writePersistedState();
  notifySubscribers();

  return { order: cloneOperationsOrder(updated), previousStatus };
}

/**
 * Customer-initiated cancellation. Mirrors applyOrderReviewDecision's
 * shape: returns the updated order + previous status on success, null if
 * the order can't be cancelled from its current status or the lookup
 * fails. A non-empty reason is required.
 */
export function cancelOrderFromCustomer(
  orderIdOrReference: string,
  reason: string,
): OperationsOrderReviewDecisionResult | null {
  ensureHydrated();

  const trimmedReason = reason.trim();
  if (!trimmedReason) return null;

  const index = orders.findIndex(
    (order) =>
      order.id === orderIdOrReference ||
      order.reference === orderIdOrReference,
  );
  if (index < 0) return null;

  const current = orders[index];
  const nextStatus = nextStatusForCustomerCancellation(current.status);
  if (!nextStatus) return null;

  const now = new Date().toISOString();
  const previousStatus = current.status;
  const updated = cloneOperationsOrder(current);
  updated.status = nextStatus;
  updated.updatedAt = now;
  updated.activity = [
    ...updated.activity,
    activityForCustomerCancellation(trimmedReason, now),
  ];

  orders = orders.map((order, i) =>
    i === index ? updated : cloneOperationsOrder(order),
  );
  writePersistedState();
  notifySubscribers();

  return { order: cloneOperationsOrder(updated), previousStatus };
}

export function subscribeOrdersStore(listener: () => void): () => void {
  if (!canUseStorage()) return () => undefined;

  ensureHydrated();

  const onStorage = (event: StorageEvent) => {
    if (event.key && event.key !== OPERATIONS_ORDERS_STORAGE_KEY) return;
    hydrated = false;
    ensureHydrated();
    listener();
  };

  const onLocal = () => listener();

  window.addEventListener("storage", onStorage);
  window.addEventListener(ORDER_STORE_EVENT, onLocal);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(ORDER_STORE_EVENT, onLocal);
  };
}
