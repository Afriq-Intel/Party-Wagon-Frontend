import { AuthApiError } from "@/lib/auth/api-error";
import { isAuthMockEnabled } from "@/lib/auth/mock";
import { getAccessToken } from "@/lib/auth/session";
import { submitPartnerApplicationMock } from "@/lib/data/partner-application";
import { getMockPartnerApplicationsSnapshot } from "@/lib/operations/partner-applications-mock-store";
import {
  extractBackendPartnerRequests,
  mapBackendPartnerRequest,
  mapPartnerApplicationPayloadToRequest,
  mapSubmitPartnerRequestResponse,
} from "@/lib/partners/map-partner-request";
import type { AuthApiErrorBody } from "@/lib/auth/types";
import type { OperationsPartnerApplication } from "@/types/operations-partners";
import type { PartnerApplicationPayload } from "@/types/partner-application";
import type { SubmitPartnerRequestResult } from "@/lib/partners/types";

function getApiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!base) {
    throw new AuthApiError(
      "API base URL is not configured. Set NEXT_PUBLIC_API_URL.",
      500,
    );
  }
  return base.replace(/\/$/, "");
}

async function parseError(response: Response): Promise<AuthApiError> {
  let body: AuthApiErrorBody | null = null;
  try {
    body = (await response.json()) as AuthApiErrorBody;
  } catch {
    body = null;
  }

  const message =
    body?.error ||
    body?.message ||
    (response.status === 401
      ? "Not authenticated"
      : response.status === 403
        ? "You do not have permission to view partner requests."
        : `Request failed (${response.status})`);

  return new AuthApiError(message, response.status, body?.details);
}

async function requestJson<T>(
  path: string,
  init?: RequestInit & { auth?: boolean },
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json");
  }

  if (init?.auth) {
    const token = getAccessToken();
    if (!token) {
      throw new AuthApiError("Not authenticated", 401);
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new AuthApiError(
      "Unable to reach the partner requests API. Check NEXT_PUBLIC_API_URL and network connectivity.",
      0,
    );
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/**
 * GET /partners/requests — Ops staff list.
 * Mock mode uses local seed data; real mode never falls back to mocks on failure.
 */
export async function fetchPartnerRequests(): Promise<
  OperationsPartnerApplication[]
> {
  if (isAuthMockEnabled()) {
    return getMockPartnerApplicationsSnapshot();
  }

  const payload = await requestJson<unknown>("/partners/requests?limit=100", {
    method: "GET",
    auth: true,
  });

  return extractBackendPartnerRequests(payload).map(mapBackendPartnerRequest);
}

/**
 * POST /partners/request — public partner application submit.
 * Mock mode keeps the local reference generator.
 */
export async function submitPartnerApplication(
  payload: PartnerApplicationPayload,
): Promise<SubmitPartnerRequestResult> {
  if (isAuthMockEnabled()) {
    return submitPartnerApplicationMock(payload);
  }

  const body = mapPartnerApplicationPayloadToRequest(payload);
  const response = await requestJson<unknown>("/partners/request", {
    method: "POST",
    body: JSON.stringify(body),
  });

  return mapSubmitPartnerRequestResponse(response, payload.businessName);
}

/**
 * POST /admin/partners/{id}/approve — Ops verification approve.
 * Confirmed in deployed OpenAPI (Verifications). No request body.
 * Mock mode never calls this — decisions stay in the local applications store.
 */
export async function approvePartnerRequest(
  partnerId: string,
): Promise<void> {
  if (isAuthMockEnabled()) {
    throw new AuthApiError(
      "Mock auth uses the local partner applications store for approvals.",
      400,
    );
  }

  const id = partnerId.trim();
  if (!id) {
    throw new AuthApiError("Partner application id is required.", 400);
  }

  await requestJson<unknown>(
    `/admin/partners/${encodeURIComponent(id)}/approve`,
    {
      method: "POST",
      auth: true,
    },
  );
}

export { AuthApiError };
