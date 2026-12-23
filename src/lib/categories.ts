// Categorias pré-definidas para cadastrar estabelecimentos (painel admin).
// O formulário e os atalhos da home usam estes dados. O texto de "name" é exatamente o que é salvo no banco.
//
// ATENÇÃO: a API também só aceita estas categorias (enum EstablishmentCategory e migration V7 do back-end).
// Ao incluir, renomear ou remover uma, altere o back-end ANTES e publique-o primeiro; senão o cadastro
// receberá erro 400 ("Categoria inválida").

export interface CategoryOption {
  name: string;
  emoji: string;
}

export interface CategoryGroup {
  label: string;
  items: CategoryOption[];
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    label: "Refeições e pratos",
    items: [
      { name: "Brasileira", emoji: "🍛" },
      { name: "Marmita", emoji: "🍱" },
      { name: "Saudável", emoji: "🥗" },
      { name: "Vegetariana/Vegana", emoji: "🥬" },
      { name: "Massas", emoji: "🍝" },
      { name: "Carnes", emoji: "🥩" },
      { name: "Frutos do Mar", emoji: "🦐" },
      { name: "Japonesa", emoji: "🍣" },
      { name: "Chinesa", emoji: "🥡" },
      { name: "Árabe", emoji: "🥙" },
      { name: "Italiana", emoji: "🍝🍷" },
    ],
  },
  {
    label: "Lanches rápidos",
    items: [
      { name: "Lanches", emoji: "🥪" },
      { name: "Hambúrguer", emoji: "🍔" },
      { name: "Pizzaria", emoji: "🍕" },
      { name: "Pastel", emoji: "🥟" },
      { name: "Salgados", emoji: "🥐" },
      { name: "Hot Dog", emoji: "🌭" },
    ],
  },
  {
    label: "Doces e cafés",
    items: [
      { name: "Doces e Bolos", emoji: "🍰" },
      { name: "Açaí", emoji: "🫐" },
      { name: "Sorvetes", emoji: "🍦" },
      { name: "Padaria", emoji: "🍞" },
      { name: "Cafeteria", emoji: "☕" },
    ],
  },
];

export const PREDEFINED_CATEGORIES: string[] = CATEGORY_GROUPS.flatMap((g) =>
  g.items.map((i) => i.name),
);

const FALLBACK_EMOJI = "🍽️";

/** Minúsculas e sem acento: "Açaí" e "acai" são tratados como iguais na comparação. */
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const EMOJI_BY_NAME = new Map(
  CATEGORY_GROUPS.flatMap((g) => g.items.map((i) => [normalize(i.name), i.emoji] as const)),
);

// Categorias antigas, digitadas à mão antes da lista existir (ex.: "Hamburgueria", "Marmitaria").
// Elas continuam funcionando: aqui só decidimos qual emoji mostrar para elas.
const EMOJI_BY_KEYWORD: Array<[RegExp, string]> = [
  [/pizza/, "🍕"],
  [/hamburg|burger/, "🍔"],
  [/hot ?dog/, "🌭"],
  [/lanche/, "🥪"],
  [/japon|sushi|oriental|temaki/, "🍣"],
  [/chin/, "🥡"],
  [/arab/, "🥙"],
  [/acai/, "🍇"],
  [/sorvete|gelad/, "🍦"],
  [/padaria|pao/, "🍞"],
  [/cafe|brunch/, "☕"],
  [/doce|sobremesa|confeit|bolo/, "🍰"],
  [/churrasc|carne|grill|espeto/, "🥩"],
  [/mar\b|peixe|frutos/, "🦐"],
  [/mexic|taco/, "🌮"],
  [/italian|massa|macarr/, "🍝"],
  [/vegan|vegetar/, "🥬"],
  [/salada|saudav|fit|natural/, "🥗"],
  [/marmit/, "🍱"],
  [/pastel/, "🥟"],
  [/salgad/, "🥐"],
  [/tapioca/, "🥞"],
  [/bebida|suco|drink|cerveja/, "🥤"],
  [/brasileir|caseir|almoco|prato|restaurante/, "🍛"],
];

export function isPredefinedCategory(category: string): boolean {
  return EMOJI_BY_NAME.has(normalize(category));
}

export function categoryEmoji(category: string): string {
  const key = normalize(category);
  const exact = EMOJI_BY_NAME.get(key);
  if (exact) return exact;
  return EMOJI_BY_KEYWORD.find(([re]) => re.test(key))?.[1] ?? FALLBACK_EMOJI;
}
