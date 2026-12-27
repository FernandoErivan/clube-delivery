import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import { tokenStorage } from "./tokenStorage";

export const API_URL: string = import.meta.env.VITE_API_URL || "https://delivery-club.onrender.com";

/**
 * Rotas de autenticação em que um 401 NÃO significa "sessão expirada":
 * login/cadastro (credenciais inválidas), logout (o token já era inválido; a sessão local já foi encerrada)
 * e recuperação de senha (rotas públicas, usadas por quem não está logado).
 */
const AUTH_ROUTES = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
];

export const api = axios.create({
  baseURL: API_URL,
  timeout: 60000, //60 segundos para suportar a reinicialização do Render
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

/**
 * Erros por campo da resposta da API ({ fields: { campo: "mensagem" } }), usados pelas validações (400)
 * e por regras de um campo específico (422), como "senha atual incorreta". Vazio se não houver.
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    const fields = data && typeof data === "object" ? data["fields"] : undefined;
    if (fields && typeof fields === "object") {
      for (const [key, value] of Object.entries(fields as Record<string, unknown>)) {
        if (typeof value === "string" && value.trim() !== "") out[key] = value;
      }
    }
  }
  return out;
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
      // ProblemDetail da API: { detail: "Dados inválidos", fields: { campo: "mensagem" } }
      const fields = data["fields"];
      if (fields && typeof fields === "object") {
        const messages = Object.values(fields as Record<string, unknown>).filter(
          (m): m is string => typeof m === "string" && m.trim() !== "",
        );
        if (messages.length) return messages.join(" · ");
      }

      const errors = data["errors"];
      if (Array.isArray(errors) && errors.length) {
        const first = errors[0];
        if (typeof first === "string") return first;
        if (first && typeof first === "object") {
          const firstObj = first as Record<string, unknown>;
          if (typeof firstObj["defaultMessage"] === "string") return firstObj["defaultMessage"];
          if (typeof firstObj["message"] === "string") return firstObj["message"];
        }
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
