"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import {
  getOrdersSnapshot,
  subscribeOrdersStore,
} from "@/lib/orders/order-mock-store";
import type { OperationsOrder } from "@/types/operations-orders";

/**
 * Customer order history hook.
 *
 * Subscribes to the shared operations order store (the same store the Ops
 * workspace and mock checkout write to) and returns only the orders that
 * belong to the authenticated customer, matched by email
 * (case-insensitive) or phone. Newest first.
 *
 * When the signed-in customer has no live orders the hook returns an
 * empty list — callers can fall back to demo data separately.
 */
export function useCustomerOrders(): {
  orders: OperationsOrder[];
  ready: boolean;
} {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OperationsOrder[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOrders(getOrdersSnapshot());
    setReady(true);
    return subscribeOrdersStore(() => {
      setOrders(getOrdersSnapshot());
    });
  }, []);

  return useMemo(() => {
    if (!user) {
      return { orders: [], ready };
    }

    const email = user.email.trim().toLowerCase();
    const phone = user.phone.trim();

    const filtered = orders.filter((order) => {
      const orderEmail = order.customer.email?.trim().toLowerCase() ?? "";
      const orderPhone = order.customer.phone.trim();
      const emailMatch =
        email.length > 0 && orderEmail.length > 0 && orderEmail === email;
      const phoneMatch =
        phone.length > 0 && orderPhone.length > 0 && orderPhone === phone;
      return emailMatch || phoneMatch;
    });

    const sorted = [...filtered].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );

    return { orders: sorted, ready };
  }, [orders, user, ready]);
}
