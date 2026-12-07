/**
 * Client-approved PRODUCT categories — the single source for the customer
 * catalogue, homepage, Operations catalogue and partner application lists.
 * Service categories live separately in `service-categories.ts`.
 *
 * `code` is the intended backend `product_categories.code` value.
 * Names are spelled exactly as approved by the client.
 * Category photography lives in public/assets/products/categories/<slug>.jpg$nl * (credits in public/assets/products/ATTRIBUTION.md).
 */
import type { CatalogueCategory } from "@/types/catalogue";

export type ProductCategoryDefinition = {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  accent: CatalogueCategory["accent"];
  /** Alcoholic categories default products to an 18+ restriction. */
  ageRestricted: boolean;
};

export const PRODUCT_CATEGORIES = [
  {
    id: "cat-beers-cidars",
    code: "beers_cidars",
    slug: "beers-cidars",
    name: "Beers & Cidars",
    description: "Cold lagers, stouts & cidars",
    image: "/assets/products/categories/beers-cidars.jpg",
    accent: "teal",
    ageRestricted: true,
  },
  {
    id: "cat-soft-drinks",
    code: "soft_drinks",
    slug: "soft-drinks",
    name: "Soft Drinks",
    description: "Chilled crowd-pleasers",
    image: "/assets/products/categories/soft-drinks.jpg",
    accent: "rose",
    ageRestricted: false,
  },
  {
    id: "cat-malts",
    code: "malts",
    slug: "malts",
    name: "Malts",
    description: "Rich, non-alcoholic malt drinks",
    image: "/assets/products/categories/malts.jpg",
    accent: "lemon",
    ageRestricted: false,
  },
  {
    id: "cat-water",
    code: "water",
    slug: "water",
    name: "Water",
    description: "Still & sparkling hydration",
    image: "/assets/products/categories/water.jpg",
    accent: "teal",
    ageRestricted: false,
  },
  {
    id: "cat-juices",
    code: "juices",
    slug: "juices",
    name: "Juices",
    description: "Fruity pours for every guest",
    image: "/assets/products/categories/juices.jpg",
    accent: "lemon",
    ageRestricted: false,
  },
  {
    id: "cat-sodas",
    code: "sodas",
    slug: "sodas",
    name: "Sodas",
    description: "Fizzy colas & classics",
    image: "/assets/products/categories/sodas.jpg",
    accent: "rose",
    ageRestricted: false,
  },
  {
    id: "cat-ice-creams",
    code: "ice_creams",
    slug: "ice-creams",
    name: "Ice Creams",
    description: "Sweet, frozen party treats",
    image: "/assets/products/categories/ice-creams.jpg",
    accent: "offwhite",
    ageRestricted: false,
  },
  {
    id: "cat-whisky",
    code: "whisky",
    slug: "whisky",
    name: "Whisky",
    description: "Neat pours & classic serves",
    image: "/assets/products/categories/whisky.jpg",
    accent: "midnight",
    ageRestricted: true,
  },
  {
    id: "cat-wine-sparkling-wine",
    code: "wine_sparkling_wine",
    slug: "wine-sparkling-wine",
    name: "Wine & Sparkling Wine",
    description: "Reds, whites & bubbles for the toast",
    image: "/assets/products/categories/wine-sparkling-wine.jpg",
    accent: "lilac",
    ageRestricted: true,
  },
  {
    id: "cat-vodka-gin",
    code: "vodka_gin",
    slug: "vodka-gin",
    name: "Vodka & Gin",
    description: "Clean pours, loud nights",
    image: "/assets/products/categories/vodka-gin.jpg",
    accent: "midnight",
    ageRestricted: true,
  },
  {
    id: "cat-cognac-brandy-rum",
    code: "cognac_brandy_rum",
    slug: "cognac-brandy-rum",
    name: "Cognac, Brandy & Rum",
    description: "Warm, aged favourites",
    image: "/assets/products/categories/cognac-brandy-rum.jpg",
    accent: "lemon",
    ageRestricted: true,
  },
  {
    id: "cat-bitters-liquers",
    code: "bitters_liquers",
    slug: "bitters-liquers",
    name: "Bitters & Liquers",
    description: "Herbal shots & sweet sips",
    image: "/assets/products/categories/bitters-liquers.jpg",
    accent: "lilac",
    ageRestricted: true,
  },
  {
    id: "cat-tequila",
    code: "tequila",
    slug: "tequila",
    name: "Tequila",
    description: "Shots, salt & lime",
    image: "/assets/products/categories/tequila.jpg",
    accent: "teal",
    ageRestricted: true,
  },
] as const satisfies readonly ProductCategoryDefinition[];

export type ProductCategorySlug = (typeof PRODUCT_CATEGORIES)[number]["slug"];
export type ProductCategoryName = (typeof PRODUCT_CATEGORIES)[number]["name"];

export const PRODUCT_CATEGORY_NAMES: ProductCategoryName[] =
  PRODUCT_CATEGORIES.map((category) => category.name);

export function getProductCategoryBySlug(
  slug: string,
): ProductCategoryDefinition | undefined {
  return PRODUCT_CATEGORIES.find((category) => category.slug === slug);
}

export function getProductCategoryByName(
  name: string,
): ProductCategoryDefinition | undefined {
  return PRODUCT_CATEGORIES.find((category) => category.name === name);
}

/**
 * Catalogue `?category=` slugs used before the client-approved list. Old
 * slugs without an equivalent (cocktails, spirits, party-food) are omitted.
 */
const LEGACY_PRODUCT_CATEGORY_SLUGS: Record<string, ProductCategorySlug> = {
  beer: "beers-cidars",
  champagne: "wine-sparkling-wine",
  wine: "wine-sparkling-wine",
  vodka: "vodka-gin",
};

/** Resolves a current or legacy category slug; null when it matches neither. */
export function resolveProductCategorySlug(
  value: string | null | undefined,
): ProductCategorySlug | null {
  if (!value) return null;
  const slug = value.trim().toLowerCase();
  return (
    PRODUCT_CATEGORIES.find((category) => category.slug === slug)?.slug ??
    LEGACY_PRODUCT_CATEGORY_SLUGS[slug] ??
    null
  );
}

/** Display label for a product whose category may not be assigned yet. */
export function productCategoryLabel(name: string): string {
  return name || "Unassigned";
}
