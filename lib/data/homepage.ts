/**
 * MOCK DATA — visual development only.
 * These values mirror the approved Figma homepage screenshot and are NOT
 * live catalogue / backend records. Replace with confirmed API data later.
 */
import type { CategoryItem, ProductItem, TestimonialItem } from "@/types/homepage";
import {
  PRODUCT_CATEGORIES,
  type ProductCategorySlug,
} from "@/lib/categories/product-categories";
import { SERVICE_CATEGORIES } from "@/lib/categories/service-categories";

export const ANNOUNCEMENT_MESSAGES = [
  "Good times",
  "Everything you need to celebrate",
  "Let's make it a party",
] as const;

export const VIBE_MESSAGES = [
  "What be the vibe?",
  "What are your plans for the night?",
  "Where the party dey, we dey",
] as const;

export const NAV_LINKS = [
  { label: "Party Essentials", href: "/catalogue" },
  { label: "Party Services", href: "/services" },
  { label: "Let's Get Planning", href: "/planner" },
  { label: "Behind the Party", href: "/about" },
] as const;

/** Product categories first, then service categories (homepage "Shop by" strip). */
export const MOCK_CATEGORIES: CategoryItem[] = [
  ...PRODUCT_CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    href: `/catalogue?category=${category.slug}`,
  })),
  ...SERVICE_CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    href: `/services/${category.slug}`,
  })),
];

function categoryName(slug: ProductCategorySlug): string {
  return PRODUCT_CATEGORIES.find((category) => category.slug === slug)!.name;
}

/**
 * Temporary Best Sellers demo content for homepage visual development.
 * Names/prices mirror the demo catalogue fixtures and are NOT live catalogue /
 * backend records (illustrative GHS estimates only). Imagery is local
 * photography (see public/assets/products/ATTRIBUTION.md). No discount fields
 * are set — badges render only when real discount data exists.
 */
export const MOCK_BEST_SELLERS: ProductItem[] = [
  {
    id: "heineken",
    name: "Heineken Lager",
    slug: "heineken-lager",
    image: "/assets/products/catalogue/heineken-packshot.jpg",
    category: categoryName("beers-cidars"),
    // Demo "From" label — mirrors catalogue starting variant price, not live stock.
    priceLabel: "From GHS 12.00",
    rating: 4,
  },
  {
    id: "smirnoff",
    name: "Smirnoff No. 21",
    slug: "smirnoff-no-21",
    image: "/assets/products/catalogue/smirnoff-packshot.jpg",
    category: categoryName("vodka-gin"),
    priceLabel: "From GHS 70.00",
    rating: 4,
  },
  {
    id: "dom-perignon",
    name: "Moët & Chandon Impérial Brut",
    slug: "moet-chandon-imperial",
    image: "/assets/products/catalogue/moet-imperial.jpg",
    category: categoryName("wine-sparkling-wine"),
    priceLabel: "From GHS 980.00",
    rating: 5,
  },
  {
    id: "sex-on-the-beach",
    name: "José Cuervo Especial Gold",
    slug: "jose-cuervo-especial",
    image: "/assets/products/catalogue/jose-cuervo.jpg",
    category: categoryName("tequila"),
    priceLabel: "From GHS 320.00",
    rating: 4,
  },
  {
    id: "coca-cola",
    name: "Coca-Cola Classic",
    slug: "coca-cola-classic",
    image: "/assets/products/catalogue/coca-cola-packshot.jpg",
    category: categoryName("sodas"),
    priceLabel: "From GHS 10.00",
    rating: 4,
  },
  {
    id: "sprite",
    name: "Lucozade Energy Original",
    slug: "lucozade-energy",
    image: "/assets/products/catalogue/lucozade-original.jpg",
    category: categoryName("soft-drinks"),
    priceLabel: "From GHS 18.00",
    rating: 4,
  },
  {
    id: "absolut-vodka",
    name: "Absolut Vodka Original",
    slug: "absolut-vodka",
    image: "/assets/products/catalogue/absolut-packshot.jpg",
    category: categoryName("vodka-gin"),
    priceLabel: "From GHS 220.00",
    rating: 4,
  },
  {
    id: "jack-daniels",
    name: "Johnnie Walker Black Label",
    slug: "johnnie-walker-black",
    image: "/assets/products/catalogue/whiskey-packshot.jpg",
    category: categoryName("whisky"),
    priceLabel: "From GHS 520.00",
    rating: 5,
  },
];

/** Placeholder testimonials matching Figma layout — not verified customer reviews. */
export const MOCK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "samuel",
    name: "Samuel Oduro",
    quote:
      "Customer support sorted out a delivery mix-up within minutes. That kind of responsiveness keeps me coming back.",
    rating: 5,
    avatar: "/assets/testimonials/samuel-oduro.jpg",
  },
  {
    id: "james",
    name: "James Dwomoh",
    quote:
      "Customer support sorted out a delivery mix-up within minutes. That kind of responsiveness keeps me coming back.",
    rating: 5,
    avatar: "/assets/testimonials/james-dwomoh.jpg",
  },
  {
    id: "elizabeth",
    name: "Elizabeth Oduro",
    quote:
      "Customer support sorted out a delivery mix-up within minutes. That kind of responsiveness keeps me coming back.",
    rating: 5,
    avatar: "/assets/testimonials/elizabeth-oduro.jpg",
  },
];

export const FOOTER_GROUPS = [
  {
    title: "Shop",
    links: [
      { label: "Party Essentials", href: "/catalogue" },
      { label: "Shop by Category", href: "/catalogue#catalogue-categories" },
    ],
  },
  {
    title: "Plan",
    links: [
      { label: "Party Services", href: "/services" },
      { label: "Party Planner", href: "/planner" },
      { label: "My Plans", href: "/account/plans" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Good Times Start Here", href: "/about" },
      { label: "Become a Partner", href: "/partners/apply" },
    ],
  },
] as const;
