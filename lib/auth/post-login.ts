import { getDashboardPathForRole } from "@/lib/auth/roles";
import type { AuthUser } from "@/lib/auth/types";

export const PARTNER_CHANGE_PASSWORD_PATH = "/partner/change-password";

/**
 * Partners must change their temporary password before the dashboard.
 * Driven by the authenticated `/auth/me` (or mock) user status — never by
 * the Ops mock partner directory, which can disagree with live auth.
 */
export function vendorRequiresFirstLoginPasswordChange(
  user: AuthUser | null | undefined,
): boolean {
  return user?.role === "vendor" && user.status === "pending_first_login";
}

/**
 * Sign-in page for a role. Every role currently shares /account, but logout
 * resolves through here so opening a dedicated login page never means
 * editing each shell separately.
 */
export function getLoginPathForRole(
  role: AuthUser["role"] | null | undefined,
): string {
  switch (role) {
    case "ops_staff":
      return "/operations/login";
    case "store_staff":
      return "/store/login";
    case "customer":
    case "vendor":
    case "driver":
    default:
      return "/account";
  }
}

/**
 * Role-aware post-login destination.
 * Partners with pending_first_login must change password before the dashboard.
 */
export function getPostLoginPath(
  user: AuthUser,
  nextParam: string | null = null,
): string {
  if (user.role === "vendor") {
    if (vendorRequiresFirstLoginPasswordChange(user)) {
      return PARTNER_CHANGE_PASSWORD_PATH;
    }
    return getDashboardPathForRole("vendor");
  }

  const fallback = getDashboardPathForRole(user.role);
  if (!nextParam || !nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return fallback;
  }

  // Only honour same-origin relative paths for the user's role workspace.
  if (user.role === "ops_staff" && nextParam.startsWith("/operations")) {
    return nextParam;
  }

  return fallback;
}
