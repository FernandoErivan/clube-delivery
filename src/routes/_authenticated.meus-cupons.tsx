import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Ticket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CouponTicket } from "@/components/club/coupon-ticket";
import { PageHeader } from "@/components/club/page-header";
import { PaginationBar } from "@/components/club/pagination-bar";
import { EmptyState, ErrorState } from "@/components/club/state-views";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiErrorMessage } from "@/services/api";
import { couponService } from "@/services/couponService";
import type { CouponResponse, CouponStatus } from "@/services/types";
import { definedOnly } from "@/lib/params";

export const Route = createFileRoute("/_authenticated/meus-cupons")({
  head: () => ({
    meta: [
      { title: "Meus cupons — Clube Delivery" },
      { name: "description", content: "Veja, copie e use os cupons que você resgatou no Clube Delivery." },
      { property: "og:title", content: "Meus cupons — Clube Delivery" },
      { property: "og:description", content: "Seus cupons de desconto resgatados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyCouponsPage,
});

type Filter = "ALL" | CouponStatus;

function MyCouponsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(0);
  const [confirm, setConfirm] = useState<CouponResponse | null>(null);

  const params = definedOnly({
    status: filter === "ALL" ? undefined : filter,
    page,
    size: 10,
    sort: ["createdAt,DESC"],
  });
  const coupons = useQuery({
    queryKey: ["coupons", params],
    queryFn: () => couponService.myCoupons(params),
    placeholderData: keepPreviousData,
  });

  const use = useMutation({
    mutationFn: (code: string) => couponService.use(code),
    onSuccess: (c) => {
      toast.success(`Cupom ${c.code} aplicado! ${c.promotion.discountPercent}% de desconto no seu pedido.`);
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      setConfirm(null);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Não foi possível usar o cupom."));
      setConfirm(null);
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Área do cliente" title="Meus cupons" description="Copie o código ou aplique o cupom no seu pedido." />

      <Tabs
        value={filter}
        onValueChange={(v) => {
          setFilter(v as Filter);
          setPage(0);
        }}
        className="mb-6"
      >
        <TabsList className="h-auto flex-wrap rounded-xl border-2 border-ink bg-card p-1">
          <TabsTrigger value="ALL" className="min-h-11 rounded-lg px-4 text-base data-[state=active]:bg-ink data-[state=active]:text-ink-foreground">Todos</TabsTrigger>
          <TabsTrigger value="AVAILABLE" className="min-h-11 rounded-lg px-4 text-base data-[state=active]:bg-ink data-[state=active]:text-ink-foreground">Disponíveis</TabsTrigger>
          <TabsTrigger value="USED" className="min-h-11 rounded-lg px-4 text-base data-[state=active]:bg-ink data-[state=active]:text-ink-foreground">Utilizados</TabsTrigger>
          <TabsTrigger value="EXPIRED" className="min-h-11 rounded-lg px-4 text-base data-[state=active]:bg-ink data-[state=active]:text-ink-foreground">Expirados</TabsTrigger>
        </TabsList>
      </Tabs>

      {coupons.isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : coupons.isError ? (
        <ErrorState error={coupons.error} onRetry={() => coupons.refetch()} />
      ) : coupons.data.content.length === 0 ? (
        <EmptyState
          icon={<Ticket className="size-7" />}
          title={filter === "ALL" ? "Você ainda não resgatou cupons" : "Nenhum cupom aqui"}
          description="Explore as promoções ativas e resgate seu primeiro desconto."
          action={
            <Button variant="hero" asChild>
              <Link to="/">Ver promoções</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="space-y-5">
            {coupons.data.content.map((c) => (
              <CouponTicket
                key={c.id}
                coupon={c}
                onUse={setConfirm}
                using={use.isPending && use.variables === c.code}
              />
            ))}
          </div>
          <PaginationBar page={coupons.data.page} onChange={setPage} />
        </>
      )}

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent className="border-2 border-ink">
          <AlertDialogHeader>
            <AlertDialogTitle>Usar este cupom agora?</AlertDialogTitle>
            <AlertDialogDescription>
              O cupom <strong className="font-mono">{confirm?.code}</strong> será aplicado ao pedido e não poderá ser
              usado novamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={use.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (confirm) use.mutate(confirm.code);
              }}
            >
              {use.isPending ? "Aplicando..." : "Usar cupom"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
