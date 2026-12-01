import type { UnitKind } from "./types";

export const UNIT_CHIPS = [
  "ชิ้น",
  "แผ่น",
  "กรัม",
  "มล.",
  "ช้อน",
  "ครั้ง",
  "ใบ",
  "ฟอง",
] as const;

export function inferUnitKind(label: string): UnitKind {
  const t = label.trim().toLowerCase();
  if (
    t === "กรัม" ||
    t === "ก." ||
    t === "g" ||
    t === "มล." ||
    t === "มล" ||
    t === "ml" ||
    t === "ลิตร" ||
    t === "กก." ||
    t === "kg"
  ) {
    return "gram";
  }
  return "piece";
}
