export type UnitKind = "piece" | "gram";

/** รายการวัตถุดิบ (ชื่อ + หน่วย) — ราคามาจากรอบซื้อเข้า */
export type Ingredient = {
  id: string;
  name: string;
  unitKind: UnitKind;
  /** หน่วยที่ใช้ในเมนู เช่น ชิ้น, แผ่น, กรัม */
  unitLabel: string;
  /** ต้นทุนต่อหน่วยล่าสุด จากรอบซื้อเข้า */
  costPerUnit: number;
};

/** บันทึกของเข้า */
export type Purchase = {
  id: string;
  ingredientId: string;
  /** จำนวนที่ซื้อ (ตามหน่วยของวัตถุดิบ) */
  qty: number;
  /** ราคารวมที่จ่าย */
  totalPrice: number;
  note: string;
  createdAt: string;
};

export type MenuLine = {
  ingredientId: string;
  qty: number;
};

export type Menu = {
  id: string;
  name: string;
  lines: MenuLine[];
  sellPrice: number | null;
};

export type Settings = {
  grabFeePercent: number;
  targetProfitBaht: number;
};

export type AppData = {
  version: 2;
  ingredients: Ingredient[];
  purchases: Purchase[];
  menus: Menu[];
  settings: Settings;
};
