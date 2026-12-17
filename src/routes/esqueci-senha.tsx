import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { AuthShell } from "@/components/club/auth-shell";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { forgotPasswordSchema } from "@/lib/validation";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/authService";

export const Route = createFileRoute("/esqueci-senha")({
  head: () => ({
    meta: [
      { title: "Recuperar senha — Clube Delivery" },
      { name: "description", content: "Esqueceu a senha? Receba por e-mail um link para criar uma nova." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPasswordPage,
});

type FormValues = z.infer<typeof forgotPasswordSchema>;

function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const result = await authService.forgotPassword(values.email);
      setSentMessage(result.message);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Não foi possível enviar o pedido. Tente novamente."));
    } finally {
      setSubmitting(false);
    }
  };

  if (sentMessage) {
    return (
      <AuthShell title="Confira seu e-mail" subtitle="Enviamos as instruções para redefinir a senha.">
        <div role="status" className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border-2 border-ink bg-accent/40 p-4">
            <MailCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p className="text-sm">{sentMessage}</p>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>O link vale por 30 minutos e só pode ser usado uma vez.</li>
            <li>Não chegou? Veja a caixa de spam ou tente de novo em instantes.</li>
          </ul>
          <Button asChild variant="hero" size="lg" className="w-full">
            <Link to="/login">Voltar para o login</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Esqueceu a senha?"
      subtitle="Informe o e-mail da sua conta e enviaremos um link para você criar uma nova senha."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="voce@email.com" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Enviando..." : "Enviar link de redefinição"}
          </Button>
        </form>
      </Form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Lembrou a senha?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Voltar para o login
        </Link>
      </p>
    </AuthShell>
  );
}
