"use client";

import { useState } from "react";
import { createIngredientId } from "@/lib/store";
import type { Ingredient } from "@/lib/types";
import { inferUnitKind, UNIT_CHIPS } from "@/lib/units";

type Draft = {
  name: string;
  unitLabel: string;
};

function toDraft(ing?: Ingredient): Draft {
  return {
    name: ing?.name ?? "",
    unitLabel: ing?.unitLabel ?? "ชิ้น",
  };
}

export function IngredientEditor({
  initial,
  onSave,
  onCancel,
  onDelete,
}: {
  initial?: Ingredient;
  onSave: (ingredient: Ingredient) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = draft.name.trim();
    const unitLabel = draft.unitLabel.trim();
    if (!name || !unitLabel) return;
    onSave({
      id: initial?.id ?? createIngredientId(),
      name,
      unitLabel,
      unitKind: inferUnitKind(unitLabel),
      costPerUnit: initial?.costPerUnit ?? 0,
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-sm text-[var(--muted)]">
        ตอนนี้แค่ตั้งชื่อกับหน่วย — ราคาไปใส่ตอนบันทึกของเข้า
      </p>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-[var(--muted)]">ชื่อวัตถุดิบ</span>
        <input
          className="field"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          placeholder="เช่น ชีส, ซาวโดว"
          required
          autoFocus
        />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-sm text-[var(--muted)]">หน่วยที่ใช้ในเมนู</span>
        <div className="flex flex-wrap gap-2">
          {UNIT_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-sm ${
                draft.unitLabel === chip
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
              }`}
              onClick={() => setDraft({ ...draft, unitLabel: chip })}
            >
              {chip}
            </button>
          ))}
        </div>
        <input
          className="field"
          value={draft.unitLabel}
          onChange={(e) => setDraft({ ...draft, unitLabel: e.target.value })}
          placeholder="หรือพิมพ์เอง เช่น ก้อน, ที่"
          required
        />
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <button type="submit" className="btn-primary">
          บันทึก
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          ยกเลิก
        </button>
        {onDelete && (
          <button type="button" className="btn-danger" onClick={onDelete}>
            ลบวัตถุดิบนี้
          </button>
        )}
      </div>
    </form>
  );
}
