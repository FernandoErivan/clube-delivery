import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Store } from "lucide-react";
import { useState } from "react";

import { CategoryChips } from "@/components/club/category-chips";
import { EstablishmentCard } from "@/components/club/establishment-card";
import { PageHeader } from "@/components/club/page-header";
import { PaginationBar } from "@/components/club/pagination-bar";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/club/state-views";
import { Input } from "@/components/ui/input";
import { useDebounced } from "@/hooks/use-debounced";
import { useEstablishmentOptions } from "@/hooks/use-establishment-options";
import { establishmentService } from "@/services/establishmentService";
import { definedOnly } from "@/lib/params";

export const Route = createFileRoute("/estabelecimentos/")({
  head: () => ({
    meta: [
      { title: "Restaurantes parceiros — Clube Delivery" },
      {
        name: "description",
        content: "Conheça os restaurantes e lojas parceiras do Clube Delivery e veja suas promoções.",
      },
      { property: "og:title", content: "Restaurantes parceiros — Clube Delivery" },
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Parceiros"
        title="Restaurantes"
        description="Restaurantes e lojas onde seus cupons valem desconto."
      />

      <div className="relative mb-4 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setPage(0);
          }}
          placeholder="Buscar pelo nome..."
          className="h-12 border-ink pl-10 shadow-pop-sm"
          aria-label="Buscar estabelecimentos"
        />
      </div>
      <CategoryChips
        className="mb-6"
        categories={categories}
        value={category}
        onChange={(c) => {
          setCategory(c);
          setPage(0);
        }}
      />

      {query.isPending ? (
        <CardGridSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.content.length === 0 ? (
        <EmptyState icon={<Store className="size-7" />} title="Nenhum restaurante encontrado" description="Ajuste a busca ou escolha outra categoria." />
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
