import { Link } from "@tanstack/react-router";
import { Clock, Flame } from "lucide-react";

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
      <div className="relative flex items-center justify-between gap-3 bg-primary px-5 pb-8 pt-5 text-primary-foreground">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Desconto</p>
          <p className="font-display text-5xl font-extrabold leading-none">
            {promotion.discountPercent}
            <span className="text-3xl">%</span>
          </p>
        </div>
        <span className="grid size-14 rotate-6 place-items-center rounded-full border-2 border-ink bg-highlight font-display text-xs font-extrabold uppercase text-highlight-foreground shadow-pop-sm transition-transform group-hover:rotate-12">
          OFF
        </span>
        {/* picote */}
        <div className="perforation-bottom absolute inset-x-0 bottom-0 h-4" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <EstablishmentAvatar name={establishment.name} imageUrl={establishment.imageUrl} className="size-8 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{establishment.name}</p>
            <p className="truncate text-xs text-muted-foreground">{establishment.category}</p>
          </div>
        </div>
        <h3 className="line-clamp-2 text-lg font-bold leading-snug">{promotion.title}</h3>
        {promotion.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{promotion.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <Badge variant="muted" className="gap-1">
            <Clock className="size-3" /> {expiresLabel(promotion.expiresAt)}
          </Badge>
          {lowStock && (
            <Badge variant="highlight" className="gap-1">
              <Flame className="size-3" /> Restam {promotion.remainingRedemptions}
            </Badge>
          )}
          {promotion.status !== "ACTIVE" && (
            <Badge variant="outline">{promotionStatusLabel[promotion.status]}</Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
