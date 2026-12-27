/**
 * Tipagens espelhadas da especificação OpenAPI da Clube Delivery API (v0.5.0).
 * Mantenha nomes e formatos idênticos aos schemas do back-end.
 */

export type Role = "USER" | "ADMIN";
export type PromotionStatus = "ACTIVE" | "PAUSED" | "EXPIRED";
export type CouponStatus = "AVAILABLE" | "USED" | "EXPIRED";

/** ISO-8601 date-time (ex.: 2026-12-01T00:00:00Z) */
export type DateTimeString = string;

// ---------- Paginação (Spring PagedModel) ----------
export interface PageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface PagedModel<T> {
  content: T[];
  page: PageMetadata;
}

export type PagedModelPromotionResponse = PagedModel<PromotionResponse>;
export type PagedModelEstablishmentResponse = PagedModel<EstablishmentResponse>;
export type PagedModelCouponResponse = PagedModel<CouponResponse>;

/** Parâmetros de paginação do Spring (page começa em 0). */
export interface Pageable {
  page?: number;
  size?: number;
  /** Formato: "propriedade,(asc|desc)". Vários critérios são aceitos. */
  sort?: string[];
}

// ---------- Users ----------
export interface UserResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface UpdateProfileRequest {
  name: string;
  phone: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ---------- Auth ----------
export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface MessageResponse {
  message: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserResponse;
}

// ---------- Establishments ----------
export interface EstablishmentRequest {
  name: string;
  description?: string;
  category: string;
  imageUrl?: string;
}

export interface EstablishmentResponse {
  id: number;
  name: string;
  description?: string;
  category: string;
  imageUrl?: string;
}

export interface EstablishmentSummary {
  id: number;
  name: string;
  category: string;
  imageUrl?: string;
}

export interface EstablishmentListParams extends Pageable {
  category?: string;
  name?: string;
}

// ---------- Promotions ----------
export interface PromotionRequest {
  establishmentId: number;
  title: string;
  description?: string;
  discountPercent: number;
  startsAt: DateTimeString;
  expiresAt: DateTimeString;
  /** Opcional. Vazio = ilimitado */
  maxRedemptions?: number;
  /** Opcional. Na criação o padrão é ACTIVE; na edição, vazio mantém o atual */
  status?: PromotionStatus;
}

export interface PromotionResponse {
  id: number;
  establishment: EstablishmentSummary;
  title: string;
  description?: string;
  discountPercent: number;
  startsAt: DateTimeString;
  expiresAt: DateTimeString;
  maxRedemptions?: number;
  remainingRedemptions?: number;
  status: PromotionStatus;
  available: boolean;
}

export interface PromotionStatusRequest {
  status: PromotionStatus;
}

export interface PromotionListParams extends Pageable {
  q?: string;
  category?: string;
  establishmentId?: number;
}

export interface AdminPromotionListParams extends Pageable {
  q?: string;
  establishmentId?: number;
  status?: PromotionStatus;
}

// ---------- Coupons ----------
export interface PromotionSummary {
  id: number;
  title: string;
  discountPercent: number;
  expiresAt: DateTimeString;
  establishmentId: number;
  establishmentName: string;
}

export interface CouponResponse {
  id: number;
  code: string;
  status: CouponStatus;
  usable: boolean;
  promotion: PromotionSummary;
  redeemedAt: DateTimeString;
  usedAt?: DateTimeString;
}

export interface MyCouponsParams extends Pageable {
  status?: CouponStatus;
}

// ---------- Admin ----------
export interface TopPromotion {
  promotionId: number;
  title: string;
  establishmentName: string;
  redemptions: number;
  usages: number;
}

export interface DashboardResponse {
  generatedAt: DateTimeString;
  totalUsers: number;
  totalEstablishments: number;
  activePromotions: number;
  couponsRedeemed: number;
  couponsUsed: number;
  conversionRatePercent: number;
  topPromotions: TopPromotion[];
}
