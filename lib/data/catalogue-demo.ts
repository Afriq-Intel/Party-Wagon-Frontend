/**
 * TEMPORARY DEMO FIXTURES — not live Party Wagon catalogue / backend records.
 * Used only while the Express catalogue module is unimplemented.
 * Replace via `lib/catalogue/get-catalogue.ts` when the API contract is ready.
 *
 * Product names use real Ghana-market brands for UI realism. Variant prices are
 * illustrative retail estimates (GHS) for browsing only — they are NOT
 * client-approved catalogue prices and must not be treated as verified stock.
 * Newly introduced mock SKUs are flagged in their descriptions.
 */
import type {
  CatalogueCategory,
  CatalogueProduct,
  CatalogueProductVariant,
} from "@/types/catalogue";
import { formatGhs } from "@/lib/catalogue/variants";
import {
  PRODUCT_CATEGORIES,
  type ProductCategorySlug,
} from "@/lib/categories/product-categories";

export const DEMO_CATALOGUE_NOTICE =
  "Temporary demo catalogue for UI development — not live Party Wagon inventory. Brands are illustrative Ghana-market examples. Prices are estimated GHS figures for browsing only and are not client-approved catalogue prices. Newly introduced mock products are labelled in each product description.";

export const DEMO_CATEGORIES: CatalogueCategory[] = PRODUCT_CATEGORIES.map(
  ({ id, name, slug, description, image, accent }) => ({
    id,
    name,
    slug,
    description,
    image,
    accent,
  }),
);

function productCategory(slug: ProductCategorySlug) {
  const category = PRODUCT_CATEGORIES.find((entry) => entry.slug === slug)!;
  return { categorySlug: category.slug, categoryName: category.name };
}

type DemoVariantInput = {
  id: string;
  name: string;
  priceGhs: number;
  inStock?: boolean;
  sku?: string;
  packSize?: string;
  image?: string;
};

type DemoProductInput = Omit<
  CatalogueProduct,
  "variants" | "priceGhs" | "priceLabel" | "inStock"
> & {
  variants: DemoVariantInput[];
};

function buildVariant(input: DemoVariantInput): CatalogueProductVariant {
  return {
    id: input.id,
    name: input.name,
    priceGhs: input.priceGhs,
    priceLabel: formatGhs(input.priceGhs),
    inStock: input.inStock ?? true,
    sku: input.sku,
    packSize: input.packSize,
    image: input.image,
  };
}

/** Derive product-level price/stock from variants for filters and cards. */
function buildProduct(input: DemoProductInput): CatalogueProduct {
  const variants = input.variants.map(buildVariant);
  if (variants.length === 0) {
    throw new Error(`Demo product ${input.id} must have at least one variant`);
  }

  const starting = Math.min(...variants.map((variant) => variant.priceGhs));
  const anyInStock = variants.some((variant) => variant.inStock);

  return {
    ...input,
    variants,
    priceGhs: starting,
    priceLabel: formatGhs(starting),
    inStock: anyInStock,
  };
}

/**
 * 26 demo catalogue SKUs mapped to the 13 approved product categories.
 * Soft Drinks and Sodas stay separate. Imagery is local under
 * public/assets/products (see ATTRIBUTION.md). Do not treat names/prices as
 * confirmed inventory.
 */
