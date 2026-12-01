import { defaultAppData } from "./seed";
import { inferUnitKind } from "./units";
import type { AppData, Ingredient, Purchase } from "./types";

const KEY = "sdsw-stock-v2";
const LEGACY_KEY = "sdsw-stock-v1";

type LegacyIngredient = {
  id: string;
  name: string;
  purchasePrice?: number;
  yieldQty?: number;
  unitKind?: Ingredient["unitKind"];
  unitLabel?: string;
  packNote?: string;
  costPerUnit?: number;
};

function migrateLegacy(raw: string): AppData | null {
  try {
    const parsed = JSON.parse(raw) as {
      ingredients?: LegacyIngredient[];
      menus?: AppData["menus"];
      settings?: Partial<AppData["settings"]>;
    };
    const ingredients: Ingredient[] = (parsed.ingredients ?? []).map((ing) => {
      const unitLabel = ing.unitLabel ?? "ชิ้น";
      const costPerUnit =
        typeof ing.costPerUnit === "number"
          ? ing.costPerUnit
          : ing.yieldQty && ing.yieldQty > 0 && ing.purchasePrice != null
            ? ing.purchasePrice / ing.yieldQty
            : 0;
      return {
        id: ing.id,
        name: ing.name,
        unitLabel,
        unitKind: ing.unitKind ?? inferUnitKind(unitLabel),
        costPerUnit,
      };
    });

    const purchases: Purchase[] = (parsed.ingredients ?? [])
      .filter(
        (ing) =>
          ing.purchasePrice != null &&
          ing.yieldQty != null &&
          ing.yieldQty > 0,
      )
      .map((ing, i) => ({
        id: `buy-migrated-${i + 1}`,
        ingredientId: ing.id,
        qty: ing.yieldQty!,
        totalPrice: ing.purchasePrice!,
        note: ing.packNote ?? "",
        createdAt: new Date().toISOString(),
      }));

    return {
      version: 2,
      ingredients,
      purchases,
      menus: parsed.menus ?? [],
      settings: {
        ...defaultAppData.settings,
        ...parsed.settings,
      },
    };
  } catch {
    return null;
  }
}

export function loadAppData(): AppData {
  if (typeof window === "undefined") return structuredClone(defaultAppData);
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      return {
        version: 2,
        ingredients: parsed.ingredients ?? [],
        purchases: parsed.purchases ?? [],
        menus: parsed.menus ?? [],
        settings: {
          ...defaultAppData.settings,
          ...parsed.settings,
        },
      };
    }

    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const migrated = migrateLegacy(legacy);
      if (migrated) {
        saveAppData(migrated);
        return migrated;
      }
    }

    return structuredClone(defaultAppData);
  } catch {
    return structuredClone(defaultAppData);
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify({ ...data, version: 2 }));
}

export function resetAppData(): AppData {
  const data = structuredClone(defaultAppData);
  saveAppData(data);
  return data;
}
