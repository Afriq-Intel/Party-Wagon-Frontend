/**
 * MOCK DATA — Operations retail order review queue.
 * Not live backend records. Seed + helpers only; persistence lives in
 * `lib/orders/order-mock-store.ts` so checkout and Ops share the same store.
 */
import type { CartLine } from "@/lib/cart/cart-context";
import type {
  CheckoutAddressFormValues,
  CheckoutAddressPayload,
  ConfirmedDeliveryQuote,
  SelectedCheckoutLocation,
} from "@/types/checkout";
import type {
  CreateOperationsOrderInput,
  OperationsOrder,
  OperationsOrderActivity,
  OperationsOrderLine,
  OperationsOrderStatus,
} from "@/types/operations-orders";
import { formatGhs } from "@/lib/catalogue/variants";

export const OPERATIONS_ORDERS_STORAGE_KEY = "party-wagon-operations-orders-v1";
export const OPERATIONS_ORDERS_PAGE_SIZE = 8;

export const OPERATIONS_ORDER_STATUSES: OperationsOrderStatus[] = [
  "awaiting_review",
  "needs_attention",
  "approved",
  "rejected",
  "cancelled",
];

export const OPERATIONS_ORDER_REVIEW_STATUSES: OperationsOrderStatus[] = [
  "awaiting_review",
  "needs_attention",
];

export const OPERATIONS_ORDER_HISTORY_STATUSES: OperationsOrderStatus[] = [
  "approved",
  "rejected",
  "cancelled",
];

