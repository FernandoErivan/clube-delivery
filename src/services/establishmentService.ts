import { api, cleanParams } from "./api";
import type {
  EstablishmentListParams,
  EstablishmentRequest,
  EstablishmentResponse,
  PagedModelEstablishmentResponse,
} from "./types";

export const establishmentService = {
  /** GET /api/establishments (público) */
  async list(params?: EstablishmentListParams): Promise<PagedModelEstablishmentResponse> {
    const { data } = await api.get<PagedModelEstablishmentResponse>("/api/establishments", {
      params: cleanParams(params),
    });
    return data;
  },
  /** GET /api/establishments/{id} (público) */
  async get(id: number): Promise<EstablishmentResponse> {
    const { data } = await api.get<EstablishmentResponse>(`/api/establishments/${id}`);
    return data;
  },
  /** POST /api/establishments (admin) */
  async create(body: EstablishmentRequest): Promise<EstablishmentResponse> {
    const { data } = await api.post<EstablishmentResponse>("/api/establishments", body);
    return data;
  },
  /** PUT /api/establishments/{id} (admin) */
  async update(id: number, body: EstablishmentRequest): Promise<EstablishmentResponse> {
    const { data } = await api.put<EstablishmentResponse>(`/api/establishments/${id}`, body);
    return data;
  },
  /** DELETE /api/establishments/{id} (admin) */
  async remove(id: number): Promise<void> {
    await api.delete(`/api/establishments/${id}`);
  },
};
