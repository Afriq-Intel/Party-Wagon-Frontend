/**
 * MOCK order status transitions for Ops review.
 * Isolated so a real order workflow API can replace this later.
 */
import type {
  OperationsOrderReviewDecision,
  OperationsOrderStatus,
} from "@/types/operations-orders";

const REVIEW_QUEUE_STATUSES: ReadonlySet<OperationsOrderStatus> = new Set([
  "awaiting_review",
  "needs_attention",
]);

const HISTORY_STATUSES: ReadonlySet<OperationsOrderStatus> = new Set([
  "approved",
  "rejected",
  "cancelled",
]);

/** Statuses shown on Order Review (active queue). */
export function isOrderInReviewQueue(status: OperationsOrderStatus): boolean {
  return REVIEW_QUEUE_STATUSES.has(status);
}

/** Statuses shown on Order History. */
export function isOrderInHistory(status: OperationsOrderStatus): boolean {
  return HISTORY_STATUSES.has(status);
}

/**
 * Returns the next status for a review decision, or null when the transition
 * is not allowed from the current status.
 */
export function nextStatusForReviewDecision(
  current: OperationsOrderStatus,
  decision: OperationsOrderReviewDecision,
): OperationsOrderStatus | null {
  switch (decision.type) {
    case "approve":
      if (current === "awaiting_review" || current === "needs_attention") {
        return "approved";
      }
      return null;
    case "reject":
      if (current === "awaiting_review" || current === "needs_attention") {
        return "rejected";
      }
      return null;
    case "flag_attention":
      if (current === "awaiting_review") {
        return "needs_attention";
      }
      return null;
    case "return_to_queue":
      if (current === "needs_attention") {
        return "awaiting_review";
      }
      return null;
    default:
      return null;
  }
}

export function canApplyReviewDecision(
  current: OperationsOrderStatus,
  decision: OperationsOrderReviewDecision,
): boolean {
  return nextStatusForReviewDecision(current, decision) !== null;
}

/**
 * Status a customer-initiated cancellation produces, or null when the
 * transition is not allowed from the current status.
 *
 * Rule: customers may cancel only before fulfilment work has been
 * approved. Once an order is `approved`, `rejected`, or already
 * `cancelled`, the order leaves the customer's hands.
 */
export function nextStatusForCustomerCancellation(
  current: OperationsOrderStatus,
): OperationsOrderStatus | null {
  if (current === "awaiting_review" || current === "needs_attention") {
    return "cancelled";
  }
  return null;
}

export function canCancelOrderFromCustomer(
  current: OperationsOrderStatus,
): boolean {
  return nextStatusForCustomerCancellation(current) !== null;
}