export function operationsOrderStatusLabel(
  status: OperationsOrderStatus,
): string {
  switch (status) {
    case "awaiting_review":
      return "Awaiting review";
    case "needs_attention":
      return "Needs attention";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function formatOperationsOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatOperationsOrderDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatOperationsOrderMoney(amountGhs: number): string {
  return formatGhs(amountGhs);
}

export function cloneOperationsOrder(order: OperationsOrder): OperationsOrder {
  return {
    ...order,
    customer: { ...order.customer },
    lines: order.lines.map((line) => ({ ...line })),
    address: { ...order.address },
    addressPayload: { ...order.addressPayload },
    location: { ...order.location },
    deliveryQuote: { ...order.deliveryQuote },
    payment: { ...order.payment },
    activity: order.activity.map((entry) => ({ ...entry })),
  };
}

export function cartLinesToOrderLines(lines: CartLine[]): OperationsOrderLine[] {
  return lines.map((line) => ({
    productId: line.productId,
    variantId: line.variantId,
    variantName: line.variantName,
    slug: line.slug,
    name: line.name,
    image: line.image,
    unitPriceGhs: line.priceGhs,
    priceLabel: line.priceLabel,
    quantity: line.quantity,
    lineTotalGhs: line.priceGhs * line.quantity,
  }));
}

export function buildCreateOrderInputFromCheckout(args: {
  lines: CartLine[];
  address: CheckoutAddressFormValues;
  addressPayload: CheckoutAddressPayload;
  location: SelectedCheckoutLocation;
  deliveryQuote: ConfirmedDeliveryQuote;
  customerEmail?: string | null;
  paymentReference: string;
  paymentChannel?: CreateOperationsOrderInput["payment"]["channel"];
  paymentAmountGhs: number;
}): CreateOperationsOrderInput {
  const orderLines = cartLinesToOrderLines(args.lines);
  const notes = args.address.deliveryInstructions.trim() || null;

  return {
    lines: orderLines,
    address: { ...args.address },
    addressPayload: { ...args.addressPayload },
    location: { ...args.location },
    deliveryQuote: { ...args.deliveryQuote },
    customer: {
      name: args.address.recipientName.trim() || "Customer",
      email: args.customerEmail?.trim() || null,
      phone: args.address.phone.trim(),
    },
    payment: {
      provider: "paystack",
      reference: args.paymentReference,
      channel: args.paymentChannel ?? "mobile_money",
      amountGhs: args.paymentAmountGhs,
      status: "paid",
    },
    notes,
  };
}

export function countOrdersByStatus(
  orders: OperationsOrder[],
  status: OperationsOrderStatus,
): number {
  return orders.filter((order) => order.status === status).length;
}

export function countAwaitingReviewOrders(orders: OperationsOrder[]): number {
  return orders.filter(
    (order) =>
      order.status === "awaiting_review" || order.status === "needs_attention",
  ).length;
}

export function countTotalOrders(orders: OperationsOrder[]): number {
  return orders.length;
}

function activity(
  id: string,
  kind: OperationsOrderActivity["kind"],
  label: string,
  at: string,
  detail?: string | null,
): OperationsOrderActivity {
  return { id, kind, label, at, detail: detail ?? null };
}

function seedAddress(overrides: Partial<CheckoutAddressFormValues> = {}): CheckoutAddressFormValues {
  return {
    recipientName: "Abena Owusu",
    phone: "+233244567890",
    addressLine1: "24 Nii Amon Kotei Street",
    addressLine2: "",
    landmark: "Near American House",
    area: "East Legon",
    city: "Accra",
    region: "Greater Accra",
    countryCode: "GH",
    postalCode: "",
    formattedAddress: "24 Nii Amon Kotei Street, East Legon, Accra",
    deliveryInstructions:
      "Please deliver chilled drinks. Call when you reach the gate.",
    label: "Home",
    isDefault: true,
    ...overrides,
  };
}

function seedPayload(
  address: CheckoutAddressFormValues,
): CheckoutAddressPayload {
  return {
    recipient_name: address.recipientName,
    phone: address.phone,
    address_line_1: address.addressLine1,
    ...(address.addressLine2
      ? { address_line_2: address.addressLine2 }
      : {}),
    ...(address.landmark ? { landmark: address.landmark } : {}),
    ...(address.area ? { area: address.area } : {}),
    city: address.city,
    ...(address.region ? { region: address.region } : {}),
    country_code: address.countryCode,
    ...(address.postalCode ? { postal_code: address.postalCode } : {}),
    ...(address.formattedAddress
      ? { formatted_address: address.formattedAddress }
      : {}),
    ...(address.deliveryInstructions
      ? { delivery_instructions: address.deliveryInstructions }
      : {}),
    label: address.label,
    is_default: address.isDefault,
  };
}

function seedLocation(
  overrides: Partial<SelectedCheckoutLocation> = {},
): SelectedCheckoutLocation {
  return {
    source: "suggestion",
    title: "East Legon",
    subtitle: "Accra, Greater Accra",
    area: "East Legon",
    city: "Accra",
    region: "Greater Accra",
    countryCode: "GH",
    countryName: "Ghana",
    latitude: 5.635,
    longitude: -0.153,
    ...overrides,
  };
}

function seedLine(partial: OperationsOrderLine): OperationsOrderLine {
  return { ...partial };
}

/**
 * Seed queue so Ops Review is usable before a customer completes mock checkout.
 * New checkout orders are appended by the mock store.
 */
export function createMockOperationsOrders(): OperationsOrder[] {
  const now = Date.now();
  const hours = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();

  const abena = seedAddress();
  const kwao = seedAddress({
    recipientName: "Kofi Mensah",
    phone: "+233201112233",
    addressLine1: "12 Liberation Road",
    area: "Airport Residential",
    city: "Accra",
    formattedAddress: "12 Liberation Road, Airport Residential, Accra",
    deliveryInstructions: "Leave with security if nobody answers.",
    label: "Work",
  });
  const ama = seedAddress({
    recipientName: "Ama Boateng",
    phone: "+233559998877",
    addressLine1: "Plot 8 Spintex Road",
    area: "Spintex",
    city: "Accra",
    formattedAddress: "Plot 8 Spintex Road, Spintex, Accra",
    deliveryInstructions: "",
    label: "Other",
  });

  const orders: OperationsOrder[] = [
    {
      id: "ord-pw0208",
      reference: "PW0208",
      status: "awaiting_review",
      customer: {
        name: abena.recipientName,
        email: "abena.owusu@example.com",
        phone: abena.phone,
      },
      lines: [
        seedLine({
          productId: "prod-coca-cola-classic",
          variantId: "var-coke-pack-24",
          variantName: "24 × 330ml",
          slug: "coca-cola-classic",
          name: "Coca-Cola Classic",
          image: "/assets/products/catalogue/coca-cola-packshot.jpg",
          unitPriceGhs: 95,
          priceLabel: formatGhs(95),
          quantity: 4,
          lineTotalGhs: 380,
        }),
        seedLine({
          productId: "prod-heineken-lager",
          variantId: "var-heineken-pack-12",
          variantName: "12 × 330ml",
          slug: "heineken-lager",
          name: "Heineken Lager",
          image: "/assets/products/catalogue/heineken-packshot.jpg",
          unitPriceGhs: 120,
          priceLabel: formatGhs(120),
          quantity: 6,
          lineTotalGhs: 720,
        }),
        seedLine({
          productId: "prod-celebration-grazing",
          variantId: "var-platter-large",
          variantName: "Large platter",
          slug: "celebration-grazing-platter",
          name: "Celebration Grazing Platter",
          image: "/assets/products/catalogue/party-platter.jpg",
          unitPriceGhs: 450,
          priceLabel: formatGhs(450),
          quantity: 2,
          lineTotalGhs: 900,
        }),
      ],
      itemCount: 12,
      subtotalGhs: 2000,
      deliveryFeeGhs: 45,
      deliveryFeeLabel: formatGhs(45),
      totalGhs: 2045,
      address: abena,
      addressPayload: seedPayload(abena),
      location: seedLocation(),
      deliveryQuote: { feeGhs: 45, feeLabel: formatGhs(45) },
      payment: {
        provider: "paystack",
        reference: "PSK_MOCK_PW0208",
        status: "paid",
        channel: "mobile_money",
        amountGhs: 2045,
        paidAt: hours(2),
      },
      notes: abena.deliveryInstructions,
      reviewNotes: null,
      rejectionReason: null,
      activity: [
        activity("a1", "placed", "Order placed by customer", hours(2.05)),
        activity(
          "a2",
          "payment_received",
          "Payment received",
          hours(2),
          "Paystack · Mobile Money",
        ),
        activity(
          "a3",
          "awaiting_review",
          "Awaiting operations review",
          hours(2),
        ),
      ],
      createdAt: hours(2.05),
      updatedAt: hours(2),
    },
    {
      id: "ord-pw0207",
      reference: "PW0207",
      status: "needs_attention",
      customer: {
        name: kwao.recipientName,
        email: "kofi.mensah@example.com",
        phone: kwao.phone,
      },
      lines: [
        seedLine({
          productId: "prod-absolut-vodka",
          variantId: "var-absolut-750",
          variantName: "750ml",
          slug: "absolut-vodka",
          name: "Absolut Vodka",
          image: "/assets/products/catalogue/absolut-packshot.jpg",
          unitPriceGhs: 220,
          priceLabel: formatGhs(220),
          quantity: 3,
          lineTotalGhs: 660,
        }),
        seedLine({
          productId: "prod-mixed-soft",
          variantId: "var-mixed-pack",
          variantName: "Mixed pack",
          slug: "mixed-soft-drink-cans",
          name: "Mixed Soft Drink Cans",
          image: "/assets/products/catalogue/soft-drink-cans.jpg",
          unitPriceGhs: 85,
          priceLabel: formatGhs(85),
          quantity: 5,
          lineTotalGhs: 425,
        }),
      ],
      itemCount: 8,
      subtotalGhs: 1085,
      deliveryFeeGhs: 35,
      deliveryFeeLabel: formatGhs(35),
      totalGhs: 1120,
      address: kwao,
      addressPayload: seedPayload(kwao),
      location: seedLocation({
        title: "Airport Residential",
        subtitle: "Accra, Greater Accra",
        area: "Airport Residential",
      }),
      deliveryQuote: { feeGhs: 35, feeLabel: formatGhs(35) },
      payment: {
        provider: "paystack",
        reference: "PSK_MOCK_PW0207",
        status: "paid",
        channel: "card",
        amountGhs: 1120,
        paidAt: hours(5),
      },
      notes: kwao.deliveryInstructions,
      reviewNotes: "Confirm chilled soft drinks stock before approving.",
      rejectionReason: null,
      activity: [
        activity("b1", "placed", "Order placed by customer", hours(5.1)),
        activity(
          "b2",
          "payment_received",
          "Payment received",
          hours(5),
          "Paystack · Card",
        ),
        activity(
          "b3",
          "awaiting_review",
          "Awaiting operations review",
          hours(5),
        ),
        activity(
          "b4",
          "flagged",
          "Flagged for attention",
          hours(3),
          "Confirm chilled soft drinks stock before approving.",
        ),
      ],
      createdAt: hours(5.1),
      updatedAt: hours(3),
    },
    {
      id: "ord-pw0201",
      reference: "PW0201",
      status: "approved",
      customer: {
        name: ama.recipientName,
        email: "ama.boateng@example.com",
        phone: ama.phone,
      },
      lines: [
        seedLine({
          productId: "prod-party-beer",
          variantId: "var-beer-pack-24",
          variantName: "24-pack",
          slug: "party-beer-can-pack",
          name: "Party Beer Can Pack",
          image: "/assets/products/catalogue/beer-cans.jpg",
          unitPriceGhs: 180,
          priceLabel: formatGhs(180),
          quantity: 2,
          lineTotalGhs: 360,
        }),
      ],
      itemCount: 2,
      subtotalGhs: 360,
      deliveryFeeGhs: 25,
      deliveryFeeLabel: formatGhs(25),
      totalGhs: 385,
      address: ama,
      addressPayload: seedPayload(ama),
      location: seedLocation({
        title: "Spintex",
        subtitle: "Accra, Greater Accra",
        area: "Spintex",
      }),
      deliveryQuote: { feeGhs: 25, feeLabel: formatGhs(25) },
      payment: {
        provider: "paystack",
        reference: "PSK_MOCK_PW0201",
        status: "paid",
        channel: "mobile_money",
        amountGhs: 385,
        paidAt: hours(28),
      },
      notes: null,
      reviewNotes: "Approved for fulfilment.",
      rejectionReason: null,
      activity: [
        activity("c1", "placed", "Order placed by customer", hours(28.1)),
        activity("c2", "payment_received", "Payment received", hours(28)),
        activity("c3", "awaiting_review", "Awaiting operations review", hours(28)),
        activity(
          "c4",
          "approved",
          "Order approved",
          hours(26),
          "Approved for fulfilment.",
        ),
      ],
      createdAt: hours(28.1),
      updatedAt: hours(26),
    },
    {
      id: "ord-pw0198",
      reference: "PW0198",
      status: "rejected",
      customer: {
        name: "Yaw Asante",
        email: "yaw.asante@example.com",
        phone: "+233277001122",
      },
      lines: [
        seedLine({
          productId: "prod-oak-reserve",
          variantId: "var-whiskey-750",
          variantName: "750ml",
          slug: "oak-reserve-whiskey",
          name: "Oak Reserve Whiskey",
          image: "/assets/products/catalogue/whiskey-packshot.jpg",
          unitPriceGhs: 320,
          priceLabel: formatGhs(320),
          quantity: 1,
          lineTotalGhs: 320,
        }),
      ],
      itemCount: 1,
      subtotalGhs: 320,
      deliveryFeeGhs: 40,
      deliveryFeeLabel: formatGhs(40),
      totalGhs: 360,
      address: seedAddress({
        recipientName: "Yaw Asante",
        phone: "+233277001122",
        addressLine1: "5 Beach Road",
        area: "Labadi",
        city: "Accra",
        formattedAddress: "5 Beach Road, Labadi, Accra",
        deliveryInstructions: "Call on arrival.",
      }),
      addressPayload: seedPayload(
        seedAddress({
          recipientName: "Yaw Asante",
          phone: "+233277001122",
          addressLine1: "5 Beach Road",
          area: "Labadi",
          city: "Accra",
          formattedAddress: "5 Beach Road, Labadi, Accra",
          deliveryInstructions: "Call on arrival.",
        }),
      ),
      location: seedLocation({
        title: "Labadi",
        subtitle: "Accra, Greater Accra",
        area: "Labadi",
      }),
      deliveryQuote: { feeGhs: 40, feeLabel: formatGhs(40) },
      payment: {
        provider: "paystack",
        reference: "PSK_MOCK_PW0198",
        status: "paid",
        channel: "card",
        amountGhs: 360,
        paidAt: hours(50),
      },
      notes: "Call on arrival.",
      reviewNotes: null,
      rejectionReason: "Delivery address falls outside the current mock zone.",
      activity: [
        activity("d1", "placed", "Order placed by customer", hours(50.1)),
        activity("d2", "payment_received", "Payment received", hours(50)),
        activity("d3", "awaiting_review", "Awaiting operations review", hours(50)),
        activity(
          "d4",
          "rejected",
          "Order rejected",
          hours(48),
          "Delivery address falls outside the current mock zone.",
        ),
      ],
      createdAt: hours(50.1),
      updatedAt: hours(48),
    },
  ];

  return orders.map(cloneOperationsOrder);
}
