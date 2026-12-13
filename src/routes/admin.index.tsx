import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Percent, RefreshCw, Store, Tags, Ticket, TicketCheck, Users } from "lucide-react";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/club/page-header";
import { ErrorState, PageLoader } from "@/components/club/state-views";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/adminService";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const numberFmt = new Intl.NumberFormat("pt-BR");

function Stat({ label, value, icon, tone }: { label: string; value: string; icon: ReactNode; tone: string }) {
  return (
    <div className="rounded-2xl border-2 border-ink bg-card p-5 shadow-pop-sm">
      <div className={cn("mb-4 grid size-10 place-items-center rounded-xl border-2 border-ink", tone)}>{icon}</div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="font-display text-3xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

function AdminDashboard() {
  const dashboard = useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => adminService.dashboard(5) });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Painel"
        title="Indicadores do clube"
        description={dashboard.data ? `Atualizado em ${formatDateTime(dashboard.data.generatedAt)}` : undefined}
        actions={
          <Button variant="sticker" size="sm" onClick={() => dashboard.refetch()} disabled={dashboard.isFetching}>
            <RefreshCw className={cn(dashboard.isFetching && "animate-spin")} /> Atualizar
          </Button>
        }
      />
      {dashboard.isPending ? (
        <PageLoader />
      ) : dashboard.isError ? (
        <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <Stat label="Usuários" value={numberFmt.format(dashboard.data.totalUsers)} icon={<Users className="size-5" />} tone="bg-highlight text-highlight-foreground" />
            <Stat label="Estabelecimentos" value={numberFmt.format(dashboard.data.totalEstablishments)} icon={<Store className="size-5" />} tone="bg-secondary text-secondary-foreground" />
            <Stat label="Promoções ativas" value={numberFmt.format(dashboard.data.activePromotions)} icon={<Tags className="size-5" />} tone="bg-primary text-primary-foreground" />
            <Stat label="Cupons resgatados" value={numberFmt.format(dashboard.data.couponsRedeemed)} icon={<Ticket className="size-5" />} tone="bg-accent text-accent-foreground" />
            <Stat label="Cupons utilizados" value={numberFmt.format(dashboard.data.couponsUsed)} icon={<TicketCheck className="size-5" />} tone="bg-success text-success-foreground" />
            <Stat label="Conversão" value={`${dashboard.data.conversionRatePercent.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`} icon={<Percent className="size-5" />} tone="bg-ink text-ink-foreground" />
          </div>

          <div className="mt-10 rounded-2xl border-2 border-ink bg-card shadow-pop-sm">
            <div className="border-b-2 border-ink px-5 py-4">
              <h2 className="text-xl font-extrabold">Ranking de promoções</h2>
              <p className="text-sm text-muted-foreground">As mais resgatadas do clube</p>
            </div>
            {dashboard.data.topPromotions.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">Ainda não há resgates.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Promoção</TableHead>
                    <TableHead className="hidden sm:table-cell">Estabelecimento</TableHead>
                    <TableHead className="text-right">Resgates</TableHead>
                    <TableHead className="text-right">Usos</TableHead>
                    <TableHead className="hidden text-right md:table-cell">Conversão</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboard.data.topPromotions.map((t, i) => (
                    <TableRow key={t.promotionId}>
                      <TableCell className="font-display text-lg font-extrabold text-primary">{i + 1}</TableCell>
                      <TableCell className="font-semibold">{t.title}</TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">{t.establishmentName}</TableCell>
                      <TableCell className="text-right tabular-nums">{numberFmt.format(t.redemptions)}</TableCell>
                      <TableCell className="text-right tabular-nums">{numberFmt.format(t.usages)}</TableCell>
                      <TableCell className="hidden text-right tabular-nums md:table-cell">
                        {t.redemptions ? `${Math.round((t.usages / t.redemptions) * 100)}%` : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
