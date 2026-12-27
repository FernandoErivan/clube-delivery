import { z } from "zod";

/** Regras espelhadas dos schemas da API (RegisterRequest / UpdateProfileRequest). */
export const PHONE_PATTERN = /^\+?[0-9\s().-]{10,20}$/;
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;

export const nameField = z
  .string()
  .trim()
  .min(1, "Informe seu nome")
  .max(120, "Máximo de 120 caracteres");

export const phoneField = z
  .string()
  .trim()
  .min(1, "Informe seu telefone")
  .regex(PHONE_PATTERN, "Telefone inválido. Ex.: (11) 98765-4321");

/** Mesma regra do cadastro e da redefinição de senha (RegisterRequest / ResetPasswordRequest). */
export const passwordField = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres")
  .max(72, "Máximo de 72 caracteres")
  .regex(PASSWORD_PATTERN, "Use letras e números na senha");

export const emailField = z
  .string()
  .trim()
  .min(1, "Informe seu e-mail")
  .max(160, "Máximo de 160 caracteres")
  .email("E-mail inválido");

export const registerSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  password: passwordField,
});

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    newPassword: passwordField,
    confirmPassword: z.string().min(1, "Confirme a nova senha"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem",
  });

/** Troca de senha com o usuário logado. A API também confere a senha atual (ChangePasswordRequest). */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Informe a senha atual").max(72, "Máximo de 72 caracteres"),
    newPassword: passwordField,
    confirmPassword: z.string().min(1, "Confirme a nova senha"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem",
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "A nova senha precisa ser diferente da atual",
  });

export const profileSchema = z.object({ name: nameField, phone: phoneField });

/** Só aceita caminhos internos para evitar redirecionamento aberto. */
export function safeRedirect(target?: string) {
  return target && target.startsWith("/") && !target.startsWith("//") ? target : "/";
}

// ---------- Admin: promoção ----------
const isInt = (v: string) => /^\d+$/.test(v.trim());

export const promotionFormSchema = z
  .object({
    establishmentId: z.string().min(1, "Escolha o estabelecimento"),
    title: z.string().trim().min(1, "Informe o título").max(120, "Máximo de 120 caracteres"),
    description: z.string().max(500, "Máximo de 500 caracteres"),
    discountPercent: z
      .string()
      .refine((v) => isInt(v) && Number(v) >= 1 && Number(v) <= 100, "Desconto entre 1% e 100%"),
    startsAt: z.string().min(1, "Informe o início"),
    expiresAt: z.string().min(1, "Informe o fim"),
    maxRedemptions: z
      .string()
      .refine((v) => v.trim() === "" || (isInt(v) && Number(v) >= 1), "Mínimo de 1 (ou vazio para ilimitado)"),
    status: z.enum(["ACTIVE", "PAUSED", "EXPIRED"]),
  })
  .refine((v) => !v.startsAt || !v.expiresAt || new Date(v.expiresAt) > new Date(v.startsAt), {
    path: ["expiresAt"],
    message: "O fim deve ser posterior ao início",
  });

export type PromotionFormValues = z.infer<typeof promotionFormSchema>;

export const establishmentFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome").max(120, "Máximo de 120 caracteres"),
  description: z.string().max(500, "Máximo de 500 caracteres"),
  category: z.string().trim().min(1, "Informe a categoria").max(60, "Máximo de 60 caracteres"),
  imageUrl: z.string().trim().max(500, "Máximo de 500 caracteres"),
});

export type EstablishmentFormValues = z.infer<typeof establishmentFormSchema>;
