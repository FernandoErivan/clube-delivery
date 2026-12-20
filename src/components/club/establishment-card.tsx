import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import type { EstablishmentResponse } from "@/services/types";

import { EstablishmentAvatar } from "./establishment-avatar";

export function EstablishmentCard({ establishment, index = 0 }: { establishment: EstablishmentResponse; index?: number }) {
  return (
    <Link
      to="/estabelecimentos/$id"
      params={{ id: String(establishment.id) }}
      className="group flex animate-rise items-start gap-4 rounded-2xl sticker bg-card p-4 transition-all hover:-translate-y-1 hover:shadow-pop-lg"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <EstablishmentAvatar
        name={establishment.name}
        imageUrl={establishment.imageUrl}
        className="size-16 shrink-0 text-2xl"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-base font-bold">{establishment.name}</h3>
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <span className="mt-1 inline-block rounded-full bg-accent px-2 py-0.5 text-sm font-semibold text-accent-foreground">
          {establishment.category}
        </span>
        {establishment.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{establishment.description}</p>
        )}
      </div>
    </Link>
  );
}
