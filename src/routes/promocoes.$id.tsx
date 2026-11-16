import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, CalendarClock, Gift, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CouponTicket } from "@/components/club/coupon-ticket";
import { EstablishmentAvatar } from "@/components/club/establishment-avatar";
import { ErrorState, PageLoader } from "@/components/club/state-views";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { expiresLabel, formatDateTime, promotionStatusLabel } from "@/lib/format";
import { getApiErrorMessage } from "@/services/api";
import { couponService } from "@/services/couponService";
import { promotionService } from "@/services/promotionService";
import type { CouponResponse } from "@/services/types";

export const Route = createFileRoute("/promocoes/$id")({
  head: () => ({
    meta: [
      { title: "Promoção — Clube Delivery" },
      { name: "description", content: "Detalhes da promoção e resgate do cupom de desconto no Clube Delivery." },
      { property: "og:title", content: "Promoção — Clube Delivery" },
      { property: "og:description", content: "Resgate este cupom e use no seu próximo pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PromotionDetail,
});

function PromotionDetail() {
  const { id } = Route.useParams();
  const numericId = Number(id);
  const { user, ready } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [redeemed, setRedeemed] = useState<CouponResponse | null>(null);

  const promotion = useQuery({
    queryKey: ["promotion", numericId],
    queryFn: () => promotionService.get(numericId),
  });

  const redeem = useMutation({
    mutationFn: () => couponService.redeem(numericId),
    onSuccess: (coupon) => {
      setRedeemed(coupon);
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      queryClient.invalidateQueries({ queryKey: ["promotion", numericId] });
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Não foi possível resgatar a promoção.")),
  });

  if (promotion.isPending) return <PageLoader />;
  if (promotion.isError)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState error={promotion.error} onRetry={() => promotion.refetch()} />
      </div>
    );

  const p = promotion.data;
  const limited = p.maxRedemptions != null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link to="/"><ArrowLeft /> Promoções</Link>
      </Button>

      <div className="grid overflow-hidden rounded-3xl border-2 border-ink bg-card shadow-pop-lg md:grid-cols-[1fr_320px]">
        <div className="p-6 sm:p-10">
          <Link
            to="/estabelecimentos/$id"
            params={{ id: String(p.establishment.id) }}
            className="flex items-center gap-3 hover:opacity-80"
          >
            <EstablishmentAvatar name={p.establishment.name} imageUrl={p.establishment.imageUrl} className="size-12 text-lg" />
            <div>
              <p className="font-bold">{p.establishment.name}</p>
              <p className="text-sm text-muted-foreground">{p.establishment.category}</p>
            </div>
          </Link>

          <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">{p.title}</h1>
          {p.description && <p className="mt-4 text-lg text-muted-foreground">{p.description}</p>}

          <div className="mt-6 flex flex-wrap gap-2">
            <Badge variant={p.available ? "success" : "muted"}>
              {p.available ? "Disponível para resgate" : promotionStatusLabel[p.status]}
            </Badge>
            <Badge variant="outline">{expiresLabel(p.expiresAt)}</Badge>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl bg-muted p-4">
              <CalendarClock className="mt-0.5 size-5 text-primary" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Validade</dt>
                <dd className="text-sm font-semibold">
                  {formatDateTime(p.startsAt)} <br /> até {formatDateTime(p.expiresAt)}
                </dd>
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl bg-muted p-4">
              <Users className="mt-0.5 size-5 text-primary" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cupons</dt>
                <dd className="text-sm font-semibold">
                  {limited
                    ? `${p.remainingRedemptions ?? 0} de ${p.maxRedemptions} restantes`
                    : "Ilimitados"}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="flex flex-col items-center justify-center gap-6 border-t-2 border-dashed border-ink bg-primary p-8 text-center text-primary-foreground md:border-l-2 md:border-t-0">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] opacity-80">Você ganha</p>
            <p className="font-display text-8xl font-extrabold leading-none">
              {p.discountPercent}<span className="text-5xl">%</span>
            </p>
            <p className="font-display text-2xl font-extrabold">de desconto</p>
          </div>

          {!ready ? null : user ? (
            <Button
              variant="sticker"
              size="xl"
              className="w-full"
              disabled={!p.available || redeem.isPending}
              onClick={() => redeem.mutate()}
            >
              <Gift /> {redeem.isPending ? "Resgatando..." : p.available ? "Resgatar cupom" : "Indisponível"}
            </Button>
          ) : (
            <div className="flex w-full flex-col gap-2">
              <Button variant="sticker" size="xl" className="w-full" asChild>
                <Link to="/login" search={{ redirect: location.href }}>
                  <Gift /> Entrar para resgatar
                </Link>
              </Button>
              <p className="text-xs opacity-80">Um cupom por pessoa em cada promoção.</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!redeemed} onOpenChange={(o) => !o && setRedeemed(null)}>
        <DialogContent className="max-w-xl border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Cupom resgatado! 🎉</DialogTitle>
            <DialogDescription>
              Copie o código e use no seu pedido. Ele também fica salvo em Meus cupons.
            </DialogDescription>
          </DialogHeader>
          {redeemed && <CouponTicket coupon={redeemed} />}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRedeemed(null)}>Fechar</Button>
            <Button variant="hero" asChild>
              <Link to="/meus-cupons">Ver meus cupons</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
