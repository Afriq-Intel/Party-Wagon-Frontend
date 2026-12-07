/**
 * MOCK DATA: customer My Party Plans screen only.
 *
 * Nothing in this file comes from the backend. The plan statuses ("in_progress"
 * and "draft"), event types, checklists and budgets are placeholders shaped
 * from the Figma reference. Replace with a confirmed party plans contract
 * before wiring.
 */

export type MockPlanStatus = "in_progress" | "draft";

export type MockPlanFilter = "all" | "upcoming" | "drafts";

export type MockPlanChecklistItem = {
  label: string;
  detail: string;
  done: boolean;
};

export type MockPartyPlanDetail = {
  id: string;
  title: string;
  eventType: string;
  /** Display date, e.g. "21 Nov 2026". */
  eventDate: string;
  /** Short date used for "Up next" style labels. */
  eventDateIso: string;
  guests: number;
  location: string;
  description: string;
  /** null when no budget has been set yet. */
  budgetGhs: number | null;
  status: MockPlanStatus;
  /** Tailwind-free hex swatches for the palette dots. */
  palette: readonly string[];
  image: string;
  checklist: readonly MockPlanChecklistItem[];
  /** Days until the event, mock value for the "Up next" badge. */
  daysToGo: number | null;
  savedItemCount: number;
};

export const MOCK_PLAN_FILTERS = [
  { value: "all", label: "All plans" },
  { value: "upcoming", label: "Upcoming" },
  { value: "drafts", label: "Drafts" },
] as const;

export const MOCK_PARTY_PLANS: MockPartyPlanDetail[] = [
  {
    id: "plan-ama-brunch",
    title: "Ama's birthday brunch",
    eventType: "Birthday brunch",
    eventDate: "21 Nov 2026",
    eventDateIso: "2026-11-21",
    guests: 24,
    location: "East Legon, Accra",
    description: "Lavender dreams, a lovely table and your favourite people.",
    budgetGhs: 1500,
    status: "in_progress",
    palette: ["#b9a3d9", "#e6cbd6", "#fde9b4"],
    image: "/assets/about/party-group.jpg",
    checklist: [
      { label: "Choose a theme", detail: "Lavender & blush", done: true },
      { label: "Build your guest list", detail: "24 favourite people", done: true },
      { label: "Book your balloon stylist", detail: "Confirmed for 21 Nov", done: true },
      { label: "Pick the party essentials", detail: "Your table is waiting", done: false },
      { label: "Add the finishing touches", detail: "A little extra sparkle", done: false },
    ],
    daysToGo: 8,
    savedItemCount: 6,
  },
  {
    id: "plan-sunset-picnic",
    title: "Sunset picnic with the girls",
    eventType: "Picnic",
    eventDate: "05 Dec 2026",
    eventDateIso: "2026-12-05",
    guests: 8,
    location: "Labadi Beach, Accra",
    description: "Golden hour, low tables and something sweet to share.",
    budgetGhs: null,
    status: "draft",
    palette: ["#f4b6c2", "#fde9b4"],
    image: "/assets/products/catalogue/party-platter.jpg",
    checklist: [
      { label: "Choose a theme", detail: "Not started", done: false },
      { label: "Build your guest list", detail: "8 guests invited", done: true },
    ],
    daysToGo: null,
    savedItemCount: 0,
  },
  {
    id: "plan-new-year-sparkle",
    title: "New Year's sparkle",
    eventType: "New Year's Eve party",
    eventDate: "31 Dec 2026",
    eventDateIso: "2026-12-31",
    guests: 30,
    location: "Airport Residential, Accra",
    description: "Champagne, lights and a countdown to remember.",
    budgetGhs: null,
    status: "draft",
    palette: ["#8a2d6b", "#fde9b4"],
    image: "/assets/products/catalogue/champagne-glasses.jpg",
    checklist: [
      { label: "Choose a theme", detail: "Not started", done: false },
      { label: "Build your guest list", detail: "Add your people", done: false },
    ],
    daysToGo: null,
    savedItemCount: 0,
  },
];
