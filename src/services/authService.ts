import { api } from "./api";
import type { AuthResponse, LoginRequest, RegisterRequest } from "./types";

export const authService = {
  /** POST /api/auth/login */
  async login(body: LoginRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/api/auth/login", body);
    return data;
  },
  /** POST /api/auth/register — já retorna o token JWT */
  async register(body: RegisterRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/api/auth/register", body);
    return data;
  },
};
