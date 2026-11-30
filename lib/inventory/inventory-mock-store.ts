/**
 * Shared mock inventory store for Ops stock tracking + order review checks.
 * Persists in localStorage. Replace with a real inventory API later.
 */
import {
  cloneInventoryLevel,
  createMockInventoryLevels,
  inventoryLineKey,
  normalizeInventoryLevel,
  OPERATIONS_INVENTORY_STORAGE_KEY,
  resolveInventoryAlias,
} from "@/lib/data/operations-inventory";
import type { OperationsInventoryLevel } from "@/types/operations-inventory";

const INVENTORY_STORE_EVENT = "party-wagon-inventory-store-change";

type PersistedInventoryState = {
  version: 1 | 2;
  levels: OperationsInventoryLevel[];
};

let levels: OperationsInventoryLevel[] = [];
let hydrated = false;

function canUseStorage() {
  return typeof window !== "undefined";
}

function notifySubscribers() {
  if (!canUseStorage()) return;
  window.dispatchEvent(new Event(INVENTORY_STORE_EVENT));
}

function readPersistedState(): PersistedInventoryState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(OPERATIONS_INVENTORY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedInventoryState;
    if (
      !parsed ||
      (parsed.version !== 1 && parsed.version !== 2) ||
      !Array.isArray(parsed.levels)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedState() {
  if (!canUseStorage()) return;
  const payload: PersistedInventoryState = {
    version: 2,
    levels: levels.map(cloneInventoryLevel),
  };
  window.localStorage.setItem(
    OPERATIONS_INVENTORY_STORAGE_KEY,
    JSON.stringify(payload),
  );
}

function mergeWithSeed(
  persistedLevels: OperationsInventoryLevel[],
  seed: OperationsInventoryLevel[],
): OperationsInventoryLevel[] {
  const seedByKey = new Map(
    seed.map((level) => [
      inventoryLineKey(level.productId, level.variantId),
      level,
    ]),
  );
  const byKey = new Map<string, OperationsInventoryLevel>();

  for (const level of persistedLevels) {
    if (!level?.productId || !level?.variantId) continue;
    const key = inventoryLineKey(level.productId, level.variantId);
    const seedLevel = seedByKey.get(key);
    byKey.set(key, normalizeInventoryLevel(level, seedLevel));
  }

  // Keep persisted quantities; fill any new seed keys (e.g. new catalogue variants).
  for (const level of seed) {
    const key = inventoryLineKey(level.productId, level.variantId);
    if (!byKey.has(key)) {
      byKey.set(key, cloneInventoryLevel(level));
    }
  }

  return Array.from(byKey.values());
}

function ensureHydrated() {
  if (hydrated) return;
  hydrated = true;

  const seed = createMockInventoryLevels();
  const persisted = readPersistedState();
  if (persisted && persisted.levels.length > 0) {
    levels = mergeWithSeed(persisted.levels, seed);
  } else {
    levels = seed;
  }
  writePersistedState();
}

export function getInventorySnapshot(): OperationsInventoryLevel[] {
  ensureHydrated();
  return levels.map(cloneInventoryLevel);
}

/**
 * Resolve stock for a product/variant, applying explicit ID aliases when needed.
 */
export function getInventoryLevel(
  productId: string,
  variantId: string,
): OperationsInventoryLevel | undefined {
  ensureHydrated();

  const directKey = inventoryLineKey(productId, variantId);
  const direct = levels.find(
    (level) => inventoryLineKey(level.productId, level.variantId) === directKey,
  );
  if (direct) return cloneInventoryLevel(direct);

  const resolved = resolveInventoryAlias(productId, variantId);
  if (
    resolved.productId === productId &&
    resolved.variantId === variantId
  ) {
    return undefined;
  }

  const aliasKey = inventoryLineKey(resolved.productId, resolved.variantId);
  const aliased = levels.find(
    (level) => inventoryLineKey(level.productId, level.variantId) === aliasKey,
  );
  return aliased ? cloneInventoryLevel(aliased) : undefined;
}

/**
 * Update available quantity for a SKU (mock Ops adjustment).
 * Does not auto-deduct on order decisions.
 */
export function updateInventoryQuantity(
  productId: string,
  variantId: string,
  quantityAvailable: number,
): OperationsInventoryLevel | null {
  ensureHydrated();

  const key = inventoryLineKey(productId, variantId);
  const index = levels.findIndex(
    (level) => inventoryLineKey(level.productId, level.variantId) === key,
  );
  if (index < 0) return null;

  const next = cloneInventoryLevel(levels[index]);
  next.quantityAvailable = Math.max(0, Math.floor(quantityAvailable));
  next.updatedAt = new Date().toISOString();
  levels[index] = next;
  writePersistedState();
  notifySubscribers();
  return cloneInventoryLevel(next);
}

export function subscribeInventoryStore(listener: () => void): () => void {
  if (!canUseStorage()) return () => undefined;

  ensureHydrated();

  const onStorage = (event: StorageEvent) => {
    if (event.key && event.key !== OPERATIONS_INVENTORY_STORAGE_KEY) return;
    hydrated = false;
    ensureHydrated();
    listener();
  };

  const onLocal = () => listener();

  window.addEventListener("storage", onStorage);
  window.addEventListener(INVENTORY_STORE_EVENT, onLocal);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(INVENTORY_STORE_EVENT, onLocal);
  };
}
