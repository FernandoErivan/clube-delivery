import { api } from "./api";
import type { AuthResponse, LoginRequest, MessageResponse, RegisterRequest } from "./types";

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
  // POST /api/auth/forgot-password — a resposta é a mesma exista a conta ou não (202).
  async forgotPassword(email: string): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>("/api/auth/forgot-password", { email });
    return data;
  },
  // POST /api/auth/reset-password — token de uso único recebido por e-mail. 400 se inválido/expirado.
  async resetPassword(token: string, newPassword: string): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>("/api/auth/reset-password", { token, newPassword });
    return data;
  },
  /**
   * POST /api/auth/logout — revoga o token no servidor (ele deixa de valer antes de expirar).
   * O token é passado explicitamente porque a sessão local já foi apagada quando esta chamada sai.
   */
  async logout(token: string): Promise<void> {
    await api.post("/api/auth/logout", undefined, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
