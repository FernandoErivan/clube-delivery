import { Navigate, useLocation } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "@tanstack/react-router";

import { PageLoader } from "./state-views";

/** Protege rotas no navegador: a sessão (JWT) só existe no cliente. */
export function RequireAuth({ children, role }: { children: ReactNode; role?: "ADMIN" }) {
  const { ready, user } = useAuth();
  const location = useLocation();

  if (!ready) return <PageLoader />;
  if (!user) return <Navigate to="/login" search={{ redirect: location.href }} replace />;
  if (role && user.role !== role) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
        <ShieldAlert className="size-12 text-destructive" />
        <h1 className="text-2xl font-extrabold">Acesso restrito</h1>
        <p className="text-muted-foreground">Esta área é exclusiva para administradores do clube.</p>
        <Button variant="hero" asChild>
          <Link to="/">Voltar às promoções</Link>
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}
