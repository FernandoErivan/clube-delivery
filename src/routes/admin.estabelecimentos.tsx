import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Store, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CategorySelectItems } from "@/components/admin/category-select-items";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import { EstablishmentFormDialog } from "@/components/admin/establishment-form-dialog";
import { EstablishmentAvatar } from "@/components/club/establishment-avatar";
import { PageHeader } from "@/components/club/page-header";
import { PaginationBar } from "@/components/club/pagination-bar";
import { EmptyState, ErrorState } from "@/components/club/state-views";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounced } from "@/hooks/use-debounced";
import { useEstablishmentOptions } from "@/hooks/use-establishment-options";
import { getApiErrorMessage } from "@/services/api";
import { establishmentService } from "@/services/establishmentService";
import type { EstablishmentResponse } from "@/services/types";
import { definedOnly } from "@/lib/params";

// O Select não aceita valor vazio, então "sem filtro" usa este valor especial.
const ALL_CATEGORIES = "__todas__";

export const Route = createFileRoute("/admin/estabelecimentos")({
  component: AdminEstablishments,
});

function AdminEstablishments() {
  const queryClient = useQueryClient();
  const { categories } = useEstablishmentOptions();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EstablishmentResponse | null>(null);
  const [deleting, setDeleting] = useState<EstablishmentResponse | null>(null);
  const debouncedName = useDebounced(name);
  const debouncedCategory = useDebounced(category);

  const params = definedOnly({
    name: debouncedName.trim() || undefined,
    category: debouncedCategory.trim() || undefined,
    page,
    size: 15,
    sort: ["name,ASC"],
  });
  const list = useQuery({
    queryKey: ["establishments", "admin", params],
    queryFn: () => establishmentService.list(params),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (id: number) => establishmentService.remove(id),
    onSuccess: () => {
      toast.success("Estabelecimento removido.");
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["establishments"] });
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
        title="Estabelecimentos"
        description="Parceiros exibidos na vitrine do clube."
        actions={<Button variant="hero" onClick={openCreate}><Plus /> Novo estabelecimento</Button>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 md:max-w-2xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={name} onChange={(e) => { setName(e.target.value); setPage(0); }} placeholder="Buscar por nome..." className="pl-9" aria-label="Buscar por nome" />
        </div>
        <Select
          value={category || ALL_CATEGORIES}
          onValueChange={(v) => {
            setCategory(v === ALL_CATEGORIES ? "" : v);
            setPage(0);
          }}
        >
          <SelectTrigger aria-label="Filtrar por categoria">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-80">
            <SelectItem value={ALL_CATEGORIES}>Todas as categorias</SelectItem>
            <CategorySelectItems extra={categories} />
          </SelectContent>
        </Select>
      </div>

      {list.isPending ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.data.content.length === 0 ? (
        <EmptyState
          icon={<Store className="size-7" />}
          title="Nenhum estabelecimento"
          action={<Button variant="hero" size="sm" onClick={openCreate}><Plus /> Cadastrar</Button>}
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-pop-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estabelecimento</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="hidden md:table-cell">Descrição</TableHead>
                  <TableHead className="w-28 text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.content.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <EstablishmentAvatar name={e.name} imageUrl={e.imageUrl} className="size-10 shrink-0 text-base" />
                        <span className="font-semibold">{e.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-sm font-semibold text-accent-foreground">{e.category}</span>
                    </TableCell>
                    <TableCell className="hidden max-w-md truncate text-sm text-muted-foreground md:table-cell">
                      {e.description || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" aria-label={`Editar ${e.name}`} onClick={() => { setEditing(e); setFormOpen(true); }}>
                        <Pencil />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Remover ${e.name}`} className="text-destructive hover:text-destructive" onClick={() => setDeleting(e)}>
                        <Trash2 />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationBar page={list.data.page} onChange={setPage} />
        </>
      )}

      <EstablishmentFormDialog open={formOpen} onOpenChange={setFormOpen} establishment={editing} />
      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Remover estabelecimento?"
        description={`"${deleting?.name ?? ""}" será removido permanentemente.`}
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  );
}
