/**
 * MOCK-ONLY persistence for Ops partner application decisions.
 * Keeps approve/reject/more-info across reloads when NEXT_PUBLIC_AUTH_MOCK=true.
 * Live mode never reads or writes this store.
 */
import {
  clonePartnerApplication,
  createMockPartnerApplications,
} from "@/lib/data/operations-partner-applications";
import { normaliseBusinessCategories } from "@/lib/data/partner-application";
import type { OperationsPartnerApplication } from "@/types/operations-partners";

const STORAGE_KEY = "party-wagon-partner-applications-mock-v1";
const STORE_EVENT = "party-wagon-partner-applications-mock-change";

type PersistedState = {
  version: 1;
  applications: OperationsPartnerApplication[];
};

let applications: OperationsPartnerApplication[] = [];
let hydrated = false;

function canUseStorage() {
  return typeof window !== "undefined";
}

function notify() {
  if (!canUseStorage()) return;
  window.dispatchEvent(new Event(STORE_EVENT));
}

function readPersisted(): PersistedState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.applications)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writePersisted() {
  if (!canUseStorage()) return;
  const payload: PersistedState = {
    version: 1,
    applications: applications.map(clonePartnerApplication),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function ensureHydrated() {
  if (hydrated) return;
  hydrated = true;

  const persisted = readPersisted();
  if (persisted && persisted.applications.length > 0) {
    applications = persisted.applications.map((application) => ({
      ...clonePartnerApplication(application),
      businessCategories: normaliseBusinessCategories(
        application.businessCategories ?? [],
      ),
    }));
    return;
  }

  applications = createMockPartnerApplications();
  writePersisted();
}

export function getMockPartnerApplicationsSnapshot(): OperationsPartnerApplication[] {
  ensureHydrated();
  return applications.map(clonePartnerApplication);
}

export function replaceMockPartnerApplications(
  next: OperationsPartnerApplication[],
): void {
  ensureHydrated();
  applications = next.map(clonePartnerApplication);
  writePersisted();
  notify();
}

export function upsertMockPartnerApplication(
  application: OperationsPartnerApplication,
): OperationsPartnerApplication {
  ensureHydrated();
  const cloned = clonePartnerApplication(application);
  const index = applications.findIndex((entry) => entry.id === cloned.id);
  if (index < 0) {
    applications = [cloned, ...applications];
  } else {
    applications = applications.map((entry, i) =>
      i === index ? cloned : clonePartnerApplication(entry),
    );
  }
  writePersisted();
  notify();
  return clonePartnerApplication(cloned);
}

export function subscribeMockPartnerApplications(
  onChange: () => void,
): () => void {
  if (!canUseStorage()) return () => undefined;
  window.addEventListener(STORE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(STORE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
