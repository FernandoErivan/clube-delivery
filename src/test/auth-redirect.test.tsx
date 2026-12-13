import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Route as RootRoute } from "@/routes/__root";
import { routeTree } from "@/routeTree.gen";
import { api } from "@/services/api";
import { sessionFromAuthResponse, tokenStorage } from "@/services/tokenStorage";

const ADMIN = { id: 1, name: "Administrador", email: "admin@clubedelivery.com", phone: "", role: "ADMIN" as const };
const DASHBOARD = {
  generatedAt: "2026-11-10T12:00:00Z",
  totalUsers: 3,
  totalEstablishments: 7,
  activePromotions: 2,
  couponsRedeemed: 1,
  couponsUsed: 0,
  conversionRatePercent: 0,
  topPromotions: [],
};
const EMPTY_PAGE = { content: [], page: { size: 20, number: 0, totalElements: 0, totalPages: 0 } };

/** Monta o app inteiro (rotas, guarda de autenticação, cabeçalho) com uma API falsa e uma trava contra laços. */
function mountApp(initialPath: string, loggedIn: boolean) {
  const requests: { method: string; url: string; authorization: string | undefined }[] = [];
  api.defaults.adapter = async (config) => {
    const authorization = (config.headers as { get?: (n: string) => unknown } | undefined)?.get?.("Authorization");
    requests.push({
      method: (config.method ?? "get").toUpperCase(),
      url: config.url ?? "",
      authorization: typeof authorization === "string" ? authorization : undefined,
    });
    const ok = (data: unknown, status = 200) => ({ data, status, statusText: "OK", headers: {}, config });
    if (config.url === "/api/users/me") return ok(ADMIN);
    if (config.url === "/api/admin/dashboard") return ok(DASHBOARD);
    if (config.url === "/api/auth/logout") return ok(undefined, 204);
    return ok(EMPTY_PAGE); // listagens públicas da home
  };

  window.localStorage.clear();
  if (loggedIn) {
    tokenStorage.set(
      sessionFromAuthResponse({ accessToken: "token-do-admin", tokenType: "Bearer", expiresInSeconds: 7200, user: ADMIN }),
    );
  }

  // O invólucro <html> da rota raiz só existe no servidor (SSR): no teste usamos um fragmento.
  RootRoute.update({ shellComponent: ({ children }: { children: ReactNode }) => <>{children}</> } as never);

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    context: { queryClient },
  });

  const MAX_NAVIGATIONS = 12; // uma navegação normal usa 1 ou 2; passar disso é laço
  const state = { navigations: 0, loopDetected: false };
  let unmount: () => void = () => {};
  router.subscribe("onBeforeNavigate", () => {
    state.navigations++;
    if (state.navigations > MAX_NAVIGATIONS && !state.loopDetected) {
      state.loopDetected = true;
      unmount(); // trava de segurança: corta o laço antes de estourar a memória do teste
    }
  });
  unmount = render(<RouterProvider router={router} />).unmount;

  return { router, state, requests };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 600));

describe("guarda de autenticação e logout (regressão do laço infinito em /admin)", () => {
  beforeEach(() => {
    (globalThis as Record<string, unknown>)["IS_REACT_ACT_ENVIRONMENT"] = false;
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("visitar uma rota protegida sem estar logado redireciona UMA vez para /login", async () => {
    const { router, state } = mountApp("/admin", false);

    await settle();

    expect(state.loopDetected).toBe(false);
    expect(router.state.location.pathname).toBe("/login");
    // o destino original fica preservado, sem se aninhar dentro de si mesmo
    expect(router.state.location.search).toEqual({ redirect: "/admin" });
    expect(router.state.location.href).toBe("/login?redirect=%2Fadmin");
  });

  it("sem login, as outras áreas protegidas também redirecionam sem laço", async () => {
    for (const path of ["/meus-cupons", "/perfil", "/admin/promocoes"]) {
      const { router, state } = mountApp(path, false);
      await settle();
      expect(state.loopDetected, path).toBe(false);
      expect(router.state.location.pathname, path).toBe("/login");
      expect(router.state.location.search, path).toEqual({ redirect: path });
    }
  });

  it("sair estando em /admin leva para a página inicial, limpa a sessão e revoga o token", async () => {
    const { router, state, requests } = mountApp("/admin", true);
    await screen.findByText("Indicadores do clube", {}, { timeout: 5000 });
    const navigationsBeforeLogout = state.navigations; // a carga inicial da página também conta

    fireEvent.click(screen.getAllByRole("button", { name: /sair/i }).at(0) as HTMLElement);

    await waitFor(() => expect(tokenStorage.getToken()).toBeNull());
    await settle();

    expect(state.loopDetected).toBe(false);
    expect(state.navigations - navigationsBeforeLogout).toBeLessThanOrEqual(2); // só a ida para "/"
    expect(router.state.location.pathname).toBe("/"); // sem passar por /login?redirect=...
    const logoutCall = requests.find((r) => r.url === "/api/auth/logout");
    expect(logoutCall?.method).toBe("POST");
    expect(logoutCall?.authorization).toBe("Bearer token-do-admin");
  });

  it("o painel mostra o total de estabelecimentos cadastrados", async () => {
    mountApp("/admin", true);

    const label = await screen.findByText("Estabelecimentos", { selector: "p" }, { timeout: 5000 });

    // o valor vem logo abaixo do rótulo, dentro do mesmo cartão
    expect(label.parentElement).toHaveTextContent("7");
  });

  it("quem já está logado continua acessando /admin normalmente", async () => {
    const { router, state } = mountApp("/admin", true);

    await screen.findByText("Indicadores do clube", {}, { timeout: 5000 });

    expect(state.loopDetected).toBe(false);
    expect(router.state.location.pathname).toBe("/admin");
  });
});
