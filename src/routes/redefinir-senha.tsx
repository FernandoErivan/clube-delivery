import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { AuthShell } from "@/components/club/auth-shell";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { resetPasswordSchema } from "@/lib/validation";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/authService";

export const Route = createFileRoute("/redefinir-senha")({
  validateSearch: (search: Record<string, unknown>): { token?: string | undefined } => ({
    token: typeof search["token"] === "string" ? search["token"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Redefinir senha — Clube Delivery" },
      { name: "robots", content: "noindex" },
      // o token está na URL: não deixa o endereço vazar para outros sites pelo cabeçalho Referer
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: ResetPasswordPage,
});

type FormValues = z.infer<typeof resetPasswordSchema>;

function InvalidLink({ message }: { message: string }) {
  return (
    <AuthShell title="Link inválido" subtitle="Não foi possível usar este link de redefinição.">
      <div role="alert" className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border-2 border-ink bg-destructive/10 p-4">
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-sm">{message}</p>
        </div>
        <Button asChild variant="hero" size="lg" className="w-full">
          <Link to="/esqueci-senha">Solicitar um novo link</Link>
        </Button>
      </div>
    </AuthShell>
  );
}

function ResetPasswordPage() {
  const { token } = Route.useSearch();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (!token) {
    return <InvalidLink message="O link está incompleto. Solicite um novo e use o link enviado por e-mail." />;
  }

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      await authService.resetPassword(token, values.newPassword);
      toast.success("Senha redefinida! Entre com a nova senha.");
      navigate({ to: "/login", replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Não foi possível redefinir a senha. Tente novamente."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Criar nova senha" subtitle="Escolha uma senha nova para a sua conta.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nova senha</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirmar nova senha</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" placeholder="Repita a senha" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {error && (
            <div role="alert" className="rounded-2xl border-2 border-ink bg-destructive/10 p-3 text-sm">
              <p>{error}</p>
              <Link to="/esqueci-senha" className="mt-1 inline-block font-semibold text-primary hover:underline">
                Solicitar um novo link
              </Link>
            </div>
          )}
          <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Salvando..." : "Redefinir senha"}
          </Button>
        </form>
      </Form>
    </AuthShell>
  );
}
