/**
 * MOCK DATA — Ops inventory levels for stock tracking + order review checks.
 * Not live warehouse records. Catalogue variants are seeded so checkout-created
 * orders resolve; seeded Ops order IDs map to catalogue keys where they match.
 */
import { DEMO_PRODUCTS } from "@/lib/data/catalogue-demo";
import type {
  OperationsInventoryAlertStatus,
  OperationsInventoryIdAlias,
  OperationsInventoryLevel,
  OperationsInventoryStockStatus,
} from "@/types/operations-inventory";

export const OPERATIONS_INVENTORY_STORAGE_KEY =
  "party-wagon-operations-inventory-v1";

/** Default alert threshold = 10% of configured target/max stock. */
export const OPERATIONS_INVENTORY_DEFAULT_THRESHOLD_RATIO = 0.1;

export const OPERATIONS_INVENTORY_PAGE_SIZE = 10;

/** Explicit seed-order → catalogue inventory key mappings. */
export const OPERATIONS_INVENTORY_ID_ALIASES: OperationsInventoryIdAlias[] = [
  {
    fromProductId: "prod-coca-cola-classic",
    fromVariantId: "var-coke-pack-24",
    toProductId: "demo-coca-cola-pack",
    toVariantId: "demo-coca-cola-24",
  },
  {
    fromProductId: "prod-celebration-grazing",
    fromVariantId: "var-platter-large",
    toProductId: "demo-party-platter",
    toVariantId: "demo-party-platter-lg",
  },
  {
    fromProductId: "prod-absolut-vodka",
    fromVariantId: "var-absolut-750",
    toProductId: "demo-absolut",
    toVariantId: "demo-absolut-750",
  },
  {
    fromProductId: "prod-mixed-soft",
    fromVariantId: "var-mixed-pack",
    toProductId: "demo-soft-cans",
    toVariantId: "demo-soft-cans-12",
  },
  {
    fromProductId: "prod-oak-reserve",
    fromVariantId: "var-whiskey-750",
    toProductId: "demo-whiskey",
    toVariantId: "demo-whiskey-750",
  },
  {
    fromProductId: "prod-party-beer",
    fromVariantId: "var-beer-pack-24",
    toProductId: "demo-beer-cans",
    toVariantId: "demo-beer-cans-12",
  },
];

/**
 * Seed-order variants with no clean catalogue equivalent.
 * Stored as their own inventory rows (not aliases).
 */
const SEED_ONLY_INVENTORY: Array<{
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  sku: string;
  quantityAvailable: number;
  targetStock: number;
  stockThreshold: number | null;
}> = [
  {
    productId: "prod-heineken-lager",
    variantId: "var-heineken-pack-12",
    productName: "Heineken Lager",
    variantName: "12 × 330ml",
    sku: "SEED-HEINEKEN-12",
    // Below PW0208 ordered qty (6) so review shows an intentional shortage.
    quantityAvailable: 4,
    targetStock: 50,
    // Explicit per-SKU threshold (also ≈ 10% of 50).
    stockThreshold: 5,
  },
];

/** Override catalogue defaults for clearer Ops inventory / review demos. */
const CATALOGUE_QTY_OVERRIDES: Record<string, number> = {
  "demo-coca-cola-pack::demo-coca-cola-24": 0,
  "demo-soft-cans::demo-soft-cans-12": 2,
  "demo-absolut::demo-absolut-750": 18,
  "demo-party-platter::demo-party-platter-lg": 8,
  "demo-whiskey::demo-whiskey-750": 0,
  "demo-beer-cans::demo-beer-cans-12": 20,
};

/** Optional target/max overrides (default target is 100). */
const CATALOGUE_TARGET_OVERRIDES: Record<string, number> = {
  "demo-coca-cola-pack::demo-coca-cola-24": 80,
  "demo-soft-cans::demo-soft-cans-12": 60,
  "demo-party-platter::demo-party-platter-lg": 40,
  "demo-whiskey::demo-whiskey-750": 30,
  "demo-absolut::demo-absolut-750": 50,
  "demo-beer-cans::demo-beer-cans-12": 100,
};

/**
 * Optional explicit thresholds. When omitted, Ops uses 10% of targetStock.
 * Keys are productId::variantId.
 */
const CATALOGUE_THRESHOLD_OVERRIDES: Record<string, number> = {
  // Soft cans: keep a higher attention bar for the demo shortage line.
  "demo-soft-cans::demo-soft-cans-12": 8,
};

export function inventoryLineKey(
  productId: string,
  variantId: string,
): string {
  return `${productId}::${variantId}`;
}

export function operationsInventoryStockStatusLabel(
  status: OperationsInventoryStockStatus,
): string {
  switch (status) {
    case "available":
      return "Available";
    case "insufficient":
      return "Insufficient";
    case "unknown":
      return "Unknown";
    default:
      return status;
  }
}

export function operationsInventoryAlertStatusLabel(
  status: OperationsInventoryAlertStatus,
): string {
  switch (status) {
    case "healthy":
      return "Healthy";
    case "low":
      return "Low stock";
    case "critical":
      return "Critical";
    case "out_of_stock":
      return "Out of stock";
    default:
      return status;
  }
}

/**
 * Effective alert threshold for a SKU.
 * Uses the stored per-product threshold when set; otherwise 10% of targetStock
 * (rounded up, minimum 1).
 */
export function resolveInventoryThreshold(
  level: Pick<OperationsInventoryLevel, "targetStock" | "stockThreshold">,
): number {
  if (
    typeof level.stockThreshold === "number" &&
    Number.isFinite(level.stockThreshold) &&
    level.stockThreshold >= 0
  ) {
    return Math.max(0, Math.floor(level.stockThreshold));
  }

  const target = Math.max(0, level.targetStock);
  return Math.max(
    1,
    Math.ceil(target * OPERATIONS_INVENTORY_DEFAULT_THRESHOLD_RATIO),
  );
}

