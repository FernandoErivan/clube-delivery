import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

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
import { changePasswordSchema } from "@/lib/validation";
import { getApiErrorMessage, getApiFieldErrors } from "@/services/api";

type Values = z.infer<typeof changePasswordSchema>;

const EMPTY: Values = { currentPassword: "", newPassword: "", confirmPassword: "" };

/** Campos do formulário que a API pode apontar ao recusar a troca (422). */
const SERVER_FIELDS = ["currentPassword", "newPassword"] as const;

/** Cartão "Alterar senha" da tela de perfil. */
export function ChangePasswordCard() {
  const { changePassword } = useAuth();
  const form = useForm<Values>({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });

  const mutation = useMutation({
    // A confirmação só existe na tela: a API recebe apenas a senha atual e a nova.
    mutationFn: (values: Values) =>
      changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
    onSuccess: () => {
      form.reset(EMPTY);
      toast.success("Senha alterada! Os outros aparelhos foram desconectados.");
    },
    onError: (err) => {
      // Ex.: "A senha atual está incorreta" (422): aparece embaixo do campo certo, sem deslogar a pessoa.
      const fields = getApiFieldErrors(err);
      let shown = false;
      for (const name of SERVER_FIELDS) {
        const message = fields[name];
        if (message) {
          form.setError(name, { type: "server", message }, { shouldFocus: !shown });
          shown = true;
        }
      }
      if (!shown) toast.error(getApiErrorMessage(err, "Não foi possível alterar a senha. Tente novamente."));
    },
  });

  return (
    <section
      aria-labelledby="alterar-senha"
      className="mt-8 rounded-3xl border-2 border-ink bg-card p-6 shadow-pop sm:p-8"
    >
      <h2 id="alterar-senha" className="text-2xl font-extrabold">
        Alterar senha
      </h2>
      <p className="mt-1 text-base text-muted-foreground">
        Você continua conectado neste aparelho. Os outros aparelhos serão desconectados.
      </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))} className="mt-6 space-y-5">
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Senha atual</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="current-password" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nova senha</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" className="h-11" {...field} />
                </FormControl>
                <FormDescription>Mínimo de 8 caracteres, com letras e números.</FormDescription>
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
                  <Input type="password" autoComplete="new-password" className="h-11" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-end">
            <Button type="submit" variant="hero" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? "Salvando..." : "Alterar senha"}
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}
