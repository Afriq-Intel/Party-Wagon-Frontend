/** Types aligned with Part-Wagon-Backend auth module contracts. */

export type AuthRole =
  | "customer"
  | "store_staff"
  | "driver"
  | "vendor"
  | "ops_staff"
  | string;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

/** POST /auth/login — 200 body is a flat token pair. */
export type LoginResponse = AuthTokens;

export type RefreshTokenResponse = AuthTokens;

/** Backend may return this code on 403 when a password change is required. */
export const PASSWORD_CHANGE_REQUIRED = "PASSWORD_CHANGE_REQUIRED";

export type AuthUserProfile = {
  first_name: string | null;
  last_name: string | null;
  preferred_name: string | null;
} | null;

export type AuthUser = {
  id: string;
  email: string;
  phone: string;
  status: string;
  role: AuthRole;
  profile: AuthUserProfile;
};

export type AuthApiErrorBody = {
  error?: string;
  details?: unknown;
  message?: string;
  code?: string;
};
