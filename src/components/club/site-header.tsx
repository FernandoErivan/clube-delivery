import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Menu, Ticket, User } from "lucide-react";
import { useState } from "react";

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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { initials } from "@/lib/format";

import { Logo } from "./logo";

const navLinkClass =
  "rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";
const navActiveClass = "bg-ink text-ink-foreground hover:bg-ink hover:text-ink-foreground";

export function SiteHeader() {
  const { user, isAdmin, ready, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    setOpen(false);
    // Primeiro sai da rota (protegida ou não) e SÓ DEPOIS limpa a sessão: assim nenhuma guarda de rota
    // (RequireAuth) enxerga o "sem usuário" enquanto ainda está montada e não disputa o redirecionamento.
    await navigate({ to: "/saiu", replace: true });
    logout();
  };

  const links = (
    <>
      <Link to="/" className={navLinkClass} activeProps={{ className: navActiveClass }} activeOptions={{ exact: true }} onClick={() => setOpen(false)}>
        Promoções
      </Link>
      <Link to="/estabelecimentos" className={navLinkClass} activeProps={{ className: navActiveClass }} onClick={() => setOpen(false)}>
        Estabelecimentos
      </Link>
      {user && (
        <Link to="/meus-cupons" className={navLinkClass} activeProps={{ className: navActiveClass }} onClick={() => setOpen(false)}>
          Meus cupons
        </Link>
      )}
      {isAdmin && (
        <Link to="/admin" className={navLinkClass} activeProps={{ className: navActiveClass }} onClick={() => setOpen(false)}>
          Admin
        </Link>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">{links}</nav>

        <div className="flex items-center gap-2">
          {!ready ? (
            <div className="h-9 w-24" aria-hidden />
          ) : user ? (
            <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full border-2 border-ink bg-card py-1 pl-1 pr-3 shadow-pop-sm transition-transform hover:-translate-y-0.5">
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-highlight text-xs font-bold text-highlight-foreground">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/meus-cupons"><Ticket /> Meus cupons</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/perfil"><User /> Meu perfil</Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin"><LayoutDashboard /> Painel admin</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                  <LogOut /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" className="hidden md:inline-flex" onClick={handleLogout}>
              <LogOut /> Sair
            </Button>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" asChild>
                <Link to="/login" search={{ redirect: undefined }}>Entrar</Link>
              </Button>
              <Button variant="hero" asChild>
                <Link to="/cadastro">Criar conta</Link>
              </Button>
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="sticker" size="icon" className="md:hidden" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-background">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1 px-4">{links}</nav>
              {ready && !user && (
                <div className="mt-6 flex flex-col gap-2 px-4">
                  <Button variant="sticker" asChild onClick={() => setOpen(false)}>
                    <Link to="/login" search={{ redirect: undefined }}>Entrar</Link>
                  </Button>
                  <Button variant="hero" asChild onClick={() => setOpen(false)}>
                    <Link to="/cadastro">Criar conta</Link>
                  </Button>
                </div>
              )}
              {user && (
                <div className="mt-6 flex flex-col gap-1 px-4">
                  <Link to="/perfil" className={navLinkClass} onClick={() => setOpen(false)}>Meu perfil</Link>
                  <button onClick={handleLogout} className={`${navLinkClass} text-left text-destructive`}>Sair</button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
