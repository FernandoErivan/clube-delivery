import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { onUnauthorized } from "@/services/api";
import { authService } from "@/services/authService";
import { sessionFromAuthResponse, tokenStorage } from "@/services/tokenStorage";
import type { ChangePasswordRequest, LoginRequest, RegisterRequest, UserResponse } from "@/services/types";
import { userService } from "@/services/userService";

interface AuthContextValue {
  user: UserResponse | null;
  /** true depois que a sessão salva no navegador foi lida */
  ready: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (body: LoginRequest) => Promise<UserResponse>;
  register: (body: RegisterRequest) => Promise<UserResponse>;
  logout: () => void;
  setUser: (user: UserResponse) => void;
  /** Troca a senha e mantém esta sessão logada com o token novo (os outros aparelhos são desconectados). */
  changePassword: (body: ChangePasswordRequest) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUserState] = useState<UserResponse | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const session = tokenStorage.get();
    setUserState(session?.user ?? null);
    setReady(true);
    if (session) {
      // Sincroniza dados/perfil com o back-end
      userService
        .me()
        .then((fresh) => {
          tokenStorage.updateUser(fresh);
          setUserState(fresh);
        })
        .catch(() => undefined);
    }
    const unsubscribe = onUnauthorized(() => setUserState(null));
    return () => {
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (body: LoginRequest) => {
    const res = await authService.login(body);
    tokenStorage.set(sessionFromAuthResponse(res));
    setUserState(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (body: RegisterRequest) => {
    const res = await authService.register(body);
    tokenStorage.set(sessionFromAuthResponse(res));
    setUserState(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    // Guarda o token antes de limpar a sessão: a revogação no servidor roda "em segundo plano",
    // então a tela não espera (e não trava se a API do Render estiver acordando).
    const token = tokenStorage.getToken();
    tokenStorage.clear();
    setUserState(null);
    if (token) {
      authService.logout(token).catch(() => undefined);
    }
    queryClient.removeQueries({ queryKey: ["me"] });
    queryClient.removeQueries({ queryKey: ["coupons"] });
    queryClient.removeQueries({ queryKey: ["admin"] });
  }, [queryClient]);

  const setUser = useCallback((u: UserResponse) => {
    tokenStorage.updateUser(u);
    setUserState(u);
  }, []);

  const changePassword = useCallback(async (body: ChangePasswordRequest) => {
    const res = await userService.changePassword(body);
    // A troca invalidou o token antigo no servidor: guarda o novo NA HORA, antes de qualquer outra chamada,
    // senão a próxima requisição sairia com o token antigo, levaria 401 e deslogaria a pessoa.
    tokenStorage.set(sessionFromAuthResponse(res));
    setUserState(res.user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      isAuthenticated: !!user,
      isAdmin: user?.role === "ADMIN",
      login,
      register,
      logout,
      setUser,
      changePassword,
    }),
    [user, ready, login, register, logout, setUser, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  return ctx;
}
