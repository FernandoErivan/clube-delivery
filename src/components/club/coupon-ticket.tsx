import { Link } from "@tanstack/react-router";
import { Check, Copy, Store } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { couponStatusLabel, formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CouponResponse } from "@/services/types";

export function CouponTicket({
  coupon,
  onUse,
  using,
}: {
  coupon: CouponResponse;
  onUse?: (coupon: CouponResponse) => void;
  using?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const inactive = !coupon.usable;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      toast.success("Código copiado!");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Não foi possível copiar o código.");
    }
  };

  return (
    <div className={cn("relative flex animate-rise flex-col sm:flex-row", inactive && "opacity-70 saturate-50")}>
      <div className="flex flex-1 flex-col gap-2 rounded-t-2xl border-2 border-b-0 border-ink bg-card p-5 sm:rounded-l-2xl sm:rounded-tr-none sm:border-b-2 sm:border-r-0">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/estabelecimentos/$id"
            params={{ id: String(coupon.promotion.establishmentId) }}
            className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
          >
            <Store className="size-4" /> {coupon.promotion.establishmentName}
          </Link>
          <Badge
            variant={
              coupon.status === "AVAILABLE" ? "success" : coupon.status === "USED" ? "ink" : "muted"
            }
          >
            {couponStatusLabel[coupon.status]}
          </Badge>
        </div>
        <Link
          to="/promocoes/$id"
          params={{ id: String(coupon.promotion.id) }}
          className="text-lg font-bold leading-snug hover:underline"
        >
          {coupon.promotion.title}
        </Link>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <dt>Resgatado em</dt>
          <dd className="text-right font-medium text-foreground sm:text-left">{formatDateTime(coupon.redeemedAt)}</dd>
          {coupon.usedAt ? (
            <>
              <dt>Utilizado em</dt>
              <dd className="text-right font-medium text-foreground sm:text-left">{formatDateTime(coupon.usedAt)}</dd>
            </>
          ) : (
            <>
              <dt>Válido até</dt>
              <dd className="text-right font-medium text-foreground sm:text-left">{formatDate(coupon.promotion.expiresAt)}</dd>
            </>
          )}
        </dl>
      </div>

      {/* separador picotado */}
      <div className="relative h-0 border-t-2 border-dashed border-ink sm:h-auto sm:w-0 sm:border-l-2 sm:border-t-0" />

      <div className="flex flex-col items-center justify-center gap-3 rounded-b-2xl border-2 border-t-0 border-ink bg-highlight p-5 text-highlight-foreground shadow-pop sm:w-60 sm:rounded-bl-none sm:rounded-r-2xl sm:border-l-0 sm:border-t-2">
        <p className="font-display text-4xl font-extrabold leading-none">
          {coupon.promotion.discountPercent}%<span className="ml-1 text-base">OFF</span>
        </p>
        <button
          onClick={copy}
          className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink bg-card px-3 py-2 font-mono text-sm font-bold tracking-wider text-foreground transition-colors hover:bg-background"
          aria-label={`Copiar código ${coupon.code}`}
        >
          {coupon.code}
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4 opacity-60" />}
        </button>
        {onUse && coupon.usable && (
          <Button variant="ink" size="sm" className="w-full" disabled={using} onClick={() => onUse(coupon)}>
            {using ? "Aplicando..." : "Usar cupom"}
          </Button>
        )}
      </div>
    </div>
  );
}
