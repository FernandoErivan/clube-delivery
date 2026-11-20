import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { Route as RootRoute } from "@/routes/__root";
import { routeTree } from "@/routeTree.gen";
import { api } from "@/services/api";

const EMPTY_PAGE = { content: [], page: { size: 20, number: 0, totalElements: 0, totalPages: 0 } };

describe("página /saiu (sessão encerrada)", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("mostra o título e os botões 'Entrar novamente' (/login sem redirect) e 'Ver promoções' (/)", async () => {
    api.defaults.adapter = async (config) => ({ data: EMPTY_PAGE, status: 200, statusText: "OK", headers: {}, config });
    window.localStorage.clear();
    RootRoute.update({ shellComponent: ({ children }: { children: ReactNode }) => <>{children}</> } as never);

    const router = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ["/saiu"] }),
      context: { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole("heading", { name: "Você saiu da sua conta" }, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByText("Sua sessão foi encerrada com segurança. Até a próxima!")).toBeTruthy();

    const signIn = screen.getByRole("link", { name: "Entrar novamente" });
    expect(signIn.getAttribute("href")).toBe("/login");

    const promos = screen.getByRole("link", { name: "Ver promoções" });
    expect(promos.getAttribute("href")).toBe("/");

    expect(router.state.location.pathname).toBe("/saiu");
  });
});
