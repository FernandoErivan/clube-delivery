import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Ticket, User } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { initials } from "@/lib/format";

import { Logo } from "./logo";

// O TanStack Router marca o link ativo com aria-current="page"; é isso que decide as cores.
// Inativo: texto escuro. Ativo: fundo marrom com texto creme (14:1). Usar um critério só evita
// duas classes de cor brigando (qual vence dependeria da ordem interna do Tailwind).
const navLinkClass =
  "inline-flex min-h-11 items-center rounded-full px-5 text-base font-semibold transition-colors aria-[current=page]:bg-ink aria-[current=page]:text-ink-foreground [&:not([aria-current='page'])]:text-foreground [&:not([aria-current='page'])]:hover:bg-accent";

export function SiteHeader() {
  const { user, isAdmin, ready, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    // Primeiro sai da rota (protegida ou não) e SÓ DEPOIS limpa a sessão: assim nenhuma guarda de rota
    // (RequireAuth) enxerga o "sem usuário" enquanto ainda está montada e não disputa o redirecionamento.
    await navigate({ to: "/saiu", replace: true });
    logout();
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />

        {/* Navegação do computador. No celular, quem navega é a barra de abas fixa embaixo. */}
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          <Link to="/" className={navLinkClass} activeOptions={{ exact: true }}>
            Promoções
          </Link>
          <Link to="/estabelecimentos" className={navLinkClass}>
            Restaurantes
          </Link>
          {user && (
            <Link to="/meus-cupons" className={navLinkClass}>
              Meus cupons
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={navLinkClass}>
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {!ready ? (
            <div className="h-11 w-24" aria-hidden />
          ) : user ? (
            <>
              {/* Menu da conta: só no computador (no celular, o "Perfil" está na barra de abas). */}
              <div className="hidden md:block">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-card py-1 pl-1 pr-4 shadow-pop-sm transition-transform hover:-translate-y-0.5">
                      <Avatar className="size-8">
                        <AvatarFallback className="bg-highlight text-sm font-bold text-highlight-foreground">
                          {initials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="max-w-32 truncate text-base font-semibold">
                        {user.name.split(" ")[0]}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel>
                      <p className="truncate font-semibold">{user.name}</p>
                      <p className="truncate text-sm font-normal text-muted-foreground">{user.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="min-h-11 text-base">
                      <Link to="/meus-cupons"><Ticket /> Meus cupons</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="min-h-11 text-base">
                      <Link to="/perfil"><User /> Meu perfil</Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem asChild className="min-h-11 text-base">
                        <Link to="/admin"><LayoutDashboard /> Painel admin</Link>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              {/* "Sair" sempre à vista, no celular e no computador. */}
              <Button variant="sticker" onClick={handleLogout}>
                <LogOut /> Sair
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" className="hidden sm:inline-flex" asChild>
                <Link to="/login" search={{}}>Entrar</Link>
              </Button>
              <Button variant="hero" asChild>
                <Link to="/cadastro">Criar conta</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
