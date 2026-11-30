/**
 * Enrich raw inventory levels with threshold + alert status for Ops UI.
 */
import {
  deriveInventoryAlertStatus,
  isInventoryAttentionRequired,
  resolveInventoryThreshold,
} from "@/lib/data/operations-inventory";
import type {
  OperationsInventoryLevel,
  OperationsInventoryRow,
} from "@/types/operations-inventory";

export function toInventoryRow(
  level: OperationsInventoryLevel,
): OperationsInventoryRow {
  const effectiveThreshold = resolveInventoryThreshold(level);
  const alertStatus = deriveInventoryAlertStatus(
    level.quantityAvailable,
    effectiveThreshold,
  );

  return {
    ...level,
    effectiveThreshold,
    alertStatus,
    attentionRequired: isInventoryAttentionRequired(
      level.quantityAvailable,
      effectiveThreshold,
    ),
  };
}

export function toInventoryRows(
  levels: OperationsInventoryLevel[],
): OperationsInventoryRow[] {
  return levels
    .map(toInventoryRow)
    .sort((a, b) => {
      // Attention-required first, then name.
      if (a.attentionRequired !== b.attentionRequired) {
        return a.attentionRequired ? -1 : 1;
      }
      const byName = a.productName.localeCompare(b.productName);
      if (byName !== 0) return byName;
      return a.variantName.localeCompare(b.variantName);
    });
}

export function summarizeInventoryRows(rows: OperationsInventoryRow[]) {
  return {
    total: rows.length,
    low: rows.filter((row) => row.alertStatus === "low").length,
    critical: rows.filter((row) => row.alertStatus === "critical").length,
    outOfStock: rows.filter((row) => row.alertStatus === "out_of_stock")
      .length,
    attentionRequired: rows.filter((row) => row.attentionRequired).length,
  };
}
