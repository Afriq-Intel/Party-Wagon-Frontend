/**
 * MOCK Paystack initialization — frontend UI only.
 *
 * Does NOT call Paystack and does NOT redirect to a live checkout URL.
 * Returns `mock_success` so the payment page can create a local mock order
 * for Ops review (PW-018). No real charge is made.
 *
 * Replace via `lib/payments/paystack-client.ts` when the backend init
 * endpoint exists. Secret keys must never appear in this file.
 */

import type {
  InitializePaystackPaymentRequest,
  InitializePaystackPaymentResult,
} from "@/types/checkout";

export const MOCK_PAYSTACK_PROVIDER_ID = "mock-paystack-init-ui";

const MOCK_INIT_DELAY_MS = 700;

function buildMockPaymentReference(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PSK_MOCK_${stamp}_${rand}`;
}

/**
 * Simulates waiting on a backend "initialize transaction" call, then
 * completes a mock payment so order creation can be exercised end-to-end.
 */
export async function mockInitializePaystackPayment(
  _request: InitializePaystackPaymentRequest,
): Promise<InitializePaystackPaymentResult> {
  await new Promise((resolve) => {
    window.setTimeout(resolve, MOCK_INIT_DELAY_MS);
  });

  return {
    status: "mock_success",
    paymentReference: buildMockPaymentReference(),
    channel: "mobile_money",
    message:
      "Mock Paystack checkout complete. No real charge was made. Your order was created for Operations review.",
  };
}
