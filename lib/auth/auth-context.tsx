"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AuthApiError,
  loginWithEmailPassword,
  logoutRemote,
  resolveAuthenticatedUser,
} from "@/lib/auth/api";
import { isOperationsRole } from "@/lib/auth/roles";
import {
  clearTokens,
  persistTokens,
  setOpsSessionCookie,
  subscribeToAuthChanges,
} from "@/lib/auth/session";
import type { AuthUser } from "@/lib/auth/types";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  isOperationsUser: boolean;
  login: (
    email: string,
    password: string,
    options?: { remember?: boolean },
  ) => Promise<AuthUser>;
  /** Clears the session and resolves with the role that was signed in. */
  logout: () => Promise<AuthUser["role"] | null>;
  /** Reloads `/auth/me` (or mock) and returns the resolved user, or null. */
  refreshUser: () => Promise<AuthUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function syncOpsSessionCookie(user: AuthUser | null) {
  setOpsSessionCookie(isOperationsRole(user?.role));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  // Mirrors `user` so logout can report the role it just discarded.
  const signedInRoleRef = useRef<AuthUser["role"] | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      const next = await resolveAuthenticatedUser();
      signedInRoleRef.current = next?.role ?? null;
      setUser(next);
      setStatus(next ? "authenticated" : "unauthenticated");
      syncOpsSessionCookie(next);
      return next;
    } catch {
      clearTokens();
      signedInRoleRef.current = null;
      setUser(null);
      setStatus("unauthenticated");
      return null;
    }
  }, []);

  useEffect(() => {
    void refreshUser();
    return subscribeToAuthChanges(() => {
      void refreshUser();
    });
  }, [refreshUser]);

  const login = useCallback(async (
    email: string,
    password: string,
    options?: { remember?: boolean },
  ) => {
    const tokens = await loginWithEmailPassword(email, password);
    persistTokens(tokens, options?.remember ?? true);

    let nextUser: AuthUser;
    try {
      nextUser = (await resolveAuthenticatedUser()) as AuthUser;
    } catch (error) {
      clearTokens();
      throw error;
    }

    if (!nextUser) {
      clearTokens();
      throw new AuthApiError("Unable to load authenticated user", 401);
    }

    syncOpsSessionCookie(nextUser);
    signedInRoleRef.current = nextUser.role;
    setUser(nextUser);
    setStatus("authenticated");
    return nextUser;
  }, []);

  /**
   * Ends the session. `logoutRemote` already clears tokens when the server
   * call succeeds; the finally block guarantees access + refresh tokens, the
   * Ops proxy cookie and auth state are gone even if the request fails.
   * The signed-out role is returned so callers can route to that role's login.
   */
  const logout = useCallback(async () => {
    const signedOutRole = signedInRoleRef.current;

    try {
      await logoutRemote();
    } catch {
      // Offline or already-expired session: fall through to the local reset.
    } finally {
      clearTokens();
      signedInRoleRef.current = null;
      setUser(null);
      setStatus("unauthenticated");
    }

    return signedOutRole;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isOperationsUser: isOperationsRole(user?.role),
      login,
      logout,
      refreshUser,
    }),
    [user, status, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
