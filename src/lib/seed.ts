import type { AppData, Ingredient, Purchase } from "./types";

function id(prefix: string, n: number): string {
  return `${prefix}-${n}`;
}

type SeedRow = {
  name: string;
  unitLabel: string;
  unitKind: Ingredient["unitKind"];
  qty: number;
  totalPrice: number;
  note: string;
};

const rows: SeedRow[] = [
  {
    name: "ซาวโดว",
    unitLabel: "ชิ้น",
    unitKind: "piece",
    qty: 11,
    totalPrice: 80,
    note: "1 loaf",
  },
  {
    name: "แตงกวาดอง",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 200,
    totalPrice: 116,
    note: "1 ขวด",
  },
  {
    name: "เห็ดแชมปิญอง",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 216,
    totalPrice: 65,
    note: "1 กระป๋อง",
  },
  {
    name: "น้ำมันพริก",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 200,
    totalPrice: 79,
    note: "1 ขวด",
  },
  {
    name: "เห็ดหลิน",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 150,
    totalPrice: 15,
    note: "1 แพ็ค",
  },
  {
    name: "เบคอน",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 500,
    totalPrice: 169,
    note: "1 แพ็ค",
  },
  {
    name: "ชีส",
    unitLabel: "แผ่น",
    unitKind: "piece",
    qty: 80,
    totalPrice: 356,
    note: "1 แพ็ค",
  },
  {
    name: "หอมแขก",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 500,
    totalPrice: 30,
    note: "500 กรัม",
  },
  {
    name: "ปูอัด",
    unitLabel: "ชิ้น",
    unitKind: "piece",
    qty: 40,
    totalPrice: 89,
    note: "1 แพ็ค ~500 กรัม",
  },
  {
    name: "มะเขือราชินี",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 500,
    totalPrice: 49,
    note: "500 กรัม",
  },
  {
    name: "พริกยักษ์สามสี",
    unitLabel: "กรัม",
    unitKind: "gram",
    qty: 500,
    totalPrice: 64,
    note: "500 กรัม",
  },
];

const seededAt = "2026-12-01T00:00:00.000Z";

export const seedIngredients: Ingredient[] = rows.map((row, i) => ({
  id: id("ing", i + 1),
  name: row.name,
  unitLabel: row.unitLabel,
  unitKind: row.unitKind,
  costPerUnit: row.qty > 0 ? row.totalPrice / row.qty : 0,
}));

export const seedPurchases: Purchase[] = rows.map((row, i) => ({
  id: id("buy", i + 1),
  ingredientId: id("ing", i + 1),
  qty: row.qty,
  totalPrice: row.totalPrice,
  note: row.note,
  createdAt: seededAt,
}));

export const defaultAppData: AppData = {
  version: 2,
  ingredients: seedIngredients,
  purchases: seedPurchases,
  menus: [],
  settings: {
    grabFeePercent: 30,
    targetProfitBaht: 15,
  },
};
