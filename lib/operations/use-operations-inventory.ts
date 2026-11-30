"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getInventorySnapshot,
  subscribeInventoryStore,
} from "@/lib/inventory/inventory-mock-store";
import {
  summarizeInventoryRows,
  toInventoryRows,
} from "@/lib/operations/inventory-rows";
import type { OperationsInventoryLevel } from "@/types/operations-inventory";

export function useOperationsInventory() {
  const [levels, setLevels] = useState<OperationsInventoryLevel[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLevels(getInventorySnapshot());
    setReady(true);
    return subscribeInventoryStore(() => {
      setLevels(getInventorySnapshot());
    });
  }, []);

  const rows = useMemo(() => toInventoryRows(levels), [levels]);
  const summary = useMemo(() => summarizeInventoryRows(rows), [rows]);

  return {
    levels,
    rows,
    summary,
    ready,
  };
}
