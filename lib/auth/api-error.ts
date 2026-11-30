import type { AuthApiErrorBody } from "@/lib/auth/types";

/**
 * Shared auth error type so the mock layer can throw without importing
 * the full API client (avoids circular dependencies).
 */
export class AuthApiError extends Error {
  status: number;
  details?: unknown;
  /** Machine-readable code when the API returns one (e.g. PASSWORD_CHANGE_REQUIRED). */
  code?: string;

  constructor(
    message: string,
    status: number,
    details?: unknown,
    code?: string,
  ) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.details = details;
    this.code = code;
  }
}

export type { AuthApiErrorBody };