/**
 * Alert band for Ops inventory cards / filters.
 * Attention Required = quantityAvailable <= effective threshold
 * (covers low, critical, and out of stock).
 */
export function deriveInventoryAlertStatus(
  quantityAvailable: number,
  effectiveThreshold: number,
): OperationsInventoryAlertStatus {
  const qty = Math.max(0, quantityAvailable);
  const threshold = Math.max(0, effectiveThreshold);

  if (qty === 0) return "out_of_stock";
  if (qty > threshold) return "healthy";

  const criticalCeiling = Math.max(1, Math.ceil(threshold * 0.5));
  if (qty <= criticalCeiling) return "critical";
  return "low";
}

export function isInventoryAttentionRequired(
  quantityAvailable: number,
  effectiveThreshold: number,
): boolean {
  return Math.max(0, quantityAvailable) <= Math.max(0, effectiveThreshold);
}

export function cloneInventoryLevel(
  level: OperationsInventoryLevel,
): OperationsInventoryLevel {
  return { ...level };
}

export function resolveInventoryAlias(
  productId: string,
  variantId: string,
): { productId: string; variantId: string } {
  const alias = OPERATIONS_INVENTORY_ID_ALIASES.find(
    (entry) =>
      entry.fromProductId === productId && entry.fromVariantId === variantId,
  );
  if (!alias) {
    return { productId, variantId };
  }
  return {
    productId: alias.toProductId,
    variantId: alias.toVariantId,
  };
}

function levelId(productId: string, variantId: string): string {
  return `inv-${productId}-${variantId}`.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function buildCatalogueLevels(now: string): OperationsInventoryLevel[] {
  const levels: OperationsInventoryLevel[] = [];

  for (const product of DEMO_PRODUCTS) {
    for (const variant of product.variants) {
      const key = inventoryLineKey(product.id, variant.id);
      const override = CATALOGUE_QTY_OVERRIDES[key];
      const quantityAvailable =
        typeof override === "number"
          ? override
          : variant.inStock === false
            ? 0
            : 24;
      const targetStock = CATALOGUE_TARGET_OVERRIDES[key] ?? 100;
      const thresholdOverride = CATALOGUE_THRESHOLD_OVERRIDES[key];

      levels.push({
        id: levelId(product.id, variant.id),
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        variantName: variant.name,
        sku: variant.sku ?? `SKU-${variant.id}`.toUpperCase(),
        quantityAvailable,
        targetStock,
        stockThreshold:
          typeof thresholdOverride === "number" ? thresholdOverride : null,
        updatedAt: now,
      });
    }
  }

  return levels;
}

function buildSeedOnlyLevels(now: string): OperationsInventoryLevel[] {
  return SEED_ONLY_INVENTORY.map((entry) => ({
    id: levelId(entry.productId, entry.variantId),
    productId: entry.productId,
    variantId: entry.variantId,
    productName: entry.productName,
    variantName: entry.variantName,
    sku: entry.sku,
    quantityAvailable: entry.quantityAvailable,
    targetStock: entry.targetStock,
    stockThreshold: entry.stockThreshold,
    updatedAt: now,
  }));
}

/**
 * Creates the mock inventory dataset.
 * Dedupes by productId+variantId (catalogue first, then seed-only).
 */
export function createMockInventoryLevels(): OperationsInventoryLevel[] {
  const now = new Date().toISOString();
  const byKey = new Map<string, OperationsInventoryLevel>();

  for (const level of [
    ...buildCatalogueLevels(now),
    ...buildSeedOnlyLevels(now),
  ]) {
    byKey.set(inventoryLineKey(level.productId, level.variantId), level);
  }

  return Array.from(byKey.values()).map(cloneInventoryLevel);
}

/**
 * Normalize a persisted or partial level against the current seed shape.
 * Preserves quantityAvailable when present; fills new metadata from seed.
 */
export function normalizeInventoryLevel(
  level: Partial<OperationsInventoryLevel> &
    Pick<OperationsInventoryLevel, "productId" | "variantId">,
  seed?: OperationsInventoryLevel,
): OperationsInventoryLevel {
  const productId = level.productId;
  const variantId = level.variantId;
  const fallbackTarget = seed?.targetStock ?? 100;
  const quantityAvailable =
    typeof level.quantityAvailable === "number"
      ? Math.max(0, level.quantityAvailable)
      : (seed?.quantityAvailable ?? 0);

  return {
    id: level.id || seed?.id || levelId(productId, variantId),
    productId,
    variantId,
    productName:
      (typeof level.productName === "string" && level.productName.trim()) ||
      seed?.productName ||
      "Unknown product",
    variantName:
      (typeof level.variantName === "string" && level.variantName.trim()) ||
      seed?.variantName ||
      "Standard",
    sku:
      (typeof level.sku === "string" && level.sku.trim()) ||
      seed?.sku ||
      `SKU-${variantId}`.toUpperCase(),
    quantityAvailable,
    targetStock:
      typeof level.targetStock === "number" && level.targetStock > 0
        ? Math.floor(level.targetStock)
        : fallbackTarget,
    stockThreshold:
      typeof level.stockThreshold === "number"
        ? Math.max(0, Math.floor(level.stockThreshold))
        : (seed?.stockThreshold ?? null),
    updatedAt:
      (typeof level.updatedAt === "string" && level.updatedAt) ||
      seed?.updatedAt ||
      new Date().toISOString(),
  };
}
