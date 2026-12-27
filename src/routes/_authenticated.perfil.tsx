import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { ChangePasswordCard } from "@/components/club/change-password-card";
import { PageHeader } from "@/components/club/page-header";
import { ErrorState, PageLoader } from "@/components/club/state-views";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { initials } from "@/lib/format";
import { profileSchema } from "@/lib/validation";
import { getApiErrorMessage } from "@/services/api";
import { userService } from "@/services/userService";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({
    meta: [
      { title: "Meu perfil — Clube Delivery" },
      { name: "description", content: "Atualize seu nome e telefone e altere a senha da sua conta do Clube Delivery." },
      { property: "og:title", content: "Meu perfil — Clube Delivery" },
      { property: "og:description", content: "Gerencie os dados da sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

type Values = z.infer<typeof profileSchema>;

function ProfilePage() {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: userService.me });

  const form = useForm<Values>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (me.data) form.reset({ name: me.data.name ?? "", phone: me.data.phone ?? "" });
  }, [me.data, form]);

  const update = useMutation({
    mutationFn: userService.updateMe,
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(["me"], user);
      toast.success("Perfil atualizado!");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Não foi possível salvar.")),
  });

  if (me.isPending) return <PageLoader />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Área do cliente" title="Meu perfil" />
      {me.isError ? (
        <ErrorState error={me.error} onRetry={() => me.refetch()} />
      ) : (
        <div className="rounded-3xl border-2 border-ink bg-card p-6 shadow-pop sm:p-8">
          <div className="mb-8 flex items-center gap-4">
            <Avatar className="size-16 border-2 border-ink">
              <AvatarFallback className="bg-highlight font-display text-xl font-extrabold text-highlight-foreground">
                {initials(me.data.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{me.data.name}</p>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant={me.data.role === "ADMIN" ? "default" : "muted"}>
                  {me.data.role === "ADMIN" ? "Administrador" : "Membro do clube"}
                </Badge>
              </div>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((v) => update.mutate(v))} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" value={me.data.email} disabled className="h-11" />
                <p className="text-sm text-muted-foreground">O e-mail não pode ser alterado.</p>
              </div>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input className="h-11" autoComplete="name" {...field} />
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
                      <Input type="tel" className="h-11" autoComplete="tel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button type="submit" variant="hero" size="lg" disabled={update.isPending || !form.formState.isDirty}>
                  {update.isPending ? "Salvando..." : "Salvar alterações"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}
      {!me.isError && <ChangePasswordCard />}
    </div>
  );
}
