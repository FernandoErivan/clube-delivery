import { api, cleanParams } from "./api";
import type {
  AdminPromotionListParams,
  DashboardResponse,
  PagedModelPromotionResponse,
  PromotionRequest,
  PromotionResponse,
  PromotionStatus,
} from "./types";

export const adminService = {
  /** GET /api/admin/dashboard */
  async dashboard(top = 5): Promise<DashboardResponse> {
    const { data } = await api.get<DashboardResponse>("/api/admin/dashboard", { params: { top } });
    return data;
  },
  /** GET /api/admin/promotions — inclui pausadas e expiradas */
  async listPromotions(params?: AdminPromotionListParams): Promise<PagedModelPromotionResponse> {
    const { data } = await api.get<PagedModelPromotionResponse>("/api/admin/promotions", {
      params: cleanParams(params),
    });
    return data;
  },
  /** GET /api/admin/promotions/{id} */
  async getPromotion(id: number): Promise<PromotionResponse> {
    const { data } = await api.get<PromotionResponse>(`/api/admin/promotions/${id}`);
    return data;
  },
  /** POST /api/admin/promotions */
  async createPromotion(body: PromotionRequest): Promise<PromotionResponse> {
    const { data } = await api.post<PromotionResponse>("/api/admin/promotions", body);
    return data;
  },
  /** PUT /api/admin/promotions/{id} — substituição completa */
  async updatePromotion(id: number, body: PromotionRequest): Promise<PromotionResponse> {
    const { data } = await api.put<PromotionResponse>(`/api/admin/promotions/${id}`, body);
    return data;
  },
  /** PATCH /api/admin/promotions/{id}/status */
  async updatePromotionStatus(id: number, status: PromotionStatus): Promise<PromotionResponse> {
    const { data } = await api.patch<PromotionResponse>(`/api/admin/promotions/${id}/status`, {
      status,
    });
    return data;
  },
  /** DELETE /api/admin/promotions/{id} */
  async deletePromotion(id: number): Promise<void> {
    await api.delete(`/api/admin/promotions/${id}`);
  },
};
