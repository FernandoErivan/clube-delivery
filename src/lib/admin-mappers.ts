import type { EstablishmentRequest, PromotionRequest, PromotionResponse } from "@/services/types";

import { isoToLocalInput, localInputToIso } from "./format";
import type { EstablishmentFormValues, PromotionFormValues } from "./validation";

export function promotionToForm(p?: PromotionResponse): PromotionFormValues {
  return {
    establishmentId: p ? String(p.establishment.id) : "",
    title: p?.title ?? "",
    description: p?.description ?? "",
    discountPercent: p ? String(p.discountPercent) : "",
    startsAt: isoToLocalInput(p?.startsAt),
    expiresAt: isoToLocalInput(p?.expiresAt),
    maxRedemptions: p?.maxRedemptions != null ? String(p.maxRedemptions) : "",
    status: p?.status ?? "ACTIVE",
  };
}

/** Converte o formulário no corpo PromotionRequest da API (datas em ISO-8601 UTC). */
export function formToPromotionRequest(v: PromotionFormValues): PromotionRequest {
  const body: PromotionRequest = {
    establishmentId: Number(v.establishmentId),
    title: v.title.trim(),
    discountPercent: Number(v.discountPercent),
    startsAt: localInputToIso(v.startsAt),
    expiresAt: localInputToIso(v.expiresAt),
    status: v.status,
  };
  if (v.description.trim()) body.description = v.description.trim();
  if (v.maxRedemptions.trim()) body.maxRedemptions = Number(v.maxRedemptions);
  return body;
}

export function formToEstablishmentRequest(v: EstablishmentFormValues): EstablishmentRequest {
  const body: EstablishmentRequest = { name: v.name.trim(), category: v.category.trim() };
  if (v.description.trim()) body.description = v.description.trim();
  if (v.imageUrl.trim()) body.imageUrl = v.imageUrl.trim();
  return body;
}
