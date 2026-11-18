import { useNavigate, useRouter } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "@tanstack/react-router";

import { PageLoader } from "./state-views";

/** Protege rotas no navegador: a sessão (JWT) só existe no cliente. */
export function RequireAuth({ children, role }: { children: ReactNode; role?: "ADMIN" }) {
  const { ready, user } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const redirecting = useRef(false);

  useEffect(() => {
    if (!ready) return;
    if (user) {
      redirecting.current = false;
      return;
    }
    // Redireciona UMA única vez por "período sem usuário". Antes, <Navigate search={{ redirect: location.href }}>
    // era re-disparado a cada render: como a URL já tinha mudado para /login?redirect=..., o redirect passava a
    // conter a si mesmo (/login?redirect=%2Flogin%3Fredirect%3D...) em um laço infinito até estourar a memória.
    if (redirecting.current) return;
    redirecting.current = true;
    navigate({ to: "/login", search: { redirect: router.state.location.href }, replace: true });
  }, [ready, user, navigate, router]);

  if (!ready || !user) return <PageLoader />;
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
