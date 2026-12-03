"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api/client";
import { authApi } from "@/lib/auth/auth-api";
import type { AuthUser, LoginInput } from "@/lib/auth/types";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";
type SessionIssue = "expired" | "forbidden" | null;
type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  sessionIssue: SessionIssue;
  login: (input: LoginInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  clearSessionIssue: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [sessionIssue, setSessionIssue] = useState<SessionIssue>(null);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      setUser(response.data);
      setStatus("authenticated");
      setSessionIssue(null);
      return response.data;
    } catch (error) {
      setUser(null);
      setStatus("unauthenticated");
      if (error instanceof ApiError && error.status === 403) setSessionIssue("forbidden");
      else if (error instanceof ApiError && error.status === 401) setSessionIssue(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refreshUser(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshUser]);

  const login = useCallback(async (input: LoginInput) => {
    const response = await authApi.login(input);
    setUser(response.data);
    setStatus("authenticated");
    setSessionIssue(null);
    return response.data;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } finally { setUser(null); setStatus("unauthenticated"); setSessionIssue(null); }
  }, []);

  const value = useMemo(() => ({ user, status, sessionIssue, login, logout, refreshUser, clearSessionIssue: () => setSessionIssue(null) }), [user, status, sessionIssue, login, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
