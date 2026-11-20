import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Store } from "lucide-react";
import { useState } from "react";

import { EstablishmentCard } from "@/components/club/establishment-card";
import { PageHeader } from "@/components/club/page-header";
import { PaginationBar } from "@/components/club/pagination-bar";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/club/state-views";
import { Input } from "@/components/ui/input";
import { useDebounced } from "@/hooks/use-debounced";
import { useEstablishmentOptions } from "@/hooks/use-establishment-options";
import { cn } from "@/lib/utils";
import { establishmentService } from "@/services/establishmentService";
import { definedOnly } from "@/lib/params";

export const Route = createFileRoute("/estabelecimentos/")({
  head: () => ({
    meta: [
      { title: "Estabelecimentos parceiros — Clube Delivery" },
      {
        name: "description",
        content: "Conheça os restaurantes e lojas parceiras do Clube Delivery e veja suas promoções.",
      },
      { property: "og:title", content: "Estabelecimentos parceiros — Clube Delivery" },
      {
        property: "og:description",
        content: "Restaurantes e lojas onde você usa os cupons do Clube Delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EstablishmentsPage,
});

function EstablishmentsPage() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [page, setPage] = useState(0);
  const debouncedName = useDebounced(name);
  const { categories } = useEstablishmentOptions();

  const params = definedOnly({
    name: debouncedName.trim() || undefined,
    category,
    page,
    size: 18,
    sort: ["name,ASC"],
  });
  const query = useQuery({
    queryKey: ["establishments", params],
    queryFn: () => establishmentService.list(params),
    placeholderData: keepPreviousData,
  });

  const chip = (active: boolean) =>
    cn(
      "rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-all",
      active
        ? "border-ink bg-ink text-ink-foreground shadow-pop-sm"
        : "border-border bg-card hover:border-ink",
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Parceiros"
        title="Estabelecimentos"
        description="Restaurantes e lojas onde seus cupons valem desconto."
      />

      <div className="mb-4 relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setPage(0);
          }}
          placeholder="Buscar pelo nome..."
          className="h-11 border-2 border-ink pl-9 shadow-pop-sm"
          aria-label="Buscar estabelecimentos"
        />
      </div>
      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <button className={chip(!category)} onClick={() => { setCategory(undefined); setPage(0); }}>
            Todos
          </button>
          {categories.map((c) => (
            <button key={c} className={chip(category === c)} onClick={() => { setCategory(c); setPage(0); }}>
              {c}
            </button>
          ))}
        </div>
      )}

      {query.isPending ? (
        <CardGridSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.content.length === 0 ? (
        <EmptyState icon={<Store className="size-7" />} title="Nenhum estabelecimento encontrado" description="Ajuste a busca ou escolha outra categoria." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {query.data.content.map((e, i) => (
              <EstablishmentCard key={e.id} establishment={e} index={i} />
            ))}
          </div>
          <PaginationBar page={query.data.page} onChange={setPage} />
        </>
      )}
    </div>
  );
}
