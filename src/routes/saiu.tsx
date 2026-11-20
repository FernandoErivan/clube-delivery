import { createFileRoute, Link } from "@tanstack/react-router";

import { AuthShell } from "@/components/club/auth-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/saiu")({
  head: () => ({
    meta: [
      { title: "Sessão encerrada — Clube Delivery" },
      { name: "description", content: "Você saiu da sua conta do Clube Delivery com segurança." },
      { property: "og:title", content: "Sessão encerrada — Clube Delivery" },
      { property: "og:description", content: "Sua sessão foi encerrada com segurança. Até a próxima!" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignedOutPage,
});

function SignedOutPage() {
  return (
    <AuthShell title="Você saiu da sua conta" subtitle="Sua sessão foi encerrada com segurança. Até a próxima!">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="hero" size="lg" className="flex-1" asChild>
          <Link to="/login" search={{ redirect: undefined }}>
            Entrar novamente
          </Link>
        </Button>
        <Button variant="outline" size="lg" className="flex-1" asChild>
          <Link to="/">Ver promoções</Link>
        </Button>
      </div>
    </AuthShell>
  );
}
