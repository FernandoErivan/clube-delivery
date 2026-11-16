import { api, cleanParams } from "./api";
import type {
  PagedModelPromotionResponse,
  PromotionListParams,
  PromotionResponse,
} from "./types";

export const promotionService = {
  /** GET /api/promotions — promoções disponíveis agora (público) */
  async list(params?: PromotionListParams): Promise<PagedModelPromotionResponse> {
    const { data } = await api.get<PagedModelPromotionResponse>("/api/promotions", {
      params: cleanParams(params),
    });
    return data;
  },
  /** GET /api/promotions/{id} */
  async get(id: number): Promise<PromotionResponse> {
    const { data } = await api.get<PromotionResponse>(`/api/promotions/${id}`);
    return data;
  },
};
