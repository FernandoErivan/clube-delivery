import type { CouponStatus, PromotionStatus } from "@/services/types";

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

export function formatDateTime(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : dateTimeFmt.format(d);
}

export function daysUntil(iso: string, now = Date.now()) {
  return Math.ceil((new Date(iso).getTime() - now) / 86_400_000);
}

export function expiresLabel(iso: string) {
  const d = daysUntil(iso);
  if (d < 0) return "Expirada";
  if (d === 0) return "Termina hoje";
  if (d === 1) return "Termina amanhã";
  if (d <= 7) return `Faltam ${d} dias`;
  return `Até ${formatDate(iso)}`;
}

/** ISO -> valor aceito por <input type="datetime-local"> no fuso local */
export function isoToLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** valor de <input type="datetime-local"> -> ISO-8601 em UTC (com Z) */
export function localInputToIso(value: string) {
  return new Date(value).toISOString();
}

export const promotionStatusLabel: Record<PromotionStatus, string> = {
  ACTIVE: "Ativa",
  PAUSED: "Pausada",
  EXPIRED: "Encerrada",
};

export const couponStatusLabel: Record<CouponStatus, string> = {
  AVAILABLE: "Disponível",
  USED: "Utilizado",
  EXPIRED: "Expirado",
};

export function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
