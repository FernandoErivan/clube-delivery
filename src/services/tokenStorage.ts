import type { AuthResponse, UserResponse } from "./types";

const STORAGE_KEY = "clube-delivery:auth";

export interface StoredSession {
  accessToken: string;
  tokenType: string;
  /** Epoch em ms em que o token expira */
  expiresAt: number;
  user: UserResponse;
}

const hasStorage = () => typeof window !== "undefined" && !!window.localStorage;

export function sessionFromAuthResponse(res: AuthResponse, now = Date.now()): StoredSession {
  return {
    accessToken: res.accessToken,
    tokenType: res.tokenType || "Bearer",
    expiresAt: now + res.expiresInSeconds * 1000,
    user: res.user,
  };
}

export function isSessionValid(session: StoredSession | null, now = Date.now()): boolean {
  return !!session && !!session.accessToken && session.expiresAt > now;
}

export const tokenStorage = {
  get(): StoredSession | null {
    if (!hasStorage()) return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as StoredSession;
      if (!isSessionValid(session)) {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },
  set(session: StoredSession) {
    if (!hasStorage()) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  },
  updateUser(user: UserResponse) {
    const current = tokenStorage.get();
    if (current) tokenStorage.set({ ...current, user });
  },
  clear() {
    if (!hasStorage()) return;
    window.localStorage.removeItem(STORAGE_KEY);
  },
  getToken(): string | null {
    return tokenStorage.get()?.accessToken ?? null;
  },
};
