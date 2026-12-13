import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { useState } from "react";

import heroImage from "@/assets/hero-delivery.jpg";
import { EstablishmentCard } from "@/components/club/establishment-card";
import { PaginationBar } from "@/components/club/pagination-bar";
import { PromotionCard } from "@/components/club/promotion-card";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/club/state-views";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { useDebounced } from "@/hooks/use-debounced";
import { useEstablishmentOptions } from "@/hooks/use-establishment-options";
import { promotionService } from "@/services/promotionService";
import { definedOnly } from "@/lib/params";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Clube Delivery — Promoções ativas dos restaurantes parceiros" },
      {
        name: "description",
        content:
          "Veja as promoções ativas agora, filtre por categoria ou restaurante e resgate seu cupom de desconto.",
      },
      { property: "og:title", content: "Clube Delivery — Promoções ativas" },
      {
        property: "og:description",
        content: "Descontos exclusivos em restaurantes parceiros. Resgate e use no seu pedido.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ALL = "__all__";

function Index() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>(ALL);
  const [establishmentId, setEstablishmentId] = useState<string>(ALL);
  const [page, setPage] = useState(0);
  const debouncedQ = useDebounced(q);

  const { establishments, categories } = useEstablishmentOptions();

  const params = definedOnly({
    q: debouncedQ.trim() || undefined,
    category: category === ALL ? undefined : category,
    establishmentId: establishmentId === ALL ? undefined : Number(establishmentId),
    page,
    size: 12,
    sort: ["expiresAt,ASC"],
  });

  const promotions = useQuery({
    queryKey: ["promotions", params],
    queryFn: () => promotionService.list(params),
    placeholderData: keepPreviousData,
  });

  const hasFilters = !!q || category !== ALL || establishmentId !== ALL;
  const resetFilters = () => {
    setQ("");
    setCategory(ALL);
    setEstablishmentId(ALL);
    setPage(0);
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-hero border-b-2 border-ink">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-highlight px-3 py-1 text-xs font-bold uppercase tracking-wider text-highlight-foreground shadow-pop-sm">
              <Sparkles className="size-3.5" /> Clube de vantagens
            </span>
            <h1 className="mt-6 text-5xl font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl">
              Fome de <span className="text-primary">desconto</span>? Pede que o clube paga a parte.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">
              Resgate cupons exclusivos dos restaurantes parceiros e aplique no seu próximo pedido em
              segundos.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="hero" size="xl" asChild>
                <a href="#promocoes">
                  Ver promoções <ArrowRight />
                </a>
              </Button>
              {!user && (
                <Button variant="sticker" size="xl" asChild>
                  <Link to="/cadastro">Entrar para o clube</Link>
                </Button>
              )}
            </div>
          </div>
          <div className="relative">
            <img
              src={heroImage}
              alt="Ilustração de hambúrguer, pizza, sushi, açaí, moto de entrega e cupons de desconto"
              width={1280}
              height={1024}
              className="w-full animate-float rounded-3xl border-2 border-ink shadow-pop-lg"
            />
          </div>
        </div>
      </section>

      {/* Promoções */}
      <section id="promocoes" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-14 sm:px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Rolando agora</p>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Promoções ativas</h2>
          </div>
          {promotions.data && (
            <p className="text-sm font-medium text-muted-foreground">
              {promotions.data.page.totalElements} promoç
              {promotions.data.page.totalElements === 1 ? "ão" : "ões"} disponíve
              {promotions.data.page.totalElements === 1 ? "l" : "is"}
            </p>
          )}
        </div>

        <div className="mb-8 grid gap-3 rounded-2xl border-2 border-ink bg-card p-3 shadow-pop-sm md:grid-cols-[1fr_200px_220px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
              placeholder="Buscar promoção, prato ou restaurante..."
              className="h-11 pl-9"
              aria-label="Buscar promoções"
            />
          </div>
          <Select
            value={category}
            onValueChange={(v) => {
              setCategory(v);
              setPage(0);
            }}
          >
            <SelectTrigger className="h-11" aria-label="Categoria">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todas as categorias</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={establishmentId}
            onValueChange={(v) => {
              setEstablishmentId(v);
              setPage(0);
            }}
          >
            <SelectTrigger className="h-11" aria-label="Estabelecimento">
              <SelectValue placeholder="Estabelecimento" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todos os restaurantes</SelectItem>
              {establishments.map((e) => (
                <SelectItem key={e.id} value={String(e.id)}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" className="h-11" onClick={resetFilters} disabled={!hasFilters}>
            <X /> Limpar
          </Button>
        </div>

        {promotions.isPending ? (
          <CardGridSkeleton />
        ) : promotions.isError ? (
          <ErrorState error={promotions.error} onRetry={() => promotions.refetch()} />
        ) : promotions.data.content.length === 0 ? (
          <EmptyState
            title="Nenhuma promoção encontrada"
            description={
              hasFilters
                ? "Tente outros filtros ou limpe a busca."
                : "Novas promoções aparecem aqui assim que forem publicadas."
            }
            action={
              hasFilters ? (
                <Button variant="sticker" size="sm" onClick={resetFilters}>
                  Limpar filtros
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {promotions.data.content.map((p, i) => (
                <PromotionCard key={p.id} promotion={p} index={i} />
              ))}
            </div>
            <PaginationBar
              page={promotions.data.page}
              onChange={(p) => {
                setPage(p);
                document.getElementById("promocoes")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </>
        )}
      </section>

      {/* Parceiros */}
      {establishments.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Parceiros</p>
              <h2 className="text-3xl font-extrabold sm:text-4xl">Onde usar seus cupons</h2>
            </div>
            <Button variant="link" asChild>
              <Link to="/estabelecimentos">
                Ver todos <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {establishments.slice(0, 6).map((e, i) => (
              <EstablishmentCard key={e.id} establishment={e} index={i} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
