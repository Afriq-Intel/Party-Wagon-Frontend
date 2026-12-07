/**
 * MOCK DATA: customer dashboard only.
 *
 * Nothing in this file comes from the backend. Replace each export with a
 * confirmed API response once the orders, deliveries, bookings, party plans,
 * and products contracts have been verified.
 */

export type MockOrderStatus = "confirmed" | "packed" | "on_its_way" | "delivered";

export type MockOrder = {
  id: string;
  reference: string;
  placedOn: string;
  totalGhs: number;
  status: MockOrderStatus;
};

export type MockDelivery = {
  orderReference: string;
  eta: string;
  /** Index into MOCK_DELIVERY_STEPS for the current step. */
  currentStepIndex: number;
};

export type MockBooking = {
  day: string;
  month: string;
  title: string;
  detail: string;
  location: string;
  status: "confirmed" | "pending";
};

export type MockPartyPlan = {
  id: string;
  title: string;
  date: string;
  guests: number;
  image: string;
};

export type MockProduct = {
  id: string;
  name: string;
  priceGhs: number;
  image: string;
};

export const MOCK_ORDER_COUNT = 4;
export const MOCK_ACTIVE_DELIVERY_COUNT = 2;
export const MOCK_BOOKING_COUNT = 1;
export const MOCK_PARTY_PLAN_COUNT = 3;

export const MOCK_RECENT_ORDERS: MockOrder[] = [
  {
    id: "order-10248",
    reference: "#PW-10248",
    placedOn: "12 Nov 2026",
    totalGhs: 485,
    status: "on_its_way",
  },
  {
    id: "order-10186",
    reference: "#PW-10186",
    placedOn: "02 Nov 2026",
    totalGhs: 320,
    status: "delivered",
  },
];

export const MOCK_DELIVERY_STEPS = [
  "Confirmed",
  "Packed",
  "On its way",
  "Delivered",
] as const;

export const MOCK_ACTIVE_DELIVERY: MockDelivery = {
  orderReference: "#PW-10248",
  eta: "Arriving tomorrow, 14 Nov",
  currentStepIndex: 2,
};

export const MOCK_UPCOMING_BOOKING: MockBooking = {
  day: "21",
  month: "Nov",
  title: "Balloon styling & setup",
  detail: "Ama's birthday brunch · 10:00 AM",
  location: "East Legon, Accra",
  status: "confirmed",
};

export const MOCK_SAVED_PARTY_PLAN: MockPartyPlan = {
  id: "plan-ama-brunch",
  title: "Ama's birthday brunch",
  date: "21 Nov",
  guests: 24,
  image: "/assets/about/party-group.jpg",
};

export const MOCK_PICKED_PRODUCTS: MockProduct[] = [
  {
    id: "product-platter",
    name: "Pastel balloon bundle",
    priceGhs: 85,
    image: "/assets/products/catalogue/party-platter.jpg",
  },
  {
    id: "product-champagne",
    name: "Blush tableware set",
    priceGhs: 120,
    image: "/assets/products/catalogue/champagne-glasses.jpg",
  },
];
