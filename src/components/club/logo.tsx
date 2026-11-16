import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2" aria-label="Clube Delivery — início">
      <span className="grid size-9 -rotate-6 place-items-center rounded-xl border-2 border-ink bg-primary font-display text-lg font-extrabold text-primary-foreground shadow-pop-sm transition-transform group-hover:rotate-0">
        %
      </span>
      <span className="font-display text-xl font-extrabold leading-none tracking-tight">
        Clube<span className="text-primary">Delivery</span>
      </span>
    </Link>
  );
}
