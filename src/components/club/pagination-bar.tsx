import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PageMetadata } from "@/services/types";

/** Paginação do Spring: `number` começa em 0. */
export function PaginationBar({
  page,
  onChange,
}: {
  page?: PageMetadata;
  onChange: (page: number) => void;
}) {
  if (!page || page.totalPages <= 1) return null;
  const current = page.number;
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <Button
        variant="sticker"
        size="sm"
        disabled={current <= 0}
        onClick={() => onChange(current - 1)}
      >
        <ChevronLeft /> Anterior
      </Button>
      <span className="text-sm font-semibold tabular-nums text-muted-foreground">
        Página {current + 1} de {page.totalPages}
      </span>
      <Button
        variant="sticker"
        size="sm"
        disabled={current >= page.totalPages - 1}
        onClick={() => onChange(current + 1)}
      >
        Próxima <ChevronRight />
      </Button>
    </div>
  );
}
