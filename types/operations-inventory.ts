/**
 * Operations mock inventory — frontend-only stock levels for Ops review.
 * Not a finalized backend inventory contract.
 */

/** Order-line stock check against available quantity. */
export type OperationsInventoryStockStatus =
  | "available"
  | "insufficient"
  | "unknown";

/**
 * Ops inventory alert bands for the Inventory & Stock page.
 * Derived from quantity vs effective threshold — not stored separately.
 */
export type OperationsInventoryAlertStatus =
  | "healthy"
  | "low"
  | "critical"
  | "out_of_stock";

export type OperationsInventoryLevel = {
  /** Stable mock inventory row id. */
  id: string;
  productId: string;
  variantId: string;
  /** Display name for Ops inventory list. */
  productName: string;
  /** Variant / pack label. */
  variantName: string;
  sku: string;
  /** Units available for Ops review comparison (mock). */
  quantityAvailable: number;
  /**
   * Configured target / max stock for this SKU.
   * Default alert threshold is 10% of this value when `stockThreshold` is null.
   */
  targetStock: number;
  /**
   * Optional per-SKU alert threshold. When null, Ops uses 10% of `targetStock`
   * (minimum 1).
   */
  stockThreshold: number | null;
  /** ISO datetime of last mock stock update. */
  updatedAt: string;
};

/** Explicit alias from one product/variant pair to a canonical inventory key. */
export type OperationsInventoryIdAlias = {
  fromProductId: string;
  fromVariantId: string;
  toProductId: string;
  toVariantId: string;
};

export type OrderLineStockLookup = {
  productId: string;
  variantId: string;
  orderedQuantity: number;
  /** Canonical inventory ids after alias resolution (when known). */
  resolvedProductId: string | null;
  resolvedVariantId: string | null;
  sku: string | null;
  availableQuantity: number | null;
  shortfall: number;
  status: OperationsInventoryStockStatus;
};

export type OrderStockSummary = {
  lineCount: number;
  availableCount: number;
  insufficientCount: number;
  unknownCount: number;
  hasShortages: boolean;
  hasUnknown: boolean;
  lines: OrderLineStockLookup[];
};

export type OperationsInventoryFilters = {
  search: string;
  status: OperationsInventoryAlertStatus | "all" | "attention";
};

/** Enriched row for Ops inventory UI (level + derived alert fields). */
export type OperationsInventoryRow = OperationsInventoryLevel & {
  effectiveThreshold: number;
  alertStatus: OperationsInventoryAlertStatus;
  attentionRequired: boolean;
};
