/**
 * MOCK DATA — Operations catalogue categories for visual development only.
 * Replace with confirmed Operations category APIs later.
 */
import { PRODUCT_CATEGORIES } from "@/lib/categories/product-categories";
import type {
  OperationsCatalogueCategory,
  OperationsCategoryStatus,
} from "@/types/operations-products";

export const OPERATIONS_CATEGORY_STATUSES: OperationsCategoryStatus[] = [
  "active",
  "inactive",
];

export const OPERATIONS_CATEGORIES_PAGE_SIZE = 8;

export function categoryStatusLabel(status: OperationsCategoryStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "inactive":
      return "Inactive";
  }
}

export function categoryStatusHint(status: OperationsCategoryStatus): string {
  switch (status) {
    case "active":
      return "Visible for product assignment and catalogue browsing";
    case "inactive":
      return "Hidden from new product assignment";
  }
}

export function cloneOperationsCategory(
  category: OperationsCatalogueCategory,
): OperationsCatalogueCategory {
  return { ...category };
}

/** Seeded from the client-approved product categories. */
export function createMockOperationsCategories(): OperationsCatalogueCategory[] {
  return PRODUCT_CATEGORIES.map((category) => ({
    id: category.id,
    name: category.name,
    description: category.description,
    image: category.image,
    status: "active",
    updatedAt: "2026-12-07T09:00:00.000Z",
  }));
}

/** Images available for mock category image selection. */
export const MOCK_CATEGORY_IMAGE_POOL: readonly string[] = [
  ...new Set([
    ...PRODUCT_CATEGORIES.map((category) => category.image),
    "/assets/products/catalogue/moet-chandon.jpg",
    "/assets/products/catalogue/veuve-clicquot.jpg",
    "/assets/products/catalogue/champagne-glasses.jpg",
    "/assets/products/catalogue/prosecco.jpg",
    "/assets/products/catalogue/coca-cola-classic.jpg",
    "/assets/products/catalogue/fanta-orange.jpg",
    "/assets/products/catalogue/soft-drink-cans.jpg",
    "/assets/products/catalogue/espresso-martini.jpg",
    "/assets/products/catalogue/berry-cocktail.jpg",
    "/assets/products/catalogue/cocktail-blue.jpg",
    "/assets/products/catalogue/heineken-bottle.jpg",
    "/assets/products/catalogue/guinness-style.jpg",
    "/assets/products/catalogue/beer-cans.jpg",
    "/assets/products/catalogue/absolut-bottle.jpg",
    "/assets/products/catalogue/smirnoff-alt.jpg",
    "/assets/products/catalogue/finger-foods.jpg",
    "/assets/products/catalogue/chicken-wings.jpg",
    "/assets/products/catalogue/cheese-board.jpg",
    "/assets/products/catalogue/whiskey-bottle.jpg",
    "/assets/products/catalogue/gin-bottle.jpg",
    "/assets/products/catalogue/red-wine.jpg",
    "/assets/products/catalogue/white-wine.jpg",
  ]),
];
