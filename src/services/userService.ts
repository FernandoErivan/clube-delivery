import { api } from "./api";
import type { AuthResponse, ChangePasswordRequest, UpdateProfileRequest, UserResponse } from "./types";

export const userService = {
  /** GET /api/users/me */
  async me(): Promise<UserResponse> {
    const { data } = await api.get<UserResponse>("/api/users/me");
    return data;
  },
  /** PUT /api/users/me — atualiza nome e telefone */
  async updateMe(body: UpdateProfileRequest): Promise<UserResponse> {
    const { data } = await api.put<UserResponse>("/api/users/me", body);
    return data;
  },
  /**
   * PUT /api/users/me/password — troca a senha do usuário logado.
   * A API devolve um token NOVO: a troca invalida todos os tokens antigos (inclusive o atual).
   * Senha atual incorreta responde 422 com o campo em `fields` (não 401, que deslogaria a pessoa).
   */
  async changePassword(body: ChangePasswordRequest): Promise<AuthResponse> {
    const { data } = await api.put<AuthResponse>("/api/users/me/password", body);
    return data;
  },
};
