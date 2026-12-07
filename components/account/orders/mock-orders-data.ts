/**
 * MOCK DATA: customer My Orders screen only.
 *
 * Nothing in this file comes from the backend. Statuses reuse the dashboard
 * fulfilment steps. Payment statuses mirror the existing paid/pending/failed
 * values. Replace with a confirmed customer orders contract before wiring.
 */
import type { MockOrderStatus } from "@/components/account/dashboard/mock-data";

export type MockPaymentStatus = "paid" | "pending" | "failed";

export type MockOrderItem = {
  name: string;
  quantity: number;
  image: string;
};

export type MockCustomerOrder = {
  id: string;
  reference: string;
  placedOn: string;
  partyFavourites: number;
  title: string;
  summary: string;
  deliveryLine: string;
  /** Present only when the order has a delivered date. */
  deliveredOn?: string;
  totalGhs: number;
  paymentStatus: MockPaymentStatus;
  fulfilmentStatus: MockOrderStatus;
  items: readonly MockOrderItem[];
};

export const MOCK_ORDER_FILTERS = [
  { value: "all", label: "All orders" },
  { value: "on_its_way", label: "On the way" },
  { value: "delivered", label: "Delivered" },
] as const;

export type MockOrderFilter = (typeof MOCK_ORDER_FILTERS)[number]["value"];

export const MOCK_CUSTOMER_ORDERS: MockCustomerOrder[] = [
  {
    id: "order-10248",
    reference: "#PW-10248",
    placedOn: "12 Nov 2026",
    partyFavourites: 3,
    title: "The makings of a great party",
    summary: "Pastel balloons, blush tableware & more",
    deliveryLine: "Delivery to East Legon, Accra",
    totalGhs: 485,
    paymentStatus: "paid",
    fulfilmentStatus: "on_its_way",
    items: [
      { name: "Party platter", quantity: 1, image: "/assets/products/catalogue/party-platter.jpg" },
      { name: "Champagne glasses set", quantity: 1, image: "/assets/products/catalogue/champagne-glasses.jpg" },
    ],
  },
  {
    id: "order-10186",
    reference: "#PW-10186",
    placedOn: "02 Nov 2026",
    partyFavourites: 2,
    title: "A table dressed for good times",
    summary: "Blush tableware & gold party accents",
    deliveryLine: "Delivered on 05 Nov 2026",
    deliveredOn: "05 Nov 2026",
    totalGhs: 320,
    paymentStatus: "paid",
    fulfilmentStatus: "delivered",
    items: [
      { name: "Champagne glasses set", quantity: 2, image: "/assets/products/catalogue/champagne-glasses.jpg" },
    ],
  },
];

/** Mock "Follow the joy" tracking for the order currently on the way. */
export type MockOrderTracking = {
  orderReference: string;
  estimatedArrival: string;
  window: string;
  lastUpdated: string;
  steps: readonly { label: string; at: string; status: "done" | "upcoming" }[];
};

export const MOCK_ORDER_TRACKING: MockOrderTracking = {
  orderReference: "#PW-10248",
  estimatedArrival: "Tomorrow, 14 Nov",
  window: "9 AM – 5 PM",
  lastUpdated: "Last updated today at 11:15 AM",
  steps: [
    { label: "Order confirmed", at: "12 Nov, 10:24 AM", status: "done" },
    { label: "Packed with love", at: "13 Nov, 8:30 AM", status: "done" },
    { label: "On its way to you", at: "13 Nov, 11:15 AM", status: "done" },
    { label: "Let the celebration begin", at: "14 Nov · Estimated", status: "upcoming" },
  ],
};
