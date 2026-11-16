import { api } from "./api";
import type { UpdateProfileRequest, UserResponse } from "./types";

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
};
