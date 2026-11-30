/**
 * Client-side mock payment confirmation persistence.
 * Keeps the last successful mock order reference across `/payment` refresh
 * without recreating the order. Not a payment or order API.
 */

export const PAYMENT_CONFIRMATION_STORAGE_KEY =
  "party-wagon-payment-confirmation-v1";

export type PaymentConfirmation = {
  orderReference: string;
  message: string;
  confirmedAt: string;
};

function canUseStorage() {
  return typeof window !== "undefined";
}

function isPaymentConfirmation(value: unknown): value is PaymentConfirmation {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.orderReference === "string" &&
    record.orderReference.trim().length > 0 &&
    typeof record.message === "string" &&
    typeof record.confirmedAt === "string"
  );
}

export function readPaymentConfirmation(): PaymentConfirmation | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(PAYMENT_CONFIRMATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isPaymentConfirmation(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writePaymentConfirmation(
  confirmation: PaymentConfirmation,
): void {
  if (!canUseStorage()) return;
  window.sessionStorage.setItem(
    PAYMENT_CONFIRMATION_STORAGE_KEY,
    JSON.stringify(confirmation),
  );
}

export function clearPaymentConfirmation(): void {
  if (!canUseStorage()) return;
  window.sessionStorage.removeItem(PAYMENT_CONFIRMATION_STORAGE_KEY);
}
