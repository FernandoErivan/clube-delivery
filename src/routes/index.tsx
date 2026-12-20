import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import heroImage from "@/assets/hero-delivery.jpg";
import { CategoryChips } from "@/components/club/category-chips";
import { EstablishmentCard } from "@/components/club/establishment-card";
import { PaginationBar } from "@/components/club/pagination-bar";
import { PromotionCard } from "@/components/club/promotion-card";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/club/state-views";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
          "Veja as promoções ativas agora, escolha uma categoria e pegue seu cupom de desconto.",
      },
      { property: "og:title", content: "Clube Delivery — Promoções ativas" },
      {
        property: "og:description",
        content: "Descontos exclusivos em restaurantes parceiros. Pegue o cupom e use no seu pedido.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  { title: "Escolha uma promoção", text: "Veja as ofertas dos restaurantes e abra a que você gostar." },
  { title: "Pegue o cupom", text: "Toque em “Pegar cupom”. Ele fica salvo em Meus cupons." },
  { title: "Use no seu pedido", text: "Na hora de pedir, informe o código do cupom no restaurante." },
];

function Index() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [page, setPage] = useState(0);
  const debouncedQ = useDebounced(q);

  const { establishments, categories } = useEstablishmentOptions();

  const params = definedOnly({
    q: debouncedQ.trim() || undefined,
    category,
    page,
    size: 12,
    sort: ["expiresAt,ASC"],
  });

  const promotions = useQuery({
    queryKey: ["promotions", params],
    queryFn: () => promotionService.list(params),
    placeholderData: keepPreviousData,
  });

  const hasFilters = !!q || !!category;
  const resetFilters = () => {
    setQ("");
    setCategory(undefined);
    setPage(0);
  };
  const goToPromotions = () =>
    document.getElementById("promocoes")?.scrollIntoView({ behavior: "smooth" });
  // A lista já filtra enquanto a pessoa digita; "Buscar" (ou Enter) só leva a vista até os resultados.
  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    goToPromotions();
  };

  return (
    <>
      {/* Topo compacto: busca grande + atalhos de categoria, para ver promoções logo na primeira tela */}
      <section className="bg-hero border-b-2 border-ink">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[1.25fr_1fr] lg:py-12">
          {/* min-w-0: sem isso, a fileira de chips (que rola) alarga a coluna e a página rola para o lado */}
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              Fome de desconto? Pegue seu cupom.
            </h1>
            <p className="mt-2 max-w-xl text-lg text-muted-foreground">
              Escolha uma promoção, pegue o cupom e use no seu pedido.
            </p>

            <form role="search" onSubmit={handleSearch} className="mt-5 flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(0);
                  }}
                  placeholder="Buscar promoção"
                  className="h-14 border-ink bg-card pl-12 text-lg shadow-pop-sm md:text-lg"
                  aria-label="Buscar promoção, prato ou restaurante"
                />
              </div>
              <Button type="submit" variant="hero" size="lg" className="h-14 px-5 sm:px-8">
                Buscar
              </Button>
            </form>

            <CategoryChips
              className="mt-4"
              categories={categories}
              value={category}
              onChange={(c) => {
                setCategory(c);
                setPage(0);
              }}
            />
          </div>
          <div className="relative hidden lg:block">
            <img
              src={heroImage}
              alt="Ilustração de hambúrguer, pizza, sushi, açaí, moto de entrega e cupons de desconto"
              width={1280}
              height={1024}
              className="w-full rounded-3xl border-2 border-ink shadow-pop-lg"
            />
          </div>
        </div>
      </section>

      {/* Promoções */}
      <section id="promocoes" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Promoções ativas</h2>
            {promotions.data && (
              <p className="mt-1 text-base font-medium text-muted-foreground">
                {promotions.data.page.totalElements} promoç
                {promotions.data.page.totalElements === 1 ? "ão" : "ões"} disponíve
                {promotions.data.page.totalElements === 1 ? "l" : "is"}
              </p>
            )}
          </div>
          {hasFilters && (
            <Button variant="sticker" size="sm" className="self-start sm:self-auto" onClick={resetFilters}>
              Limpar busca e categoria
            </Button>
          )}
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
                ? "Tente outra categoria ou limpe a busca."
                : "Novas promoções aparecem aqui assim que forem publicadas."
            }
            action={
              hasFilters ? (
                <Button variant="sticker" size="sm" onClick={resetFilters}>
                  Limpar busca e categoria
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {promotions.data.content.map((p, i) => (
                <PromotionCard key={p.id} promotion={p} index={i} />
              ))}
            </div>
            <PaginationBar
              page={promotions.data.page}
              onChange={(p) => {
                setPage(p);
                goToPromotions();
              }}
            />
          </>
        )}
      </section>

      {/* Como funciona */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20" aria-labelledby="como-funciona">
        <h2 id="como-funciona" className="mb-5 text-3xl font-extrabold sm:text-4xl">
          Como funciona
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4 rounded-2xl sticker bg-card p-5">
              <span
                aria-hidden
                className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-highlight font-display text-xl font-extrabold text-highlight-foreground"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className="mt-1 text-base text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        {!user && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="hero" size="lg" asChild>
              <Link to="/cadastro">Criar conta grátis</Link>
            </Button>
            <p className="text-base text-muted-foreground">Para pegar cupons, você precisa de uma conta.</p>
          </div>
        )}
      </section>

      {/* Parceiros */}
      {establishments.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Onde usar seus cupons</h2>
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
