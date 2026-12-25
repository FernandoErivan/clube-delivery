import { describe, expect, it } from "vitest";

import {
  CATEGORY_GROUPS,
  PREDEFINED_CATEGORIES,
  categoryEmoji,
  isPredefinedCategory,
} from "@/lib/categories";
import { establishmentFormSchema } from "@/lib/validation";

describe("categorias pré-definidas", () => {
  it("tem os 3 grupos e 22 categorias, sem repetição", () => {
    expect(CATEGORY_GROUPS.map((g) => g.label)).toEqual([
      "Refeições e pratos",
      "Lanches rápidos",
      "Doces e cafés",
    ]);
    expect(PREDEFINED_CATEGORIES).toHaveLength(22);
    expect(new Set(PREDEFINED_CATEGORIES.map((c) => c.toLowerCase())).size).toBe(22);
  });

  it("todas passam na validação do formulário (1 a 60 caracteres)", () => {
    for (const category of PREDEFINED_CATEGORIES) {
      const result = establishmentFormSchema.safeParse({
        name: "Teste",
        category,
        description: "",
        imageUrl: "",
      });
      expect(result.success, category).toBe(true);
    }
  });

  it("cada categoria da lista tem um emoji próprio (nunca o genérico)", () => {
    for (const category of PREDEFINED_CATEGORIES) {
      expect(categoryEmoji(category), category).not.toBe("🍽️");
    }
  });

  it("reconhece categorias antigas, digitadas à mão, sem exigir que estejam na lista", () => {
    expect(isPredefinedCategory("açaí")).toBe(true);
    expect(isPredefinedCategory("ACAI")).toBe(true);
    expect(isPredefinedCategory("Hamburgueria")).toBe(false);
    expect(categoryEmoji("Hamburgueria")).toBe("🍔");
    expect(categoryEmoji("Marmitaria")).toBe("🍱");
    expect(categoryEmoji("Categoria desconhecida")).toBe("🍽️");
  });
});
