import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { CategorySelectItems } from "@/components/admin/category-select-items";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formToEstablishmentRequest } from "@/lib/admin-mappers";
import { establishmentFormSchema, type EstablishmentFormValues } from "@/lib/validation";
import { getApiErrorMessage } from "@/services/api";
import { establishmentService } from "@/services/establishmentService";
import type { EstablishmentResponse } from "@/services/types";

const toForm = (e?: EstablishmentResponse | null): EstablishmentFormValues => ({
  name: e?.name ?? "",
  description: e?.description ?? "",
  category: e?.category ?? "",
  imageUrl: e?.imageUrl ?? "",
});

export function EstablishmentFormDialog({
  open,
  onOpenChange,
  establishment,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  establishment?: EstablishmentResponse | null;
}) {
  const queryClient = useQueryClient();
  const isEdit = !!establishment;
  const form = useForm<EstablishmentFormValues>({
    resolver: zodResolver(establishmentFormSchema),
    defaultValues: toForm(),
  });

  useEffect(() => {
    if (open) form.reset(toForm(establishment));
  }, [open, establishment, form]);

  const save = useMutation({
    mutationFn: (values: EstablishmentFormValues) => {
      const body = formToEstablishmentRequest(values);
      return establishment ? establishmentService.update(establishment.id, body) : establishmentService.create(body);
    },
    onSuccess: () => {
      toast.success(isEdit ? "Estabelecimento atualizado!" : "Estabelecimento cadastrado!");
      queryClient.invalidateQueries({ queryKey: ["establishments"] });
      queryClient.invalidateQueries({ queryKey: ["establishment"] });
      onOpenChange(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Não foi possível salvar.")),
  });

  const imageUrl = form.watch("imageUrl");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto border-2 border-ink">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {isEdit ? "Editar estabelecimento" : "Novo estabelecimento"}
          </DialogTitle>
          <DialogDescription>Dados exibidos na vitrine pública do clube.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex.: Cantina da Nonna" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Escolha uma categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-80">
                      <CategorySelectItems extra={[field.value]} />
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Opcional" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL da imagem</FormLabel>
                  <FormControl>
                    <Input type="url" placeholder="https://..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {imageUrl?.startsWith("http") && (
              <img src={imageUrl} alt="Pré-visualização" className="h-32 w-full rounded-xl border-2 border-ink object-cover" />
            )}
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" variant="hero" disabled={save.isPending}>
                {save.isPending ? "Salvando..." : isEdit ? "Salvar alterações" : "Cadastrar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
