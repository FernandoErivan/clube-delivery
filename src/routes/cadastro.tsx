import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { AuthShell } from "@/components/club/auth-shell";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { registerSchema } from "@/lib/validation";
import { getApiErrorMessage } from "@/services/api";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — Clube Delivery" },
      { name: "description", content: "Cadastre-se grátis no Clube Delivery e comece a resgatar cupons de desconto." },
      { property: "og:title", content: "Criar conta — Clube Delivery" },
      { property: "og:description", content: "Entre para o clube e ganhe descontos nos seus pedidos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

type Values = z.infer<typeof registerSchema>;

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "" },
  });

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      // O cadastro já retorna o JWT: o usuário entra automaticamente.
      const user = await register(values);
      toast.success(`Conta criada! Bem-vindo ao clube, ${user.name.split(" ")[0]}.`);
      navigate({ to: "/", replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Não foi possível criar sua conta."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Criar conta" subtitle="É grátis. Em segundos você já pode resgatar cupons.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder="Seu nome completo" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input type="tel" autoComplete="tel" placeholder="(11) 98765-4321" className="h-11" {...field} />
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
                  <Input type="password" autoComplete="new-password" placeholder="••••••••" className="h-11" {...field} />
                </FormControl>
                <FormDescription>Mínimo de 8 caracteres, com letras e números.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Criando conta..." : "Criar conta"}
          </Button>
        </form>
      </Form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link to="/login" search={{ redirect: undefined }} className="font-semibold text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </AuthShell>
  );
}
