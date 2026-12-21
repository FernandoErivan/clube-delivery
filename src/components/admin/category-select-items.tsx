import { SelectGroup, SelectItem, SelectLabel } from "@/components/ui/select";
import { CATEGORY_GROUPS, categoryEmoji, isPredefinedCategory } from "@/lib/categories";

/**
 * Opções de categoria, agrupadas, para usar dentro de <SelectContent>.
 * `extra`: categorias que já existem no banco mas não estão na lista (cadastradas antes da lista
 * existir). Elas aparecem em "Outras categorias" para não sumirem nem serem trocadas sem querer.
 */
export function CategorySelectItems({ extra = [] }: { extra?: string[] }) {
  const others = Array.from(new Set(extra.filter((c) => c && !isPredefinedCategory(c))));
  return (
    <>
      {CATEGORY_GROUPS.map((group) => (
        <SelectGroup key={group.label}>
          <SelectLabel>{group.label}</SelectLabel>
          {group.items.map((item) => (
            <SelectItem key={item.name} value={item.name}>
              <span aria-hidden>{item.emoji}</span> {item.name}
            </SelectItem>
          ))}
        </SelectGroup>
      ))}
      {others.length > 0 && (
        <SelectGroup>
          <SelectLabel>Outras categorias</SelectLabel>
          {others.map((c) => (
            <SelectItem key={c} value={c}>
              <span aria-hidden>{categoryEmoji(c)}</span> {c}
            </SelectItem>
          ))}
        </SelectGroup>
      )}
    </>
  );
}
