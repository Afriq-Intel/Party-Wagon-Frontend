import { OPERATIONS_INVENTORY_PAGE_SIZE } from "@/lib/data/operations-inventory";
import type {
  OperationsInventoryFilters,
  OperationsInventoryRow,
} from "@/types/operations-inventory";

export function filterOperationsInventory(
  rows: OperationsInventoryRow[],
  filters: OperationsInventoryFilters,
): OperationsInventoryRow[] {
  const query = filters.search.trim().toLowerCase();

  return rows.filter((row) => {
    if (filters.status === "attention") {
      if (!row.attentionRequired) return false;
    } else if (filters.status !== "all" && row.alertStatus !== filters.status) {
      return false;
    }

    if (!query) return true;

    return (
      row.productName.toLowerCase().includes(query) ||
      row.variantName.toLowerCase().includes(query) ||
      row.sku.toLowerCase().includes(query) ||
      row.productId.toLowerCase().includes(query) ||
      row.variantId.toLowerCase().includes(query)
    );
  });
}

export function paginateOperationsInventory(
  rows: OperationsInventoryRow[],
  page: number,
  pageSize: number = OPERATIONS_INVENTORY_PAGE_SIZE,
): {
  items: OperationsInventoryRow[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
} {
  const totalItems = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: rows.slice(start, start + pageSize),
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
  };
}
