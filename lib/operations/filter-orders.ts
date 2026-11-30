import { OPERATIONS_ORDERS_PAGE_SIZE } from "@/lib/data/operations-orders";
import {
  isOrderInHistory,
  isOrderInReviewQueue,
} from "@/lib/orders/order-transitions";
import type {
  OperationsOrder,
  OperationsOrderFilters,
} from "@/types/operations-orders";

export function filterOperationsOrders(
  orders: OperationsOrder[],
  filters: OperationsOrderFilters,
): OperationsOrder[] {
  const query = filters.search.trim().toLowerCase();

  return orders.filter((order) => {
    if (filters.status !== "all" && order.status !== filters.status) {
      return false;
    }
    if (!query) return true;

    return (
      order.reference.toLowerCase().includes(query) ||
      order.customer.name.toLowerCase().includes(query) ||
      (order.customer.email?.toLowerCase().includes(query) ?? false) ||
      order.customer.phone.toLowerCase().includes(query) ||
      order.address.city.toLowerCase().includes(query) ||
      order.address.area.toLowerCase().includes(query) ||
      order.payment.reference.toLowerCase().includes(query)
    );
  });
}

export function filterOrdersForReviewQueue(
  orders: OperationsOrder[],
): OperationsOrder[] {
  return orders.filter((order) => isOrderInReviewQueue(order.status));
}

export function filterOrdersForHistory(
  orders: OperationsOrder[],
): OperationsOrder[] {
  return orders.filter((order) => isOrderInHistory(order.status));
}

export function paginateOperationsOrders(
  orders: OperationsOrder[],
  page: number,
  pageSize: number = OPERATIONS_ORDERS_PAGE_SIZE,
): {
  items: OperationsOrder[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
} {
  const totalItems = orders.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: orders.slice(start, start + pageSize),
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
  };
}
