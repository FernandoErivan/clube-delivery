import { Link } from "@tanstack/react-router";
import { House, LayoutDashboard, LogIn, Store, Ticket, User } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";

// Cada aba tem ícone + texto (sem depender só do ícone) e mais de 44px de altura.
const tabClass =
  "flex min-h-14 flex-1 flex-col items-center justify-start gap-0.5 rounded-xl px-0.5 pb-1 pt-2 text-center text-[0.8125rem] font-bold leading-tight transition-colors aria-[current=page]:bg-ink aria-[current=page]:text-ink-foreground [&:not([aria-current='page'])]:text-foreground [&_svg]:size-6";

/** Barra de abas fixa na parte de baixo da tela. Só aparece no celular (abaixo de "md"). */
export function MobileTabBar() {
  const { user, isAdmin, ready } = useAuth();
  if (!ready) return null;

  return (
    <nav
      aria-label="Menu do celular"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-background md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="mx-auto flex max-w-xl items-stretch gap-1 px-2 py-1.5">
        <li className="flex flex-1">
          <Link to="/" className={tabClass} activeOptions={{ exact: true }}>
            <House aria-hidden /> Início
          </Link>
        </li>
        <li className="flex flex-1">
          <Link to="/estabelecimentos" className={tabClass}>
            <Store aria-hidden /> Restaurantes
          </Link>
        </li>
        {user ? (
          <>
            <li className="flex flex-1">
              <Link to="/meus-cupons" className={tabClass}>
                <Ticket aria-hidden /> Meus cupons
              </Link>
            </li>
            <li className="flex flex-1">
              <Link to="/perfil" className={tabClass}>
                <User aria-hidden /> Perfil
              </Link>
            </li>
            {isAdmin && (
              <li className="flex flex-1">
                <Link to="/admin" className={tabClass}>
                  <LayoutDashboard aria-hidden /> Admin
                </Link>
              </li>
            )}
          </>
        ) : (
          <li className="flex flex-1">
            <Link to="/login" search={{}} className={tabClass}>
              <LogIn aria-hidden /> Entrar
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
