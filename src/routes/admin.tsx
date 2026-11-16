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

const tab =
  "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";
const tabActive = "bg-ink text-ink-foreground hover:bg-ink hover:text-ink-foreground";

function AdminLayout() {
  return (
    <RequireAuth role="ADMIN">
      <div className="border-b-2 border-ink bg-card">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          <span className="mr-2 hidden rounded-md bg-primary px-2 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground sm:inline">
            Admin
          </span>
          <Link to="/admin" className={tab} activeProps={{ className: tabActive }} activeOptions={{ exact: true }}>
            <BarChart3 className="size-4" /> Indicadores
          </Link>
          <Link to="/admin/promocoes" className={tab} activeProps={{ className: tabActive }}>
            <Tags className="size-4" /> Promoções
          </Link>
          <Link to="/admin/estabelecimentos" className={tab} activeProps={{ className: tabActive }}>
            <Store className="size-4" /> Estabelecimentos
          </Link>
        </div>
      </div>
      <Outlet />
    </RequireAuth>
  );
}
