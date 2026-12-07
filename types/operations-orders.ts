/**
 * Operations retail order queue — frontend/mock types only.
 * Not a finalized backend contract. Replace when the order API is confirmed.
 */
import type {
  CheckoutAddressFormValues,
  CheckoutAddressPayload,
  ConfirmedDeliveryQuote,
  SelectedCheckoutLocation,
} from "@/types/checkout";

/** Ops-facing order lifecycle for the mock review queue. */
export type OperationsOrderStatus =
  | "awaiting_review"
  | "needs_attention"
  | "approved"
  | "rejected"
  | "cancelled";

export type OperationsOrderPaymentChannel =
  | "mobile_money"
  | "card"
  | "unknown";

export type OperationsOrderPaymentStatus = "paid" | "pending" | "failed";

/** Snapshot of a cart line at order creation time. */
export type OperationsOrderLine = {
  productId: string;
  variantId: string;
  variantName: string;
  slug: string;
  name: string;
  image: string;
  unitPriceGhs: number;
  priceLabel: string;
  quantity: number;
  lineTotalGhs: number;
};

export type OperationsOrderCustomer = {
  name: string;
  email: string | null;
  phone: string;
};

export type OperationsOrderPayment = {
  provider: "paystack";
  /** Mock or future Paystack transaction reference. */
  reference: string;
  status: OperationsOrderPaymentStatus;
  channel: OperationsOrderPaymentChannel;
  amountGhs: number;
  paidAt: string | null;
};

export type OperationsOrderActivityKind =
  | "placed"
  | "payment_received"
  | "awaiting_review"
  | "flagged"
  | "approved"
  | "rejected"
  | "cancelled"
  | "note";

/** Who triggered an activity entry. Optional so existing seed/legacy
 *  entries (built before actors were tracked) stay valid. */
export type OperationsOrderActivityActor = "customer" | "ops" | "system";

export type OperationsOrderActivity = {
  id: string;
  kind: OperationsOrderActivityKind;
  label: string;
  at: string;
  detail?: string | null;
  /** Actor that produced this activity entry. */
  actor?: OperationsOrderActivityActor;
};

/**
 * Persisted mock retail order for customer checkout → Ops review.
 * Field names are UI-oriented; do not treat as an API schema.
 */
export type OperationsOrder = {
  id: string;
  /** Public reference shown in UI (e.g. PW0208). */
  reference: string;
  status: OperationsOrderStatus;
  customer: OperationsOrderCustomer;
  lines: OperationsOrderLine[];
  itemCount: number;
  subtotalGhs: number;
  deliveryFeeGhs: number;
  deliveryFeeLabel: string;
  totalGhs: number;
  address: CheckoutAddressFormValues;
  addressPayload: CheckoutAddressPayload;
  location: SelectedCheckoutLocation;
  deliveryQuote: ConfirmedDeliveryQuote;
  payment: OperationsOrderPayment;
  /** Customer delivery / checkout notes when provided. */
  notes: string | null;
  reviewNotes: string | null;
  rejectionReason: string | null;
  activity: OperationsOrderActivity[];
  createdAt: string;
  updatedAt: string;
};

export type OperationsOrderFilters = {
  search: string;
  status: OperationsOrderStatus | "all";
};

/** Controlled Ops review actions for the mock queue. */
export type OperationsOrderReviewDecision =
  | { type: "approve"; notes?: string }
  | { type: "reject"; reason: string }
  | { type: "flag_attention"; notes?: string }
  | { type: "return_to_queue"; notes?: string };

export type OperationsOrderReviewDecisionResult = {
  order: OperationsOrder;
  previousStatus: OperationsOrderStatus;
};

/** Input for creating an order after mock checkout success. */
export type CreateOperationsOrderInput = {
  lines: OperationsOrderLine[];
  address: CheckoutAddressFormValues;
  addressPayload: CheckoutAddressPayload;
  location: SelectedCheckoutLocation;
  deliveryQuote: ConfirmedDeliveryQuote;
  customer: OperationsOrderCustomer;
  payment: Omit<OperationsOrderPayment, "status" | "paidAt"> & {
    status?: OperationsOrderPaymentStatus;
    paidAt?: string | null;
  };
  notes?: string | null;
};
