import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Route as RootRoute } from "@/routes/__root";
import { routeTree } from "@/routeTree.gen";
import { api } from "@/services/api";

type Recorded = { method: string; url: string; body: unknown };

const GENERIC_MESSAGE = "Se o e-mail estiver cadastrado, enviaremos as instruções para redefinir a senha.";
const INVALID_LINK = "Link de redefinição inválido ou expirado. Solicite um novo.";

/** Monta o app inteiro (rotas + cabeçalho) com uma API falsa que registra as chamadas. */
function mountApp(initialPath: string, respond: (r: Recorded) => { status: number; data: unknown }) {
  const requests: Recorded[] = [];
  api.defaults.adapter = async (config) => {
    const record: Recorded = {
      method: (config.method ?? "get").toUpperCase(),
      url: config.url ?? "",
      body: typeof config.data === "string" ? JSON.parse(config.data) : undefined,
    };
    requests.push(record);
    const { status, data } = respond(record);
    const response = { data, status, statusText: String(status), headers: {}, config };
    if (status >= 400) {
      throw Object.assign(new Error(`HTTP ${status}`), { isAxiosError: true, config, response });
    }
    return response;
  };

  window.localStorage.clear();
  RootRoute.update({ shellComponent: ({ children }: { children: ReactNode }) => <>{children}</> } as never);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    context: { queryClient },
  });
  render(<RouterProvider router={router} />);
  return { router, requests };
}

const ok = () => ({ status: 200, data: { content: [], page: { size: 20, number: 0, totalElements: 0, totalPages: 0 } } });
/** A rota carrega de forma assíncrona: espera o campo aparecer antes de digitar. */
const type = async (label: string, value: string) =>
  fireEvent.change(await screen.findByLabelText(label), { target: { value } });

describe("recuperação de senha", () => {
  beforeEach(() => {
    (globalThis as Record<string, unknown>)["IS_REACT_ACT_ENVIRONMENT"] = false;
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("a tela de login oferece o link para recuperar a senha", async () => {
    mountApp("/login", ok);

    const link = await screen.findByRole("link", { name: /esqueci minha senha/i });

    expect(link.getAttribute("href")).toBe("/esqueci-senha");
  });

  it("pedir o link envia o e-mail para a API e mostra a mesma confirmação genérica", async () => {
    const { requests } = mountApp("/esqueci-senha", (r) =>
      r.url === "/api/auth/forgot-password" ? { status: 202, data: { message: GENERIC_MESSAGE } } : ok(),
    );

    await type("E-mail", "ana@exemplo.com");
    fireEvent.click(await screen.findByRole("button", { name: /enviar link/i }));

    expect(await screen.findByText(GENERIC_MESSAGE)).toBeTruthy();
    const call = requests.find((r) => r.url === "/api/auth/forgot-password");
    expect(call?.method).toBe("POST");
    expect(call?.body).toEqual({ email: "ana@exemplo.com" });
    expect(screen.getByRole("link", { name: /voltar para o login/i }).getAttribute("href")).toBe("/login");
  });

  it("e-mail fora do padrão é barrado na tela, sem chamar a API", async () => {
    const { requests } = mountApp("/esqueci-senha", ok);

    // passa na checagem nativa do navegador (type="email"), mas a validação do app exige um domínio completo
    await type("E-mail", "ana@exemplo");
    fireEvent.click(await screen.findByRole("button", { name: /enviar link/i }));

    expect(await screen.findByText("E-mail inválido")).toBeTruthy();
    expect(requests.some((r) => r.url === "/api/auth/forgot-password")).toBe(false);
  });

  it("redefinir: envia o token da URL e a nova senha e leva ao login", async () => {
    const { router, requests } = mountApp("/redefinir-senha?token=token-do-email_123", (r) =>
      r.url === "/api/auth/reset-password" ? { status: 200, data: { message: "Senha redefinida" } } : ok(),
    );

    await type("Nova senha", "NovaSenha99");
    await type("Confirmar nova senha", "NovaSenha99");
    fireEvent.click(await screen.findByRole("button", { name: /redefinir senha/i }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    const call = requests.find((r) => r.url === "/api/auth/reset-password");
    expect(call?.method).toBe("POST");
    expect(call?.body).toEqual({ token: "token-do-email_123", newPassword: "NovaSenha99" });
  });

  it("senhas diferentes ou fracas são barradas na tela, sem chamar a API", async () => {
    const { requests } = mountApp("/redefinir-senha?token=abc", ok);

    await type("Nova senha", "NovaSenha99");
    await type("Confirmar nova senha", "OutraSenha77");
    fireEvent.click(await screen.findByRole("button", { name: /redefinir senha/i }));
    expect(await screen.findByText("As senhas não coincidem")).toBeTruthy();

    await type("Nova senha", "somenteletras");
    await type("Confirmar nova senha", "somenteletras");
    fireEvent.click(screen.getByRole("button", { name: /redefinir senha/i }));
    expect(await screen.findByText("Use letras e números na senha")).toBeTruthy();

    expect(requests.some((r) => r.url === "/api/auth/reset-password")).toBe(false);
  });

  it("link inválido ou expirado mostra a mensagem da API e oferece pedir outro", async () => {
    mountApp("/redefinir-senha?token=expirado", (r) =>
      r.url === "/api/auth/reset-password" ? { status: 400, data: { detail: INVALID_LINK } } : ok(),
    );

    await type("Nova senha", "NovaSenha99");
    await type("Confirmar nova senha", "NovaSenha99");
    fireEvent.click(await screen.findByRole("button", { name: /redefinir senha/i }));

    expect(await screen.findByText(INVALID_LINK)).toBeTruthy();
    expect(screen.getByRole("link", { name: /solicitar um novo link/i }).getAttribute("href")).toBe("/esqueci-senha");
  });

  it("sem token na URL não mostra o formulário e leva a pedir um novo link", async () => {
    mountApp("/redefinir-senha", ok);

    expect(await screen.findByText(/link está incompleto/i)).toBeTruthy();
    expect(screen.queryByLabelText("Nova senha")).toBeNull();
    expect(screen.getByRole("link", { name: /solicitar um novo link/i }).getAttribute("href")).toBe("/esqueci-senha");
  });
});
