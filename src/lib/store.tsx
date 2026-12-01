"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { purchaseUnitPrice } from "./calc";
import { loadAppData, resetAppData, saveAppData } from "./storage";
import type { AppData, Ingredient, Menu, Purchase, Settings } from "./types";

type Store = {
  ready: boolean;
  data: AppData;
  upsertIngredient: (ingredient: Ingredient) => void;
  deleteIngredient: (id: string) => void;
  addPurchase: (purchase: Purchase) => void;
  deletePurchase: (id: string) => void;
  upsertMenu: (menu: Menu) => void;
  deleteMenu: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  resetToSeed: () => void;
};

const StoreContext = createContext<Store | null>(null);

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function createIngredientId(): string {
  return newId("ing");
}

export function createPurchaseId(): string {
  return newId("buy");
}

export function createMenuId(): string {
  return newId("menu");
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(() => ({
    version: 2,
    ingredients: [],
    purchases: [],
    menus: [],
    settings: { grabFeePercent: 30, targetProfitBaht: 15 },
  }));

  useEffect(() => {
    setData(loadAppData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveAppData(data);
  }, [data, ready]);

  const upsertIngredient = useCallback((ingredient: Ingredient) => {
    setData((prev) => {
      const idx = prev.ingredients.findIndex((i) => i.id === ingredient.id);
      const ingredients =
        idx === -1
          ? [...prev.ingredients, ingredient]
          : prev.ingredients.map((i) =>
              i.id === ingredient.id
                ? {
                    ...ingredient,
                    // เวลาแก้ชื่อ/หน่วย เก็บต้นทุนเดิมไว้ ถ้าฟอร์มไม่ได้ส่งมาใหม่
                    costPerUnit:
                      ingredient.costPerUnit || i.costPerUnit || 0,
                  }
                : i,
            );
      return { ...prev, ingredients };
    });
  }, []);

  const deleteIngredient = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((i) => i.id !== id),
      purchases: prev.purchases.filter((p) => p.ingredientId !== id),
      menus: prev.menus.map((m) => ({
        ...m,
        lines: m.lines.filter((l) => l.ingredientId !== id),
      })),
    }));
  }, []);

  const addPurchase = useCallback((purchase: Purchase) => {
    setData((prev) => {
      const unitPrice = purchaseUnitPrice(purchase);
      return {
        ...prev,
        purchases: [purchase, ...prev.purchases],
        ingredients: prev.ingredients.map((ing) =>
          ing.id === purchase.ingredientId
            ? { ...ing, costPerUnit: unitPrice }
            : ing,
        ),
      };
    });
  }, []);

  const deletePurchase = useCallback((id: string) => {
    setData((prev) => {
      const remaining = prev.purchases.filter((p) => p.id !== id);
      const removed = prev.purchases.find((p) => p.id === id);
      if (!removed) return { ...prev, purchases: remaining };

      const latestForIng = remaining.find(
        (p) => p.ingredientId === removed.ingredientId,
      );
      return {
        ...prev,
        purchases: remaining,
        ingredients: prev.ingredients.map((ing) => {
          if (ing.id !== removed.ingredientId) return ing;
          return {
            ...ing,
            costPerUnit: latestForIng
              ? purchaseUnitPrice(latestForIng)
              : 0,
          };
        }),
      };
    });
  }, []);

  const upsertMenu = useCallback((menu: Menu) => {
    setData((prev) => {
      const idx = prev.menus.findIndex((m) => m.id === menu.id);
      const menus =
        idx === -1
          ? [...prev.menus, menu]
          : prev.menus.map((m) => (m.id === menu.id ? menu : m));
      return { ...prev, menus };
    });
  }, []);

  const deleteMenu = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      menus: prev.menus.filter((m) => m.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((settings: Partial<Settings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }));
  }, []);

  const resetToSeed = useCallback(() => {
    setData(resetAppData());
  }, []);

  return (
    <StoreContext.Provider
      value={{
        ready,
        data,
        upsertIngredient,
        deleteIngredient,
        addPurchase,
        deletePurchase,
        upsertMenu,
        deleteMenu,
        updateSettings,
        resetToSeed,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
