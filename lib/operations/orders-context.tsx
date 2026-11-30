"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  countAwaitingReviewOrders,
  countOrdersByStatus,
  countTotalOrders,
} from "@/lib/data/operations-orders";
import {
  applyOrderReviewDecision,
  getOrderFromStore,
  getOrdersSnapshot,
  subscribeOrdersStore,
} from "@/lib/orders/order-mock-store";
import type {
  OperationsOrder,
  OperationsOrderReviewDecision,
  OperationsOrderReviewDecisionResult,
} from "@/types/operations-orders";

type OperationsOrdersContextValue = {
  orders: OperationsOrder[];
  ready: boolean;
  totalCount: number;
  awaitingReviewCount: number;
  needsAttentionCount: number;
  getOrder: (orderId: string) => OperationsOrder | undefined;
  applyReviewDecision: (
    orderId: string,
    decision: OperationsOrderReviewDecision,
  ) => OperationsOrderReviewDecisionResult | null;
};

const OperationsOrdersContext =
  createContext<OperationsOrdersContextValue | null>(null);

export function OperationsOrdersProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [orders, setOrders] = useState<OperationsOrder[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOrders(getOrdersSnapshot());
    setReady(true);
    return subscribeOrdersStore(() => {
      setOrders(getOrdersSnapshot());
    });
  }, []);

  const getOrder = useCallback((orderId: string) => {
    return getOrderFromStore(orderId);
  }, []);

  const applyReviewDecision = useCallback(
    (
      orderId: string,
      decision: OperationsOrderReviewDecision,
    ): OperationsOrderReviewDecisionResult | null => {
      return applyOrderReviewDecision(orderId, decision);
    },
    [],
  );

  const totalCount = useMemo(() => countTotalOrders(orders), [orders]);
  const awaitingReviewCount = useMemo(
    () => countAwaitingReviewOrders(orders),
    [orders],
  );
  const needsAttentionCount = useMemo(
    () => countOrdersByStatus(orders, "needs_attention"),
    [orders],
  );

  const value = useMemo(
    () => ({
      orders,
      ready,
      totalCount,
      awaitingReviewCount,
      needsAttentionCount,
      getOrder,
      applyReviewDecision,
    }),
    [
      orders,
      ready,
      totalCount,
      awaitingReviewCount,
      needsAttentionCount,
      getOrder,
      applyReviewDecision,
    ],
  );

  return (
    <OperationsOrdersContext.Provider value={value}>
      {children}
    </OperationsOrdersContext.Provider>
  );
}

export function useOperationsOrders() {
  const context = useContext(OperationsOrdersContext);
  if (!context) {
    throw new Error(
      "useOperationsOrders must be used within OperationsOrdersProvider",
    );
  }
  return context;
}
