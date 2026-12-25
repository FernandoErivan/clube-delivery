import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AuthShell } from "@/components/club/auth-shell";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { safeRedirect } from "@/lib/validation";
import { getApiErrorMessage } from "@/services/api";

export const Route = createFileRoute("/login")({
  // Só inclui "redirect" quando ele existe e é texto (o projeto não aceita "redirect: undefined").
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const redirect = search["redirect"];
    return typeof redirect === "string" ? { redirect } : {};
  },
  head: () => ({
    meta: [
      { title: "Entrar — Clube Delivery" },
      { name: "description", content: "Acesse sua conta do Clube Delivery para resgatar e usar cupons." },
      { property: "og:title", content: "Entrar — Clube Delivery" },
      { property: "og:description", content: "Acesse sua conta para resgatar cupons de desconto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().trim().min(1, "Informe seu e-mail").email("E-mail inválido"),
  password: z.string().min(1, "Informe sua senha"),
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setSubmitting(true);
    try {
      const user = await login(values);
      toast.success(`Bem-vindo de volta, ${user.name.split(" ")[0]}!`);
      navigate({ href: safeRedirect(redirect), replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "E-mail ou senha inválidos."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Entrar" subtitle="Bom te ver de novo! Seus cupons estão esperando.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="seu@email.com" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Senha</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="current-password" placeholder="••••••••" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="-mt-1 text-right">
            <Link to="/esqueci-senha" className="text-sm font-semibold text-primary hover:underline">
              Esqueci minha senha
            </Link>
          </div>
          <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </Form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não é do clube?{" "}
        <Link to="/cadastro" className="font-semibold text-primary hover:underline">
          Crie sua conta
        </Link>
      </p>
    </AuthShell>
  );
}