export const DEMO_PRODUCTS: CatalogueProduct[] = [
  // —— Beers & Cidars ——
  buildProduct({
    id: "demo-heineken",
    name: "Heineken Lager",
    slug: "heineken-lager",
    image: "/assets/products/catalogue/heineken-packshot.jpg",
    brand: "Heineken",
    ...productCategory("beers-cidars"),
    rating: 4,
    popularity: 95,
    createdAt: "2026-07-22T10:00:00.000Z",
    description:
      "Demo Heineken lager for beer browsing. Illustrative Ghana retail estimate — not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-heineken-single",
        name: "330ml bottle",
        priceGhs: 12,
        sku: "DEMO-HEI-330",
        packSize: "330ml",
      },
      {
        id: "demo-heineken-6",
        name: "6-pack bottles",
        priceGhs: 65,
        sku: "DEMO-HEI-6",
        packSize: "6-pack",
      },
      {
        id: "demo-heineken-24",
        name: "24-pack case",
        priceGhs: 230,
        sku: "DEMO-HEI-24",
        packSize: "24-pack",
      },
    ],
  }),
  buildProduct({
    id: "demo-beer-cans",
    name: "Club Premium Lager",
    slug: "club-premium-lager",
    image: "/assets/products/catalogue/club-lager.jpg",
    brand: "Club",
    ...productCategory("beers-cidars"),
    rating: 4,
    popularity: 94,
    createdAt: "2026-11-08T10:00:00.000Z",
    description:
      "NEW mock product — Ghana Club Premium Lager. Illustrative Accra retail estimate (GHS), not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-beer-cans-6",
        name: "330ml bottle",
        priceGhs: 14,
        sku: "DEMO-CLUB-330",
        packSize: "330ml",
      },
      {
        id: "demo-beer-cans-12",
        name: "12-pack bottles",
        priceGhs: 150,
        sku: "DEMO-CLUB-12",
        packSize: "12-pack",
      },
    ],
  }),
  // —— Soft Drinks (kept separate from Sodas) ——
  buildProduct({
    id: "demo-soft-cans",
    name: "Lucozade Energy Original",
    slug: "lucozade-energy",
    image: "/assets/products/catalogue/lucozade-original.jpg",
    brand: "Lucozade",
    ...productCategory("soft-drinks"),
    rating: 4,
    popularity: 86,
    createdAt: "2026-11-05T10:00:00.000Z",
    description:
      "NEW mock product — Lucozade Energy Original soft drink (not a cola soda). Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-soft-cans-6",
        name: "380ml bottle",
        priceGhs: 18,
        sku: "DEMO-LUC-380",
        packSize: "380ml",
      },
      {
        id: "demo-soft-cans-12",
        name: "12-pack bottles",
        priceGhs: 195,
        sku: "DEMO-LUC-12",
        packSize: "12-pack",
      },
    ],
  }),
  buildProduct({
    id: "demo-vimto",
    name: "Vimto Sparkling",
    slug: "vimto-sparkling",
    image: "/assets/products/catalogue/vimto-can.jpg",
    brand: "Vimto",
    ...productCategory("soft-drinks"),
    rating: 4,
    popularity: 74,
    createdAt: "2026-10-20T10:00:00.000Z",
    description:
      "NEW mock product — Vimto Sparkling soft drink. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-vimto-can",
        name: "330ml can",
        priceGhs: 12,
        sku: "DEMO-VIM-330",
        packSize: "330ml",
      },
      {
        id: "demo-vimto-6",
        name: "6-pack cans",
        priceGhs: 65,
        sku: "DEMO-VIM-6",
        packSize: "6-pack",
      },
    ],
  }),

  // —— Malts ——
  buildProduct({
    id: "demo-malta-guinness",
    name: "Malta Guinness",
    slug: "malta-guinness",
    image: "/assets/products/catalogue/malta-guinness.jpg",
    brand: "Guinness",
    ...productCategory("malts"),
    rating: 5,
    popularity: 93,
    createdAt: "2026-09-18T10:00:00.000Z",
    description:
      "NEW mock product — non-alcoholic Malta Guinness malt drink. Illustrative Melcom/Jumia-range GHS estimate (~₵10/330ml), not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-malta-guinness-330",
        name: "330ml PET",
        priceGhs: 10,
        sku: "DEMO-MG-330",
        packSize: "330ml",
      },
      {
        id: "demo-malta-guinness-6",
        name: "6-pack PET",
        priceGhs: 55,
        sku: "DEMO-MG-6",
        packSize: "6-pack",
      },
    ],
  }),
  buildProduct({
    id: "demo-vitamalt",
    name: "Vitamalt Classic",
    slug: "vitamalt-classic",
    image: "/assets/products/catalogue/vitamalt.jpg",
    brand: "Vitamalt",
    ...productCategory("malts"),
    rating: 4,
    popularity: 81,
    createdAt: "2026-10-05T10:00:00.000Z",
    description:
      "NEW mock product — Vitamalt non-alcoholic malt drink. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-vitamalt-330",
        name: "330ml bottle",
        priceGhs: 11,
        sku: "DEMO-VIT-330",
        packSize: "330ml",
      },
      {
        id: "demo-vitamalt-6",
        name: "6-pack bottles",
        priceGhs: 60,
        sku: "DEMO-VIT-6",
        packSize: "6-pack",
      },
    ],
  }),

  // —— Water ——
  buildProduct({
    id: "demo-verna",
    name: "Verna Natural Mineral Water",
    slug: "verna-mineral-water",
    image: "/assets/products/catalogue/verna-water.jpg",
    brand: "Verna",
    ...productCategory("water"),
    rating: 4,
    popularity: 88,
    createdAt: "2026-08-28T10:00:00.000Z",
    description:
      "NEW mock product — Verna Natural Mineral Water (Ghana). Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-verna-500",
        name: "500ml bottle",
        priceGhs: 5,
        sku: "DEMO-VER-500",
        packSize: "500ml",
      },
      {
        id: "demo-verna-1500",
        name: "1.5L bottle",
        priceGhs: 8,
        sku: "DEMO-VER-1500",
        packSize: "1.5L",
      },
      {
        id: "demo-verna-pack-12",
        name: "12 × 500ml",
        priceGhs: 50,
        sku: "DEMO-VER-12",
        packSize: "12-pack",
      },
    ],
  }),
  buildProduct({
    id: "demo-bel-aqua",
    name: "Bel-Aqua Mineral Water",
    slug: "bel-aqua-mineral-water",
    image: "/assets/products/catalogue/bel-aqua.jpg",
    brand: "Bel-Aqua",
    ...productCategory("water"),
    rating: 4,
    popularity: 85,
    createdAt: "2026-09-02T10:00:00.000Z",
    description:
      "NEW mock product — Bel-Aqua mineral water, widely stocked in Ghana. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-bel-aqua-500",
        name: "500ml bottle",
        priceGhs: 4,
        sku: "DEMO-BEL-500",
        packSize: "500ml",
      },
      {
        id: "demo-bel-aqua-1500",
        name: "1.5L bottle",
        priceGhs: 7,
        sku: "DEMO-BEL-1500",
        packSize: "1.5L",
      },
    ],
  }),

  // —— Juices ——
  buildProduct({
    id: "demo-capri-sun",
    name: "Capri-Sun Multivitamin",
    slug: "capri-sun-multivitamin",
    image: "/assets/products/catalogue/capri-sun.jpg",
    brand: "Capri-Sun",
    ...productCategory("juices"),
    rating: 4,
    popularity: 80,
    createdAt: "2026-10-22T10:00:00.000Z",
    description:
      "NEW mock product — Capri-Sun Multivitamin juice drink pouches. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-capri-sun-single",
        name: "200ml pouch",
        priceGhs: 8,
        sku: "DEMO-CS-200",
        packSize: "200ml",
      },
      {
        id: "demo-capri-sun-10",
        name: "10-pouch pack",
        priceGhs: 70,
        sku: "DEMO-CS-10",
        packSize: "10-pack",
      },
    ],
  }),
  buildProduct({
    id: "demo-ribena",
    name: "Ribena Blackcurrant",
    slug: "ribena-blackcurrant",
    image: "/assets/products/catalogue/ribena.jpg",
    brand: "Ribena",
    ...productCategory("juices"),
    rating: 4,
    popularity: 76,
    createdAt: "2026-11-01T10:00:00.000Z",
    description:
      "NEW mock product — Ribena blackcurrant juice drink. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-ribena-500",
        name: "500ml bottle",
        priceGhs: 28,
        sku: "DEMO-RIB-500",
        packSize: "500ml",
      },
      {
        id: "demo-ribena-1l",
        name: "1L bottle",
        priceGhs: 45,
        sku: "DEMO-RIB-1L",
        packSize: "1L",
      },
    ],
  }),

  // —— Sodas (kept separate from Soft Drinks) ——
  buildProduct({
    id: "demo-coca-cola-pack",
    name: "Coca-Cola Classic",
    slug: "coca-cola-classic",
    image: "/assets/products/catalogue/coca-cola-packshot.jpg",
    brand: "Coca-Cola",
    ...productCategory("sodas"),
    rating: 4,
    popularity: 98,
    createdAt: "2026-08-18T10:00:00.000Z",
    description:
      "Demo Coca-Cola Classic soda. Illustrative Jumia-range GHS estimate (~₵65/6-pack cans), not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-coca-cola-330-6",
        name: "6 × 330ml cans",
        priceGhs: 65,
        sku: "DEMO-CC-6C",
        packSize: "6-pack",
        image: "/assets/products/catalogue/coca-cola-packshot.jpg",
      },
      {
        id: "demo-coca-cola-500",
        name: "500ml bottle",
        priceGhs: 10,
        sku: "DEMO-CC-500",
        packSize: "500ml",
      },
      {
        id: "demo-coca-cola-1250",
        name: "1.25L bottle",
        priceGhs: 16,
        sku: "DEMO-CC-1250",
        packSize: "1.25L",
      },
      {
        id: "demo-coca-cola-24",
        name: "24-can case",
        priceGhs: 230,
        sku: "DEMO-CC-24C",
        packSize: "24-pack",
        inStock: false,
      },
    ],
  }),
  buildProduct({
    id: "demo-cola-bottle",
    name: "Coca-Cola Contour Bottle",
    slug: "coca-cola-bottle",
    image: "/assets/products/catalogue/coca-cola-bottle.jpg",
    brand: "Coca-Cola",
    ...productCategory("sodas"),
    rating: 4,
    popularity: 88,
    createdAt: "2026-09-28T10:00:00.000Z",
    description:
      "Demo glass-contour Coca-Cola soda bottle. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-cola-bottle-single",
        name: "330ml glass",
        priceGhs: 12,
        sku: "DEMO-CC-GLASS",
        packSize: "330ml",
      },
      {
        id: "demo-cola-bottle-6",
        name: "6 × glass bottles",
        priceGhs: 65,
        sku: "DEMO-CC-GLASS-6",
        packSize: "6-pack",
      },
    ],
  }),
  buildProduct({
    id: "demo-orange-soda",
    name: "Fanta Orange",
    slug: "fanta-orange",
    image: "/assets/products/catalogue/fanta-orange-bottle.jpg",
    brand: "Fanta",
    ...productCategory("sodas"),
    rating: 4,
    popularity: 90,
    createdAt: "2026-10-20T10:00:00.000Z",
    description:
      "NEW mock product — Fanta Orange soda (kept separate from Soft Drinks). Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-orange-soda-can",
        name: "330ml glass",
        priceGhs: 10,
        sku: "DEMO-FAN-330",
        packSize: "330ml",
      },
      {
        id: "demo-orange-soda-6",
        name: "6-pack bottles",
        priceGhs: 55,
        sku: "DEMO-FAN-6",
        packSize: "6-pack",
      },
      {
        id: "demo-orange-soda-1l",
        name: "1.5L bottle",
        priceGhs: 16,
        sku: "DEMO-FAN-15L",
        packSize: "1.5L",
      },
    ],
  }),

  // —— Ice Creams ——
  buildProduct({
    id: "demo-party-platter",
    name: "FanYogo Frozen Yoghurt",
    slug: "fanyogo",
    image: "/assets/products/catalogue/fanyogo.jpg",
    brand: "Fan Milk",
    ...productCategory("ice-creams"),
    rating: 5,
    popularity: 92,
    createdAt: "2026-09-20T10:00:00.000Z",
    description:
      "NEW mock product — FanYogo frozen yoghurt from Fan Milk Ghana. Illustrative street/retail GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-party-platter-sm",
        name: "Single sachet",
        priceGhs: 5,
        sku: "DEMO-FY-1",
        packSize: "1 sachet",
      },
      {
        id: "demo-party-platter-md",
        name: "Pack of 10",
        priceGhs: 45,
        sku: "DEMO-FY-10",
        packSize: "10 sachets",
      },
      {
        id: "demo-party-platter-lg",
        name: "Pack of 20",
        priceGhs: 85,
        sku: "DEMO-FY-20",
        packSize: "20 sachets",
      },
    ],
  }),
  buildProduct({
    id: "demo-magnum",
    name: "Magnum Classic",
    slug: "magnum-classic",
    image: "/assets/products/catalogue/magnum-classic.jpg",
    brand: "Magnum",
    ...productCategory("ice-creams"),
    rating: 5,
    popularity: 84,
    createdAt: "2026-11-06T10:00:00.000Z",
    description:
      "NEW mock product — Magnum Classic ice cream stick. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: false,
    variants: [
      {
        id: "demo-magnum-single",
        name: "Single stick",
        priceGhs: 18,
        sku: "DEMO-MAG-1",
        packSize: "1 stick",
      },
      {
        id: "demo-magnum-4",
        name: "Box of 4",
        priceGhs: 65,
        sku: "DEMO-MAG-4",
        packSize: "4-pack",
      },
    ],
  }),

  // —— Whisky ——
  buildProduct({
    id: "demo-whiskey",
    name: "Johnnie Walker Black Label",
    slug: "johnnie-walker-black",
    image: "/assets/products/catalogue/whiskey-packshot.jpg",
    brand: "Johnnie Walker",
    ...productCategory("whisky"),
    rating: 5,
    popularity: 94,
    createdAt: "2026-08-12T10:00:00.000Z",
    description:
      "NEW mock product — Johnnie Walker Black Label blended Scotch. Illustrative Accra liquor-shop GHS estimate (varies widely by outlet), not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-whiskey-750",
        name: "750ml",
        priceGhs: 520,
        sku: "DEMO-JWB-750",
        packSize: "750ml",
      },
      {
        id: "demo-whiskey-1l",
        name: "1L",
        priceGhs: 650,
        sku: "DEMO-JWB-1L",
        packSize: "1L",
      },
    ],
  }),
  // —— Wine & Sparkling Wine ——
  buildProduct({
    id: "demo-sparkling-prestige",
    name: "Moët & Chandon Impérial Brut",
    slug: "moet-chandon-imperial",
    image: "/assets/products/catalogue/moet-imperial.jpg",
    brand: "Moët & Chandon",
    ...productCategory("wine-sparkling-wine"),
    rating: 5,
    popularity: 96,
    createdAt: "2026-09-12T10:00:00.000Z",
    description:
      "NEW mock product — Moët & Chandon Impérial Brut champagne. Illustrative premium Accra GHS estimate, not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-sparkling-prestige-750",
        name: "750ml bottle",
        priceGhs: 980,
        sku: "DEMO-MOET-750",
        packSize: "750ml",
      },
      {
        id: "demo-sparkling-prestige-magnum",
        name: "1.5L magnum",
        priceGhs: 1850,
        sku: "DEMO-MOET-1500",
        packSize: "1.5L",
      },
    ],
  }),
  buildProduct({
    id: "demo-red-wine",
    name: "Four Cousins Natural Sweet Red",
    slug: "four-cousins-red",
    image: "/assets/products/catalogue/red-wine.jpg",
    brand: "Four Cousins",
    ...productCategory("wine-sparkling-wine"),
    rating: 4,
    popularity: 82,
    createdAt: "2026-09-15T10:00:00.000Z",
    description:
      "NEW mock product — Four Cousins Natural Sweet Red, a common South African wine on Ghana shelves. Illustrative GHS estimate, not client-approved pricing. Photo is a red-wine lifestyle shot (brand bottle photo unavailable).",
    ageRestricted: true,
    variants: [
      {
        id: "demo-red-wine-750",
        name: "750ml bottle",
        priceGhs: 85,
        sku: "DEMO-FC-750",
        packSize: "750ml",
      },
      {
        id: "demo-red-wine-case",
        name: "1.5L bottle",
        priceGhs: 120,
        sku: "DEMO-FC-1500",
        packSize: "1.5L",
      },
    ],
  }),

  // —— Vodka & Gin ——
  buildProduct({
    id: "demo-absolut",
    name: "Absolut Vodka Original",
    slug: "absolut-vodka",
    image: "/assets/products/catalogue/absolut-packshot.jpg",
    brand: "Absolut",
    ...productCategory("vodka-gin"),
    rating: 4,
    popularity: 91,
    createdAt: "2026-08-04T10:00:00.000Z",
    description:
      "Demo Absolut Original vodka. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-absolut-750",
        name: "750ml",
        priceGhs: 220,
        sku: "DEMO-ABS-750",
        packSize: "750ml",
      },
      {
        id: "demo-absolut-1l",
        name: "1L",
        priceGhs: 270,
        sku: "DEMO-ABS-1L",
        packSize: "1L",
      },
    ],
  }),
  buildProduct({
    id: "demo-smirnoff",
    name: "Smirnoff No. 21",
    slug: "smirnoff-no-21",
    image: "/assets/products/catalogue/smirnoff-packshot.jpg",
    brand: "Smirnoff",
    ...productCategory("vodka-gin"),
    rating: 4,
    popularity: 89,
    createdAt: "2026-09-01T10:00:00.000Z",
    description:
      "Demo Smirnoff No. 21 vodka. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-smirnoff-375",
        name: "375ml",
        priceGhs: 70,
        sku: "DEMO-SMI-375",
        packSize: "375ml",
      },
      {
        id: "demo-smirnoff-750",
        name: "750ml",
        priceGhs: 120,
        sku: "DEMO-SMI-750",
        packSize: "750ml",
      },
      {
        id: "demo-smirnoff-1l",
        name: "1L",
        priceGhs: 150,
        sku: "DEMO-SMI-1L",
        packSize: "1L",
      },
    ],
  }),
  buildProduct({
    id: "demo-gin",
    name: "Gordon's London Dry Gin",
    slug: "gordons-london-dry",
    image: "/assets/products/catalogue/gordons-gin.jpg",
    brand: "Gordon's",
    ...productCategory("vodka-gin"),
    rating: 4,
    popularity: 83,
    createdAt: "2026-11-09T10:00:00.000Z",
    description:
      "NEW mock product — Gordon's London Dry Gin. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-gin-700",
        name: "750ml",
        priceGhs: 180,
        sku: "DEMO-GOR-750",
        packSize: "750ml",
      },
      {
        id: "demo-gin-1l",
        name: "1L",
        priceGhs: 220,
        sku: "DEMO-GOR-1L",
        packSize: "1L",
      },
    ],
  }),

  // —— Cognac, Brandy & Rum ——
  buildProduct({
    id: "demo-hennessy",
    name: "Hennessy V.S",
    slug: "hennessy-vs",
    image: "/assets/products/catalogue/hennessy-vs.jpg",
    brand: "Hennessy",
    ...productCategory("cognac-brandy-rum"),
    rating: 5,
    popularity: 97,
    createdAt: "2026-08-30T10:00:00.000Z",
    description:
      "NEW mock product — Hennessy Very Special cognac. Illustrative Accra liquor e-commerce range (~₵500–700 / 70cl), not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-hennessy-70",
        name: "70cl",
        priceGhs: 580,
        sku: "DEMO-HEN-70",
        packSize: "70cl",
      },
      {
        id: "demo-hennessy-1l",
        name: "1L",
        priceGhs: 750,
        sku: "DEMO-HEN-1L",
        packSize: "1L",
      },
    ],
  }),
  buildProduct({
    id: "demo-captain-morgan",
    name: "Captain Morgan Spiced Gold",
    slug: "captain-morgan-spiced-gold",
    image: "/assets/products/catalogue/captain-morgan.jpg",
    brand: "Captain Morgan",
    ...productCategory("cognac-brandy-rum"),
    rating: 4,
    popularity: 79,
    createdAt: "2026-10-15T10:00:00.000Z",
    description:
      "NEW mock product — Captain Morgan Spiced Gold rum. Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-captain-morgan-750",
        name: "750ml",
        priceGhs: 210,
        sku: "DEMO-CM-750",
        packSize: "750ml",
      },
      {
        id: "demo-captain-morgan-1l",
        name: "1L",
        priceGhs: 255,
        sku: "DEMO-CM-1L",
        packSize: "1L",
      },
    ],
  }),

  // —— Bitters & Liquers ——
  buildProduct({
    id: "demo-baileys",
    name: "Baileys Original Irish Cream",
    slug: "baileys-original",
    image: "/assets/products/catalogue/baileys-original.jpg",
    brand: "Baileys",
    ...productCategory("bitters-liquers"),
    rating: 5,
    popularity: 85,
    createdAt: "2026-09-25T10:00:00.000Z",
    description:
      "NEW mock product — Baileys Original Irish Cream liqueur. Illustrative Accra retail GHS estimate, not client-approved pricing. (Alomo Bitters preferred for Ghana but no freely licensed bottle photo was available.)",
    ageRestricted: true,
    variants: [
      {
        id: "demo-baileys-750",
        name: "750ml",
        priceGhs: 280,
        sku: "DEMO-BAI-750",
        packSize: "750ml",
      },
      {
        id: "demo-baileys-1l",
        name: "1L",
        priceGhs: 340,
        sku: "DEMO-BAI-1L",
        packSize: "1L",
      },
    ],
  }),
  buildProduct({
    id: "demo-jagermeister",
    name: "Jägermeister",
    slug: "jagermeister",
    image: "/assets/products/catalogue/jagermeister.jpg",
    brand: "Jägermeister",
    ...productCategory("bitters-liquers"),
    rating: 4,
    popularity: 77,
    createdAt: "2026-11-03T10:00:00.000Z",
    description:
      "NEW mock product — Jägermeister herbal liqueur / bitters. Illustrative GHS estimate, not client-approved pricing. Placeholder for Ghana bitters brands pending licensed photography.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-jagermeister-700",
        name: "700ml",
        priceGhs: 260,
        sku: "DEMO-JAG-700",
        packSize: "700ml",
      },
      {
        id: "demo-jagermeister-1l",
        name: "1L",
        priceGhs: 310,
        sku: "DEMO-JAG-1L",
        packSize: "1L",
      },
    ],
  }),

  // —— Tequila ——
  buildProduct({
    id: "demo-sex-on-beach",
    name: "José Cuervo Especial Gold",
    slug: "jose-cuervo-especial",
    image: "/assets/products/catalogue/jose-cuervo.jpg",
    brand: "José Cuervo",
    ...productCategory("tequila"),
    rating: 4,
    popularity: 86,
    createdAt: "2026-08-30T10:00:00.000Z",
    description:
      "NEW mock product — José Cuervo Especial Gold tequila (bottle, not a cocktail serve). Illustrative GHS estimate, not client-approved pricing.",
    ageRestricted: true,
    variants: [
      {
        id: "demo-sex-on-beach-single",
        name: "750ml",
        priceGhs: 320,
        sku: "DEMO-JC-750",
        packSize: "750ml",
      },
      {
        id: "demo-sex-on-beach-pitcher",
        name: "1L",
        priceGhs: 390,
        sku: "DEMO-JC-1L",
        packSize: "1L",
      },
    ],
  }),
];
