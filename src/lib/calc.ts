import type { Ingredient, Menu, MenuLine, Purchase, Settings } from "./types";

export function costPerUnit(ingredient: Ingredient): number {
  return ingredient.costPerUnit > 0 ? ingredient.costPerUnit : 0;
}

export function purchaseUnitPrice(purchase: Purchase): number {
  if (purchase.qty <= 0) return 0;
  return purchase.totalPrice / purchase.qty;
}

export function lineCost(ingredient: Ingredient, qty: number): number {
  return costPerUnit(ingredient) * qty;
}

export function menuFoodCost(
  menu: Menu,
  ingredients: Ingredient[],
): {
  total: number;
  lines: {
    line: MenuLine;
    name: string;
    cost: number;
    missing: boolean;
  }[];
} {
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const lines = menu.lines.map((line) => {
    const ing = byId.get(line.ingredientId);
    if (!ing) {
      return { line, name: "(ของถูกลบ)", cost: 0, missing: true };
    }
    return {
      line,
      name: ing.name,
      cost: lineCost(ing, line.qty),
      missing: false,
    };
  });
  const total = lines.reduce((sum, l) => sum + l.cost, 0);
  return { total, lines };
}

export function suggestedSellPrice(
  foodCost: number,
  settings: Settings,
): number {
  const fee = settings.grabFeePercent / 100;
  if (fee >= 1) return foodCost + settings.targetProfitBaht;
  const netNeeded = foodCost + settings.targetProfitBaht;
  return netNeeded / (1 - fee);
}

export function profitAfterGrab(
  sellPrice: number,
  foodCost: number,
  grabFeePercent: number,
): number {
  const fee = sellPrice * (grabFeePercent / 100);
  return sellPrice - fee - foodCost;
}

export function formatBaht(n: number): string {
  return n.toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
