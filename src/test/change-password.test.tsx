import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Route as RootRoute } from "@/routes/__root";
import { routeTree } from "@/routeTree.gen";
import { api } from "@/services/api";
import { sessionFromAuthResponse, tokenStorage } from "@/services/tokenStorage";

type Recorded = { method: string; url: string; body: unknown };
type Reply = { status: number; data: unknown };

const USER = { id: 9, name: "Maria Souza", email: "maria@exemplo.com", phone: "11999990000", role: "USER" as const };
const EMPTY_PAGE = { content: [], page: { size: 20, number: 0, totalElements: 0, totalPages: 0 } };
const NEW_SESSION = { accessToken: "token-novo", tokenType: "Bearer", expiresInSeconds: 7200, user: USER };
const WRONG_CURRENT = "A senha atual está incorreta";

/** Monta o app inteiro com a pessoa já logada (token "token-antigo") e uma API falsa que registra as chamadas. */
function mountApp(respond: (r: Recorded) => Reply | undefined) {
  const requests: Recorded[] = [];
  api.defaults.adapter = async (config) => {
    const record: Recorded = {
      method: (config.method ?? "get").toUpperCase(),
      url: config.url ?? "",
      body: typeof config.data === "string" ? JSON.parse(config.data) : undefined,
    };
    requests.push(record);
    const reply: Reply =
      respond(record) ?? (record.url === "/api/users/me" ? { status: 200, data: USER } : { status: 200, data: EMPTY_PAGE });
    const response = { data: reply.data, status: reply.status, statusText: String(reply.status), headers: {}, config };
    if (reply.status >= 400) {
      throw Object.assign(new Error(`HTTP ${reply.status}`), { isAxiosError: true, config, response });
    }
    return response;
  };

  window.localStorage.clear();
  tokenStorage.set(
    sessionFromAuthResponse({ accessToken: "token-antigo", tokenType: "Bearer", expiresInSeconds: 7200, user: USER }),
  );
  RootRoute.update({ shellComponent: ({ children }: { children: ReactNode }) => <>{children}</> } as never);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/perfil"] }),
    context: { queryClient },
  });
  render(<RouterProvider router={router} />);
  return { router, requests };
}

/** A rota carrega de forma assíncrona: espera o campo aparecer antes de digitar. */
const type = async (label: string, value: string) =>
  fireEvent.change(await screen.findByLabelText(label), { target: { value } });
const submit = async () => fireEvent.click(await screen.findByRole("button", { name: /alterar senha/i }));
const passwordCalls = (requests: Recorded[]) => requests.filter((r) => r.url === "/api/users/me/password");
const storedToken = () => tokenStorage.getToken();

describe("troca de senha com o usuário logado", () => {
  beforeEach(() => {
    (globalThis as Record<string, unknown>)["IS_REACT_ACT_ENVIRONMENT"] = false;
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("envia a senha atual e a nova, guarda o token novo e limpa o formulário", async () => {
    const { router, requests } = mountApp((r) =>
      r.url === "/api/users/me/password" ? { status: 200, data: NEW_SESSION } : undefined,
    );

    await type("Senha atual", "SenhaAtual1");
    await type("Nova senha", "NovaSenha99");
    await type("Confirmar nova senha", "NovaSenha99");
    await submit();

    // o token novo substitui o antigo (o antigo deixou de valer no servidor), sem sair da tela
    await waitFor(() => expect(storedToken()).toBe("token-novo"));
    const [call] = passwordCalls(requests);
    expect(call?.method).toBe("PUT");
    expect(call?.body).toEqual({ currentPassword: "SenhaAtual1", newPassword: "NovaSenha99" }); // sem a confirmação
    await waitFor(async () => expect(((await screen.findByLabelText("Senha atual")) as HTMLInputElement).value).toBe(""));
    expect(router.state.location.pathname).toBe("/perfil");
  });

  it("senha atual incorreta (422) aparece no campo e NÃO desloga a pessoa", async () => {
    const { router } = mountApp((r) =>
      r.url === "/api/users/me/password"
        ? { status: 422, data: { status: 422, detail: WRONG_CURRENT, fields: { currentPassword: WRONG_CURRENT } } }
        : undefined,
    );

    await type("Senha atual", "SenhaErrada77");
    await type("Nova senha", "NovaSenha99");
    await type("Confirmar nova senha", "NovaSenha99");
    await submit();

    expect(await screen.findByText(WRONG_CURRENT)).toBeTruthy();
    expect(storedToken()).toBe("token-antigo"); // a sessão continua a mesma
    expect(router.state.location.pathname).toBe("/perfil");
  });

  it("senhas diferentes ou fracas são barradas na tela, sem chamar a API", async () => {
    const { requests } = mountApp(() => undefined);

    await type("Senha atual", "SenhaAtual1");
    await type("Nova senha", "NovaSenha99");
    await type("Confirmar nova senha", "Diferente99");
    await submit();
    expect(await screen.findByText("As senhas não coincidem")).toBeTruthy();

    await type("Nova senha", "abc");
    await type("Confirmar nova senha", "abc");
    await submit();
    expect(await screen.findByText("A senha precisa ter pelo menos 8 caracteres")).toBeTruthy();

    expect(passwordCalls(requests)).toHaveLength(0);
  });

  it("nova senha igual à atual é barrada na tela, sem chamar a API", async () => {
    const { requests } = mountApp(() => undefined);

    await type("Senha atual", "SenhaAtual1");
    await type("Nova senha", "SenhaAtual1");
    await type("Confirmar nova senha", "SenhaAtual1");
    await submit();

    expect(await screen.findByText("A nova senha precisa ser diferente da atual")).toBeTruthy();
    expect(passwordCalls(requests)).toHaveLength(0);
  });
});
