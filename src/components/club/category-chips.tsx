import { categoryEmoji } from "@/lib/categories";
import { cn } from "@/lib/utils";

const chipClass = (active: boolean) =>
  cn(
    "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-base font-semibold transition-all",
    active
      ? "border-ink bg-ink text-ink-foreground shadow-pop-sm"
      : "border-ink bg-card text-foreground hover:bg-accent",
  );

/**
 * Atalhos de categoria. No celular rolam na horizontal (um dedo só); no computador quebram linha.
 * `value` undefined = "Todas".
 */
export function CategoryChips({
  categories,
  value,
  onChange,
  className,
}: {
  categories: string[];
  value: string | undefined;
  onChange: (category: string | undefined) => void;
  className?: string;
}) {
  if (categories.length === 0) return null;
  return (
    <div
      role="group"
      aria-label="Categorias"
      className={cn(
        "-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 pt-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-1",
        className,
      )}
    >
      <button type="button" aria-pressed={!value} className={chipClass(!value)} onClick={() => onChange(undefined)}>
        <span aria-hidden>✨</span> Todas
      </button>
      {categories.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          className={chipClass(value === c)}
          onClick={() => onChange(value === c ? undefined : c)}
        >
          <span aria-hidden>{categoryEmoji(c)}</span> {c}
        </button>
      ))}
    </div>
  );
}
