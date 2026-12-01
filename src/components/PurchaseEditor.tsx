"use client";

import { useMemo, useState } from "react";
import { formatBaht } from "@/lib/calc";
import { createPurchaseId } from "@/lib/store";
import type { Ingredient, Purchase } from "@/lib/types";

type PriceMode = "perUnit" | "total";

export function PurchaseEditor({
  ingredients,
  initialIngredientId,
  onSave,
  onCancel,
}: {
  ingredients: Ingredient[];
  initialIngredientId?: string;
  onSave: (purchase: Purchase) => void;
  onCancel: () => void;
}) {
  const sorted = useMemo(
    () =>
      [...ingredients].sort((a, b) => a.name.localeCompare(b.name, "th")),
    [ingredients],
  );

  const [ingredientId, setIngredientId] = useState(
    initialIngredientId ?? sorted[0]?.id ?? "",
  );
  const [qty, setQty] = useState("");
  const [priceMode, setPriceMode] = useState<PriceMode>("perUnit");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");

  const selected = sorted.find((i) => i.id === ingredientId);
  const qtyNum = Number(qty);
  const priceNum = Number(price);

  const resolved = useMemo(() => {
    if (!selected || !(qtyNum > 0) || !(priceNum > 0)) return null;
    if (priceMode === "perUnit") {
      return {
        qty: qtyNum,
        totalPrice: priceNum * qtyNum,
        unitPrice: priceNum,
      };
    }
    return {
      qty: qtyNum,
      totalPrice: priceNum,
      unitPrice: priceNum / qtyNum,
    };
  }, [selected, qtyNum, priceNum, priceMode]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ingredientId || resolved == null) return;
    onSave({
      id: createPurchaseId(),
      ingredientId,
      qty: resolved.qty,
      totalPrice: resolved.totalPrice,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    });
  }

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center">
        <p>ยังไม่มีวัตถุดิบ</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          ไปเพิ่มชื่อกับหน่วยที่แท็บวัตถุดิบก่อน
        </p>
        <button type="button" className="mt-4 btn-ghost" onClick={onCancel}>
          กลับ
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">ซื้ออะไร</span>
        <select
          className="field"
          value={ingredientId}
          onChange={(e) => setIngredientId(e.target.value)}
          required
        >
          {sorted.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.name} ({ing.unitLabel})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">
          จำนวน{selected ? ` (${selected.unitLabel})` : ""}
        </span>
        <input
          className="field"
          inputMode="decimal"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder={selected?.unitLabel === "กรัม" ? "500" : "80"}
          required
          autoFocus
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm text-[var(--muted)]">ใส่ราคายังไง</legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={`seg ${priceMode === "perUnit" ? "seg-active" : ""}`}
            onClick={() => setPriceMode("perUnit")}
          >
            ราคา/หน่วย
          </button>
          <button
            type="button"
            className={`seg ${priceMode === "total" ? "seg-active" : ""}`}
            onClick={() => setPriceMode("total")}
          >
            ราคารวม
          </button>
        </div>
      </fieldset>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">
          {priceMode === "perUnit"
            ? `ราคาต่อ ${selected?.unitLabel ?? "หน่วย"} (บาท)`
            : "จ่ายไปกี่บาททั้งก้อน"}
        </span>
        <input
          className="field"
          inputMode="decimal"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder={priceMode === "perUnit" ? "4.45" : "356"}
          required
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">โน้ต (ไม่บังคับ)</span>
        <input
          className="field"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="1 แพ็ค, ตลาดนัด"
        />
      </label>

      {resolved && selected && (
        <div className="rounded-xl bg-[var(--accent-soft)] px-3 py-3 text-sm">
          <p>
            ต้นทุนต่อ{selected.unitLabel} ≈{" "}
            <span className="font-semibold tabular-nums">
              {formatBaht(resolved.unitPrice)} บ.
            </span>
          </p>
          <p className="mt-1 text-[var(--muted)]">
            รวม {formatBaht(resolved.totalPrice)} บ. · {resolved.qty}{" "}
            {selected.unitLabel}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            บันทึกแล้วจะอัปเดตราคาต้นทุนของวัตถุดิบนี้ทันที
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2 pt-1">
        <button
          type="submit"
          className="btn-primary"
          disabled={resolved == null}
        >
          บันทึกของเข้า
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          ยกเลิก
        </button>
      </div>
    </form>
  );
}
