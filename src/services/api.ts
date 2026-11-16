import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import { tokenStorage } from "./tokenStorage";

export const API_URL: string = import.meta.env.VITE_API_URL || "http://localhost:8080";

/** Rotas públicas de autenticação: um 401 aqui significa credenciais inválidas, não sessão expirada. */
const AUTH_ROUTES = ["/api/auth/login", "/api/auth/register"];

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  // Spring espera arrays repetidos: sort=a,asc&sort=b,desc (sem colchetes)
  paramsSerializer: { indexes: null },
});

export function attachToken(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = tokenStorage.getToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
}

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/** Permite à camada de UI reagir ao logout forçado (ex.: limpar estado do usuário). */
export function onUnauthorized(listener: UnauthorizedListener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export function handleUnauthorized(error: AxiosError) {
  const url = error.config?.url ?? "";
  const isAuthRoute = AUTH_ROUTES.some((r) => url.includes(r));
  if (error.response?.status === 401 && !isAuthRoute) {
    tokenStorage.clear();
    unauthorizedListeners.forEach((l) => l());
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      const redirect = window.location.pathname + window.location.search;
      window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`);
    }
  }
  return Promise.reject(error);
}

api.interceptors.request.use(attachToken);
api.interceptors.response.use((response) => response, handleUnauthorized);

/** Remove filtros vazios para não enviar `?name=` ao back-end. */
export function cleanParams<T extends object>(params?: T): Partial<T> | undefined {
  if (!params) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value) && value.length === 0) continue;
    out[key] = value;
  }
  return out as Partial<T>;
}

/** Extrai uma mensagem legível de erros do Spring (ProblemDetail, message, validações). */
export function getApiErrorMessage(error: unknown, fallback = "Algo deu errado. Tente novamente."): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Não foi possível conectar à API do Clube Delivery. Verifique se ela está no ar.";
    }
    const data = error.response.data as Record<string, unknown> | string | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      const errors = data.errors;
      if (Array.isArray(errors) && errors.length) {
        const first = errors[0] as Record<string, unknown> | string;
        if (typeof first === "string") return first;
        if (first && typeof first.defaultMessage === "string") return first.defaultMessage;
        if (first && typeof first.message === "string") return first.message;
      }
      for (const key of ["detail", "message", "error", "title"]) {
        const v = data[key];
        if (typeof v === "string" && v.trim()) return v;
      }
    }
    if (error.response.status === 403) return "Você não tem permissão para esta ação.";
    if (error.response.status === 404) return "Registro não encontrado.";
  }
  return fallback;
}
