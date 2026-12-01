"use client";

import { useMemo, useState } from "react";
import {
  formatBaht,
  lineCost,
  menuFoodCost,
  profitAfterGrab,
  suggestedSellPrice,
} from "@/lib/calc";
import { createMenuId } from "@/lib/store";
import type { Ingredient, Menu, MenuLine, Settings } from "@/lib/types";

export function MenuEditor({
  initial,
  ingredients,
  settings,
  onSave,
  onCancel,
  onDelete,
}: {
  initial?: Menu;
  ingredients: Ingredient[];
  settings: Settings;
  onSave: (menu: Menu) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [sellPrice, setSellPrice] = useState(
    initial?.sellPrice != null ? String(initial.sellPrice) : "",
  );
  const [lines, setLines] = useState<MenuLine[]>(initial?.lines ?? []);
  const [pickId, setPickId] = useState("");
  const [pickQty, setPickQty] = useState("1");

  const byId = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const draftMenu: Menu = {
    id: initial?.id ?? "draft",
    name,
    lines,
    sellPrice: sellPrice ? Number(sellPrice) : null,
  };
  const { total, lines: costLines } = menuFoodCost(draftMenu, ingredients);
  const suggest = suggestedSellPrice(total, settings);
  const sell = sellPrice ? Number(sellPrice) : null;
  const profit =
    sell != null && sell > 0
      ? profitAfterGrab(sell, total, settings.grabFeePercent)
      : null;

  function addLine() {
    if (!pickId) return;
    const qty = Number(pickQty);
    if (!(qty > 0)) return;
    setLines((prev) => {
      const existing = prev.find((l) => l.ingredientId === pickId);
      if (existing) {
        return prev.map((l) =>
          l.ingredientId === pickId ? { ...l, qty: l.qty + qty } : l,
        );
      }
      return [...prev, { ingredientId: pickId, qty }];
    });
    setPickQty("1");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? createMenuId(),
      name: name.trim(),
      lines,
      sellPrice: sell != null && sell > 0 ? sell : null,
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">ชื่อเมนู</span>
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ตั้งชื่อเมนู"
          required
          autoFocus
        />
      </label>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-[var(--muted)]">ส่วนผสม</p>
        {costLines.length === 0 && (
          <p className="text-sm text-[var(--muted)]">ยังไม่มีของในเมนู — เพิ่มด้านล่าง</p>
        )}
        <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {costLines.map(({ line, name: ingName, cost }) => {
            const ing = byId.get(line.ingredientId);
            return (
              <li
                key={line.ingredientId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--ink)]">{ingName}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {line.qty} {ing?.unitLabel ?? ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-sm">
                    {formatBaht(cost)} บ.
                  </span>
                  <button
                    type="button"
                    className="text-sm text-[var(--warn)]"
                    onClick={() =>
                      setLines((prev) =>
                        prev.filter((l) => l.ingredientId !== line.ingredientId),
                      )
                    }
                  >
                    ลบ
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid grid-cols-[1fr_5rem_auto] gap-2">
        <select
          className="field"
          value={pickId}
          onChange={(e) => setPickId(e.target.value)}
        >
          <option value="">เลือกของ</option>
          {ingredients.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.name} ({ing.unitLabel}
              {ing.costPerUnit > 0 ? "" : " · ยังไม่มีราคา"})
            </option>
          ))}
        </select>
        <input
          className="field"
          inputMode="decimal"
          value={pickQty}
          onChange={(e) => setPickQty(e.target.value)}
          aria-label="จำนวน"
        />
        <button type="button" className="btn-secondary px-3" onClick={addLine}>
          เพิ่ม
        </button>
      </div>

      {pickId && byId.get(pickId) && Number(pickQty) > 0 && (
        <p className="text-sm text-[var(--muted)]">
          รายการนี้ ≈{" "}
          {formatBaht(lineCost(byId.get(pickId)!, Number(pickQty)))} บ.
        </p>
      )}

      <div className="rounded-xl bg-[var(--accent-soft)] px-4 py-4">
        <p className="text-sm text-[var(--muted)]">ต้นทุนวัตถุดิบ</p>
        <p className="text-2xl font-semibold tabular-nums text-[var(--ink)]">
          {formatBaht(total)} บ.
        </p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          ราคาขายขั้นต่ำ (คอม {settings.grabFeePercent}% + กำไรเป้า{" "}
          {formatBaht(settings.targetProfitBaht)} บ.)
        </p>
        <p className="text-lg font-semibold tabular-nums text-[var(--accent)]">
          {formatBaht(suggest)} บ.
        </p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">
          ราคาขายจริงที่ตั้งไว้ (ไม่บังคับ)
        </span>
        <input
          className="field"
          inputMode="decimal"
          value={sellPrice}
          onChange={(e) => setSellPrice(e.target.value)}
          placeholder={formatBaht(suggest)}
        />
      </label>

      {profit !== null && (
        <p
          className={`text-sm font-medium ${
            profit >= settings.targetProfitBaht
              ? "text-[var(--accent)]"
              : "text-[var(--warn)]"
          }`}
        >
          กำไรหลังหักแกร็บ ≈ {formatBaht(profit)} บ.
        </p>
      )}

      <div className="flex flex-col gap-2 pt-1">
        <button type="submit" className="btn-primary" disabled={lines.length === 0}>
          บันทึกเมนู
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          ยกเลิก
        </button>
        {onDelete && (
          <button type="button" className="btn-danger" onClick={onDelete}>
            ลบเมนูนี้
          </button>
        )}
      </div>
    </form>
  );
}
