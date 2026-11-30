/**
 * Mock stock lookup helpers for Ops order review.
 * Informational only — does not reserve, deduct, or auto-reject.
 */
import { getInventoryLevel } from "@/lib/inventory/inventory-mock-store";
import type { OperationsOrderLine } from "@/types/operations-orders";
import type {
  OrderLineStockLookup,
  OrderStockSummary,
} from "@/types/operations-inventory";

export function lookupOrderLineStock(
  line: Pick<
    OperationsOrderLine,
    "productId" | "variantId" | "quantity"
  >,
): OrderLineStockLookup {
  const orderedQuantity = Math.max(0, line.quantity);
  const level = getInventoryLevel(line.productId, line.variantId);

  if (!level) {
    return {
      productId: line.productId,
      variantId: line.variantId,
      orderedQuantity,
      resolvedProductId: null,
      resolvedVariantId: null,
      sku: null,
      availableQuantity: null,
      shortfall: orderedQuantity,
      status: "unknown",
    };
  }

  const availableQuantity = Math.max(0, level.quantityAvailable);
  const shortfall = Math.max(0, orderedQuantity - availableQuantity);

  return {
    productId: line.productId,
    variantId: line.variantId,
    orderedQuantity,
    resolvedProductId: level.productId,
    resolvedVariantId: level.variantId,
    sku: level.sku,
    availableQuantity,
    shortfall,
    status: shortfall > 0 ? "insufficient" : "available",
  };
}

export function summarizeOrderStock(
  lines: OperationsOrderLine[],
): OrderStockSummary {
  const lookups = lines.map(lookupOrderLineStock);
  const availableCount = lookups.filter(
    (entry) => entry.status === "available",
  ).length;
  const insufficientCount = lookups.filter(
    (entry) => entry.status === "insufficient",
  ).length;
  const unknownCount = lookups.filter(
    (entry) => entry.status === "unknown",
  ).length;

  return {
    lineCount: lookups.length,
    availableCount,
    insufficientCount,
    unknownCount,
    hasShortages: insufficientCount > 0,
    hasUnknown: unknownCount > 0,
    lines: lookups,
  };
}
