import { Link } from "@tanstack/react-router";
import { Clock, Flame, Ticket } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { expiresLabel, promotionStatusLabel } from "@/lib/format";
import type { PromotionResponse } from "@/services/types";

import { EstablishmentAvatar } from "./establishment-avatar";

export function PromotionCard({ promotion, index = 0 }: { promotion: PromotionResponse; index?: number }) {
  const { establishment } = promotion;
  const lowStock =
    promotion.remainingRedemptions != null && promotion.remainingRedemptions <= 10;
  return (
    <Link
      to="/promocoes/$id"
      params={{ id: String(promotion.id) }}
      className="group relative flex animate-rise flex-col overflow-hidden rounded-2xl sticker bg-card transition-all hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-pop-lg"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      {/* Selo do desconto: o número e o "OFF" andam juntos, em tamanho grande. */}
      <div className="relative bg-primary px-5 pb-8 pt-4 text-primary-foreground">
        <p className="font-display text-5xl font-extrabold leading-none">
          <span className="sr-only">{promotion.discountPercent}% de desconto</span>
          <span aria-hidden>
            {promotion.discountPercent}%
            <span className="ml-2 inline-block -rotate-3 rounded-lg border-2 border-ink bg-highlight px-2 py-0.5 align-middle text-2xl text-highlight-foreground shadow-pop-sm">
              OFF
            </span>
          </span>
        </p>
        {/* picote */}
        <div className="perforation-bottom absolute inset-x-0 bottom-0 h-4" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <EstablishmentAvatar name={establishment.name} imageUrl={establishment.imageUrl} className="size-11 text-lg" />
          <div className="min-w-0">
            <p className="truncate text-base font-bold">{establishment.name}</p>
            <p className="truncate text-sm text-muted-foreground">{establishment.category}</p>
          </div>
        </div>
        <h3 className="line-clamp-2 text-xl font-bold leading-snug">{promotion.title}</h3>
        {promotion.description && (
          <p className="line-clamp-2 text-base text-muted-foreground">{promotion.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="muted" className="gap-1.5 px-3 py-1 text-sm">
            <Clock className="size-4" /> {expiresLabel(promotion.expiresAt)}
          </Badge>
          {lowStock && (
            <Badge variant="highlight" className="gap-1.5 px-3 py-1 text-sm">
              <Flame className="size-4" /> Restam {promotion.remainingRedemptions}
            </Badge>
          )}
          {promotion.status !== "ACTIVE" && (
            <Badge variant="outline" className="px-3 py-1 text-sm">
              {promotionStatusLabel[promotion.status]}
            </Badge>
          )}
        </div>

        {/* O cartão inteiro é um link; este "botão" é só visual, para deixar claro o que fazer. */}
        <span
          className={
            promotion.available
              ? "mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-primary px-5 text-base font-bold text-primary-foreground shadow-pop-sm transition-transform group-hover:-translate-y-0.5"
              : "mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-card px-5 text-base font-bold text-foreground"
          }
        >
          <Ticket className="size-5" aria-hidden />
          {promotion.available ? "Pegar cupom" : "Ver detalhes"}
        </span>
      </div>
    </Link>
  );
}
