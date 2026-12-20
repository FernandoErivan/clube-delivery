import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { BarChart3, Store, Tags } from "lucide-react";

import { RequireAuth } from "@/components/club/require-auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel administrativo — Clube Delivery" },
      { name: "description", content: "Gestão de promoções, estabelecimentos e indicadores do Clube Delivery." },
      { property: "og:title", content: "Painel administrativo — Clube Delivery" },
      { property: "og:description", content: "Gestão do Clube Delivery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

// Item ativo (aria-current="page"): fundo marrom + texto creme. Os demais: texto escuro.
const tab =
  "flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-base font-semibold transition-colors aria-[current=page]:bg-ink aria-[current=page]:text-ink-foreground [&:not([aria-current='page'])]:text-foreground [&:not([aria-current='page'])]:hover:bg-accent";

function AdminLayout() {
  return (
    <RequireAuth role="ADMIN">
      <div className="border-b-2 border-ink bg-card">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          <span className="mr-2 hidden rounded-md bg-primary px-2 py-1 text-sm font-bold uppercase tracking-wider text-primary-foreground sm:inline">
            Admin
          </span>
          <Link to="/admin" className={tab} activeOptions={{ exact: true }}>
            <BarChart3 className="size-5" /> Indicadores
          </Link>
          <Link to="/admin/promocoes" className={tab}>
            <Tags className="size-5" /> Promoções
          </Link>
          <Link to="/admin/estabelecimentos" className={tab}>
            <Store className="size-5" /> Estabelecimentos
          </Link>
        </div>
      </div>
      <Outlet />
    </RequireAuth>
  );
}
