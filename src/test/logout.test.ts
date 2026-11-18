import type { AxiosError } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api, handleUnauthorized } from "@/services/api";
import { authService } from "@/services/authService";
import { sessionFromAuthResponse, tokenStorage } from "@/services/tokenStorage";

const session = sessionFromAuthResponse({
  accessToken: "token-abc",
  tokenType: "Bearer",
  expiresInSeconds: 7200,
  user: { id: 1, name: "Ana", email: "ana@exemplo.com", phone: "81999990000", role: "USER" },
});

describe("logout", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("envia o token explicitamente para o back-end revogá-lo", async () => {
    const post = vi.spyOn(api, "post").mockResolvedValue({ data: undefined });

    await authService.logout("token-abc");

    expect(post).toHaveBeenCalledWith("/api/auth/logout", undefined, {
      headers: { Authorization: "Bearer token-abc" },
    });
  });

  it("um 401 vindo do logout não redireciona para /login", async () => {
    tokenStorage.set(session);
    const assign = vi.fn();
    Object.defineProperty(window, "location", {
      writable: true,
      value: { pathname: "/", search: "", assign },
    });
    const error = { config: { url: "/api/auth/logout" }, response: { status: 401 } } as AxiosError;

    await expect(handleUnauthorized(error)).rejects.toBe(error);

    expect(assign).not.toHaveBeenCalled();
    // a sessão guardada não é tocada por este handler (o logout local já a apagou antes)
    expect(tokenStorage.getToken()).toBe("token-abc");
  });

  it("um 401 em outra rota continua encerrando a sessão e redirecionando", async () => {
    tokenStorage.set(session);
    const assign = vi.fn();
    Object.defineProperty(window, "location", {
      writable: true,
      value: { pathname: "/meus-cupons", search: "", assign },
    });
    const error = { config: { url: "/api/users/me/coupons" }, response: { status: 401 } } as AxiosError;

    await expect(handleUnauthorized(error)).rejects.toBe(error);

    expect(tokenStorage.getToken()).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login?redirect=%2Fmeus-cupons");
  });
});
