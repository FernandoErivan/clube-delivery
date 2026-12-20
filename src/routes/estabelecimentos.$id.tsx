import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Tag } from "lucide-react";

import { EstablishmentAvatar } from "@/components/club/establishment-avatar";
import { PromotionCard } from "@/components/club/promotion-card";
import { CardGridSkeleton, EmptyState, ErrorState, PageLoader } from "@/components/club/state-views";
import { Button } from "@/components/ui/button";
import { establishmentService } from "@/services/establishmentService";
import { promotionService } from "@/services/promotionService";

export const Route = createFileRoute("/estabelecimentos/$id")({
  head: () => ({
    meta: [
      { title: "Estabelecimento parceiro — Clube Delivery" },
      { name: "description", content: "Detalhes do estabelecimento e promoções ativas no Clube Delivery." },
      { property: "og:title", content: "Estabelecimento parceiro — Clube Delivery" },
      { property: "og:description", content: "Veja as promoções ativas deste parceiro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EstablishmentDetail,
});

function EstablishmentDetail() {
  const { id } = Route.useParams();
  const numericId = Number(id);

  const establishment = useQuery({
    queryKey: ["establishment", numericId],
    queryFn: () => establishmentService.get(numericId),
  });
  const promotions = useQuery({
    queryKey: ["promotions", { establishmentId: numericId }],
    queryFn: () => promotionService.list({ establishmentId: numericId, size: 50, sort: ["expiresAt,ASC"] }),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link to="/estabelecimentos"><ArrowLeft /> Estabelecimentos</Link>
      </Button>

      {establishment.isPending ? (
        <PageLoader />
      ) : establishment.isError ? (
        <ErrorState error={establishment.error} onRetry={() => establishment.refetch()} />
      ) : (
        <div className="mb-12 flex flex-col gap-6 rounded-3xl border-2 border-ink bg-card p-6 shadow-pop sm:flex-row sm:items-center sm:p-8">
          <EstablishmentAvatar
            name={establishment.data.name}
            imageUrl={establishment.data.imageUrl}
            className="size-24 shrink-0 text-4xl sm:size-28"
          />
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground">
              <Tag className="size-3" /> {establishment.data.category}
            </span>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{establishment.data.name}</h1>
            {establishment.data.description && (
              <p className="mt-2 max-w-2xl text-muted-foreground">{establishment.data.description}</p>
            )}
          </div>
        </div>
      )}

      <h2 className="mb-6 text-2xl font-extrabold">Promoções disponíveis</h2>
      {promotions.isPending ? (
        <CardGridSkeleton count={3} />
      ) : promotions.isError ? (
        <ErrorState error={promotions.error} onRetry={() => promotions.refetch()} />
      ) : promotions.data.content.length === 0 ? (
        <EmptyState title="Sem promoções no momento" description="Volte em breve: novos descontos podem aparecer a qualquer hora." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {promotions.data.content.map((p, i) => (
            <PromotionCard key={p.id} promotion={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
