import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { MoreHorizontal, Pause, Pencil, Play, Plus, Search, Square, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import { PromotionFormDialog } from "@/components/admin/promotion-form-dialog";
import { PageHeader } from "@/components/club/page-header";
import { PaginationBar } from "@/components/club/pagination-bar";
import { EmptyState, ErrorState } from "@/components/club/state-views";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounced } from "@/hooks/use-debounced";
import { useEstablishmentOptions } from "@/hooks/use-establishment-options";
import { formatDate, promotionStatusLabel } from "@/lib/format";
import { adminService } from "@/services/adminService";
import { getApiErrorMessage } from "@/services/api";
import type { PromotionResponse, PromotionStatus } from "@/services/types";
import { definedOnly } from "@/lib/params";

export const Route = createFileRoute("/admin/promocoes")({
  component: AdminPromotions,
});

const ALL = "__all__";
const statusVariant: Record<PromotionStatus, "success" | "highlight" | "muted"> = {
  ACTIVE: "success",
  PAUSED: "highlight",
  EXPIRED: "muted",
};

function AdminPromotions() {
  const queryClient = useQueryClient();
  const { establishments } = useEstablishmentOptions();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>(ALL);
  const [establishmentId, setEstablishmentId] = useState<string>(ALL);
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PromotionResponse | null>(null);
  const [deleting, setDeleting] = useState<PromotionResponse | null>(null);
  const debouncedQ = useDebounced(q);

  const params = definedOnly({
    q: debouncedQ.trim() || undefined,
    status: status === ALL ? undefined : (status as PromotionStatus),
    establishmentId: establishmentId === ALL ? undefined : Number(establishmentId),
    page,
    size: 15,
    sort: ["createdAt,DESC"],
  });
  const list = useQuery({
    queryKey: ["admin", "promotions", params],
    queryFn: () => adminService.listPromotions(params),
    placeholderData: keepPreviousData,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin"] });
    queryClient.invalidateQueries({ queryKey: ["promotions"] });
    queryClient.invalidateQueries({ queryKey: ["promotion"] });
  };

  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: PromotionStatus }) =>
      adminService.updatePromotionStatus(id, status),
    onSuccess: (p) => {
      toast.success(`Promoção ${promotionStatusLabel[p.status].toLowerCase()}.`);
      invalidate();
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: number) => adminService.deletePromotion(id),
    onSuccess: () => {
      toast.success("Promoção removida.");
      setDeleting(null);
      invalidate();
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Não foi possível remover.")),
  });

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Gestão"
        title="Promoções"
        description="Todas as promoções, incluindo pausadas e encerradas."
        actions={
          <Button variant="hero" onClick={openCreate}>
            <Plus /> Nova promoção
          </Button>
        }
      />

      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_180px_240px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Buscar por título..."
            className="pl-9"
            aria-label="Buscar promoções"
          />
        </div>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
          <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os status</SelectItem>
            {(["ACTIVE", "PAUSED", "EXPIRED"] as const).map((s) => (
              <SelectItem key={s} value={s}>{promotionStatusLabel[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={establishmentId} onValueChange={(v) => { setEstablishmentId(v); setPage(0); }}>
          <SelectTrigger aria-label="Estabelecimento"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os estabelecimentos</SelectItem>
            {establishments.map((e) => (
              <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {list.isPending ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.data.content.length === 0 ? (
        <EmptyState
          title="Nenhuma promoção encontrada"
          action={<Button variant="hero" size="sm" onClick={openCreate}><Plus /> Criar promoção</Button>}
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-pop-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Promoção</TableHead>
                  <TableHead className="hidden md:table-cell">Estabelecimento</TableHead>
                  <TableHead className="text-right">Desc.</TableHead>
                  <TableHead className="hidden lg:table-cell">Vigência</TableHead>
                  <TableHead className="hidden sm:table-cell text-right">Restantes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.content.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="max-w-64">
                      <p className="truncate font-semibold">{p.title}</p>
                      <p className="truncate text-sm text-muted-foreground md:hidden">{p.establishment.name}</p>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{p.establishment.name}</TableCell>
                    <TableCell className="text-right font-display font-extrabold text-primary">{p.discountPercent}%</TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                      {formatDate(p.startsAt)} → {formatDate(p.expiresAt)}
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">
                      {p.maxRedemptions != null ? `${p.remainingRedemptions ?? 0}/${p.maxRedemptions}` : "∞"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[p.status]}>{promotionStatusLabel[p.status]}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Ações para ${p.title}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setEditing(p); setFormOpen(true); }}>
                            <Pencil /> Editar
                          </DropdownMenuItem>
                          {p.status !== "ACTIVE" && (
                            <DropdownMenuItem onClick={() => changeStatus.mutate({ id: p.id, status: "ACTIVE" })}>
                              <Play /> Reativar
                            </DropdownMenuItem>
                          )}
                          {p.status === "ACTIVE" && (
                            <DropdownMenuItem onClick={() => changeStatus.mutate({ id: p.id, status: "PAUSED" })}>
                              <Pause /> Pausar
                            </DropdownMenuItem>
                          )}
                          {p.status !== "EXPIRED" && (
                            <DropdownMenuItem onClick={() => changeStatus.mutate({ id: p.id, status: "EXPIRED" })}>
                              <Square /> Encerrar
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleting(p)}>
                            <Trash2 /> Remover
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationBar page={list.data.page} onChange={setPage} />
        </>
      )}

      <PromotionFormDialog open={formOpen} onOpenChange={setFormOpen} promotion={editing} />
      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Remover promoção?"
        description={`"${deleting?.title ?? ""}" será removida permanentemente.`}
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
