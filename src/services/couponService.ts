import { api, cleanParams } from "./api";
import type { CouponResponse, MyCouponsParams, PagedModelCouponResponse } from "./types";

export const couponService = {
  /** POST /api/coupons/redeem/{promotionId} — um cupom por usuário e promoção */
  async redeem(promotionId: number): Promise<CouponResponse> {
    const { data } = await api.post<CouponResponse>(`/api/coupons/redeem/${promotionId}`);
    return data;
  },
  /** POST /api/coupons/{code}/use — simula a aplicação em um pedido */
  async use(code: string): Promise<CouponResponse> {
    const { data } = await api.post<CouponResponse>(
      `/api/coupons/${encodeURIComponent(code)}/use`,
    );
    return data;
  },
  /** GET /api/users/me/coupons — histórico do usuário logado */
  async myCoupons(params?: MyCouponsParams): Promise<PagedModelCouponResponse> {
    const { data } = await api.get<PagedModelCouponResponse>("/api/users/me/coupons", {
      params: cleanParams(params),
    });
    return data;
  },
};
