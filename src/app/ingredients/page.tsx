"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { IngredientEditor } from "@/components/IngredientEditor";
import { formatBaht } from "@/lib/calc";
import { useStore } from "@/lib/store";
import type { Ingredient } from "@/lib/types";

export default function IngredientsPage() {
  const { ready, data, upsertIngredient, deleteIngredient } = useStore();
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<Ingredient | null>(null);

  if (!ready) {
    return (
      <AppShell title="วัตถุดิบ">
        <p className="text-[var(--muted)]">กำลังโหลด…</p>
      </AppShell>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <AppShell title={mode === "create" ? "เพิ่มวัตถุดิบ" : "แก้วัตถุดิบ"}>
        <IngredientEditor
          initial={editing ?? undefined}
          onSave={(ing) => {
            upsertIngredient(ing);
            setMode("list");
            setEditing(null);
          }}
          onCancel={() => {
            setMode("list");
            setEditing(null);
          }}
          onDelete={
            editing
              ? () => {
                  deleteIngredient(editing.id);
                  setMode("list");
                  setEditing(null);
                }
              : undefined
          }
        />
      </AppShell>
    );
  }

  const sorted = [...data.ingredients].sort((a, b) =>
    a.name.localeCompare(b.name, "th"),
  );

  return (
    <AppShell
      title="วัตถุดิบ"
      action={
        <button
          type="button"
          className="rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white"
          onClick={() => {
            setEditing(null);
            setMode("create");
          }}
        >
          เพิ่ม
        </button>
      }
    >
      <p className="mb-4 text-sm text-[var(--muted)]">
        ตั้งชื่อกับหน่วยที่นี่ · ราคาไปใส่ที่แท็บ{" "}
        <Link href="/purchases" className="font-medium text-[var(--accent)]">
          ซื้อเข้า
        </Link>
      </p>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-10 text-center">
          <p>ยังไม่มีวัตถุดิบ</p>
          <button
            type="button"
            className="mt-4 btn-primary"
            onClick={() => setMode("create")}
          >
            เพิ่มชิ้นแรก
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl bg-[var(--surface)]">
          {sorted.map((ing) => (
            <li key={ing.id}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                onClick={() => {
                  setEditing(ing);
                  setMode("edit");
                }}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{ing.name}</p>
                  <p className="text-sm text-[var(--muted)]">
                    หน่วย: {ing.unitLabel}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  {ing.costPerUnit > 0 ? (
                    <>
                      <p className="font-semibold tabular-nums text-[var(--accent)]">
                        {formatBaht(ing.costPerUnit)}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        บ./{ing.unitLabel}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-[var(--warn)]">ยังไม่มีราคา</p>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
