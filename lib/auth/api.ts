import { AuthApiError } from "@/lib/auth/api-error";
import {
  isAuthMockEnabled,
  isMockAccessToken,
  mockFetchCurrentUser,
  mockLoginWithEmailPassword,
  mockLogoutRemote,
  mockRefreshAuthTokens,
} from "@/lib/auth/mock";
import {
  completePartnerFirstLoginPasswordChange as completeMockPartnerFirstLoginPasswordChange,
  findPartnerAccountByEmail,
} from "@/lib/auth/partner-mock-store";
import {
  clearTokens,
  getAccessToken,
  getStoredTokens,
  persistTokens,
} from "@/lib/auth/session";
import {
  PASSWORD_CHANGE_REQUIRED,
  type AuthApiErrorBody,
  type AuthTokens,
  type AuthUser,
  type LoginResponse,
  type RefreshTokenResponse,
} from "@/lib/auth/types";

export { AuthApiError, PASSWORD_CHANGE_REQUIRED };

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

function extractErrorCode(body: AuthApiErrorBody | null): string | undefined {
  if (!body) return undefined;
  if (typeof body.code === "string" && body.code.trim()) {
    return body.code.trim();
  }
  const candidates = [body.error, body.message];
  for (const value of candidates) {
    if (typeof value === "string" && value.trim() === PASSWORD_CHANGE_REQUIRED) {
      return PASSWORD_CHANGE_REQUIRED;
    }
  }
  return undefined;
}

async function parseError(response: Response): Promise<AuthApiError> {
  let body: AuthApiErrorBody | null = null;
  try {
    body = (await response.json()) as AuthApiErrorBody;
  } catch {
    body = null;
  }

  const code = extractErrorCode(body);
  const rawMessage = body?.error || body?.message;

  let message: string;
  if (response.status === 401) {
    message =
      rawMessage && rawMessage !== PASSWORD_CHANGE_REQUIRED
        ? rawMessage
        : "Invalid email or password";
  } else if (response.status === 403) {
    if (code === PASSWORD_CHANGE_REQUIRED) {
      message =
        rawMessage && rawMessage !== PASSWORD_CHANGE_REQUIRED
          ? rawMessage
          : "Password change required before you can continue.";
    } else {
      message = rawMessage || "Account is not active";
    }
  } else {
    message = rawMessage || `Request failed (${response.status})`;
  }

  return new AuthApiError(message, response.status, body?.details, code);
}

/** Accept the contracted flat token body; tolerate a legacy nested `tokens` wrapper. */
function parseAuthTokens(data: unknown): AuthTokens | null {
  if (!data || typeof data !== "object") return null;

  const record = data as Record<string, unknown>;
  const nested =
    record.tokens && typeof record.tokens === "object"
      ? (record.tokens as Record<string, unknown>)
      : null;

  const accessToken =
    typeof record.accessToken === "string"
      ? record.accessToken
      : typeof nested?.accessToken === "string"
        ? nested.accessToken
        : null;
  const refreshToken =
    typeof record.refreshToken === "string"
      ? record.refreshToken
      : typeof nested?.refreshToken === "string"
        ? nested.refreshToken
        : null;

  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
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
      "Unable to reach the authentication server. Check that the API is running and NEXT_PUBLIC_API_URL is correct.",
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

/** POST /auth/login — body: { email, password }; 200: { accessToken, refreshToken } */
export async function loginWithEmailPassword(
  email: string,
  password: string,
): Promise<AuthTokens> {
  if (isAuthMockEnabled()) {
    return mockLoginWithEmailPassword(email, password);
  }

  const data = await requestJson<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const tokens = parseAuthTokens(data);
  if (!tokens) {
    throw new AuthApiError("Login response was missing tokens", 500);
  }

  return tokens;
}

/** GET /auth/me — Authorization: Bearer <accessToken> */
export async function fetchCurrentUser(): Promise<AuthUser> {
  if (isAuthMockEnabled()) {
    return mockFetchCurrentUser(getAccessToken());
  }

  return requestJson<AuthUser>("/auth/me", {
    method: "GET",
    auth: true,
  });
}

/** POST /auth/token/refresh — body: { refreshToken } */
export async function refreshAuthTokens(): Promise<AuthTokens> {
  if (isAuthMockEnabled()) {
    const stored = getStoredTokens();
    if (!stored?.refreshToken || !isMockAccessToken(stored.accessToken)) {
      throw new AuthApiError("No refresh token available", 401);
    }
    const tokens = await mockRefreshAuthTokens(stored.refreshToken);
    persistTokens(tokens);
    return tokens;
  }

  const stored = getStoredTokens();
  if (!stored?.refreshToken) {
    throw new AuthApiError("No refresh token available", 401);
  }

  const data = await requestJson<RefreshTokenResponse>("/auth/token/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken: stored.refreshToken }),
  });

  const tokens = parseAuthTokens(data);
  if (!tokens) {
    throw new AuthApiError("Refresh response was missing tokens", 500);
  }

  persistTokens(tokens);
  return tokens;
}

/**
 * POST /auth/logout — optional body: { refreshToken }
 *
 * Tokens are only cleared once the server has really ended the session. A
 * failed/offline call previously wiped them anyway, which looked like a
 * successful sign-out while the refresh token stayed valid on the backend.
 * Callers fall back to clearTokens() so the local session still ends.
 */
export async function logoutRemote(): Promise<void> {
  if (isAuthMockEnabled()) {
    try {
      await mockLogoutRemote();
    } finally {
      clearTokens();
    }
    return;
  }

  const stored = getStoredTokens();
  await requestJson<void>("/auth/logout", {
    method: "POST",
    body: JSON.stringify(
      stored?.refreshToken ? { refreshToken: stored.refreshToken } : {},
    ),
  });
  clearTokens();
}

/**
 * Completes a vendor first-login password change for the signed-in user.
 *
 * Mock auth updates the local partner directory (which `/auth/me` mock reads).
 * Live auth has no confirmed authenticated change-password endpoint yet — only
 * `POST /auth/password/forgot` + `POST /auth/password/reset` (OTP), which are
 * a different flow — so this refuses rather than inventing an API.
 */
export async function completePartnerFirstLoginPasswordChange(args: {
  email: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<void> {
  if (!isAuthMockEnabled()) {
    throw new AuthApiError(
      "First-login password change is not available against the live API yet. Use password reset once the account is active, or enable mock auth for local partner testing.",
      501,
    );
  }

  const partner = findPartnerAccountByEmail(args.email);
  if (!partner) {
    throw new AuthApiError("Partner account not found for this session.", 404);
  }

  const result = completeMockPartnerFirstLoginPasswordChange(
    partner.partnerId,
    args.newPassword,
    args.confirmPassword,
  );
  if (!result.ok) {
    throw new AuthApiError(result.error, 400);
  }
}

/**
 * Loads the current user, refreshing the access token once if needed.
 */
export async function resolveAuthenticatedUser(): Promise<AuthUser | null> {
  const stored = getStoredTokens();
  if (!stored) return null;

  try {
    return await fetchCurrentUser();
  } catch (error) {
    if (!(error instanceof AuthApiError) || error.status !== 401) {
      throw error;
    }
  }

  try {
    await refreshAuthTokens();
    return await fetchCurrentUser();
  } catch {
    clearTokens();
    return null;
  }
}
