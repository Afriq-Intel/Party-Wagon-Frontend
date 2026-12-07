/**
 * Demo-only persistence for the customer profile screen.
 *
 * Edits live in localStorage, keyed per signed-in user, and are layered over
 * the authenticated backend user at render time. auth-context, tokens and the
 * backend user object are never mutated — this store is intentionally
 * separate from authentication.
 */

export type MockCustomerProfile = {
  firstName: string;
  lastName: string;
  preferredName: string;
  phone: string;
};

const STORAGE_KEY_PREFIX = "party-wagon-customer-profile-mock-v1";
const PROFILE_CHANGE_EVENT = "party-wagon-customer-profile-mock-change";

function canUseStorage() {
  return typeof window !== "undefined";
}

function storageKeyFor(userId: string) {
  return `${STORAGE_KEY_PREFIX}:${userId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

/** Parse a raw stored snapshot; invalid or partial payloads are ignored. */
export function parseMockCustomerProfile(
  raw: string | null,
): MockCustomerProfile | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return null;

    const { firstName, lastName, preferredName, phone } = parsed;
    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string" ||
      typeof preferredName !== "string" ||
      typeof phone !== "string"
    ) {
      return null;
    }

    return { firstName, lastName, preferredName, phone };
  } catch {
    return null;
  }
}

/**
 * Stable primitive snapshot for useSyncExternalStore. Returns null until the
 * saved profile exists; React re-reads it whenever the change event fires.
 */
export function getMockCustomerProfileSnapshot(
  userId: string | null | undefined,
): string | null {
  if (!userId || !canUseStorage()) return null;

  try {
    return window.localStorage.getItem(storageKeyFor(userId));
  } catch {
    return null;
  }
}

export function subscribeToMockCustomerProfileChanges(
  onChange: () => void,
): () => void {
  if (!canUseStorage()) return () => undefined;

  window.addEventListener("storage", onChange);
  window.addEventListener(PROFILE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROFILE_CHANGE_EVENT, onChange);
  };
}

/** Returns false when storage is unavailable so callers can report it. */
export function writeMockCustomerProfile(
  userId: string,
  profile: MockCustomerProfile,
): boolean {
  if (!canUseStorage()) return false;

  try {
    window.localStorage.setItem(
      storageKeyFor(userId),
      JSON.stringify(profile),
    );
    window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}
