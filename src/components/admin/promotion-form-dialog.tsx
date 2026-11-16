import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEstablishmentOptions } from "@/hooks/use-establishment-options";
import { formToPromotionRequest, promotionToForm } from "@/lib/admin-mappers";
import { promotionStatusLabel } from "@/lib/format";
import { promotionFormSchema, type PromotionFormValues } from "@/lib/validation";
import { adminService } from "@/services/adminService";
import { getApiErrorMessage } from "@/services/api";
import type { PromotionResponse } from "@/services/types";

export function PromotionFormDialog({
  open,
  onOpenChange,
  promotion,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promotion?: PromotionResponse | null;
}) {
  const queryClient = useQueryClient();
  const { establishments } = useEstablishmentOptions();
  const isEdit = !!promotion;

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionFormSchema),
    defaultValues: promotionToForm(),
  });

  useEffect(() => {
    if (open) form.reset(promotionToForm(promotion ?? undefined));
  }, [open, promotion, form]);

  const save = useMutation({
    mutationFn: (values: PromotionFormValues) => {
      const body = formToPromotionRequest(values);
      return promotion ? adminService.updatePromotion(promotion.id, body) : adminService.createPromotion(body);
    },
    onSuccess: () => {
      toast.success(isEdit ? "Promoção atualizada!" : "Promoção criada!");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["promotions"] });
      queryClient.invalidateQueries({ queryKey: ["promotion"] });
      onOpenChange(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Não foi possível salvar a promoção.")),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-2 border-ink">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{isEdit ? "Editar promoção" : "Nova promoção"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Todos os dados serão substituídos pelos informados abaixo." : "Preencha os dados da oferta."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="establishmentId"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Estabelecimento</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {establishments.map((e) => (
                        <SelectItem key={e.id} value={String(e.id)}>
                          {e.name} · {e.category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex.: 30% off no combo da casa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Detalhes e regras da promoção (opcional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="discountPercent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Desconto (%)</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} max={100} inputMode="numeric" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="maxRedemptions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Limite de resgates</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} inputMode="numeric" placeholder="Ilimitado" {...field} />
                  </FormControl>
                  <FormDescription>Deixe vazio para ilimitado.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="startsAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Início</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="expiresAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fim</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(["ACTIVE", "PAUSED", "EXPIRED"] as const).map((s) => (
                        <SelectItem key={s} value={s}>
                          {promotionStatusLabel[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" variant="hero" disabled={save.isPending}>
                {save.isPending ? "Salvando..." : isEdit ? "Salvar alterações" : "Criar promoção"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
