import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { establishmentService } from "@/services/establishmentService";

/**
 * Lista de estabelecimentos para popular filtros e formulários.
 * Categorias são derivadas dos próprios estabelecimentos (a API não tem endpoint de categorias).
 */
export function useEstablishmentOptions() {
  const query = useQuery({
    queryKey: ["establishments", "options"],
    queryFn: () => establishmentService.list({ page: 0, size: 200, sort: ["name,ASC"] }),
    staleTime: 5 * 60_000,
  });
  const establishments = query.data?.content ?? [];
  const categories = useMemo(
    () =>
      Array.from(new Set(establishments.map((e) => e.category).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, "pt-BR"),
      ),
    [establishments],
  );
  return { ...query, establishments, categories };
}
