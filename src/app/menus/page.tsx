"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MenuEditor } from "@/components/MenuEditor";
import {
  formatBaht,
  menuFoodCost,
  profitAfterGrab,
  suggestedSellPrice,
} from "@/lib/calc";
import { useStore } from "@/lib/store";
import type { Menu } from "@/lib/types";

function MenusInner() {
  const { ready, data, upsertMenu, deleteMenu } = useStore();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<Menu | null>(null);

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (!editId || !ready) return;
    const found = data.menus.find((m) => m.id === editId);
    if (found) {
      setEditing(found);
      setMode("edit");
    }
  }, [searchParams, ready, data.menus]);

  if (!ready) {
    return (
      <AppShell title="เมนู">
        <p className="text-[var(--muted)]">กำลังโหลด…</p>
      </AppShell>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <AppShell title={mode === "create" ? "สร้างเมนู" : "แก้เมนู"}>
        <MenuEditor
          initial={editing ?? undefined}
          ingredients={data.ingredients}
          settings={data.settings}
          onSave={(menu) => {
            upsertMenu(menu);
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
                  deleteMenu(editing.id);
                  setMode("list");
                  setEditing(null);
                }
              : undefined
          }
        />
      </AppShell>
    );
  }

  const sorted = [...data.menus].sort((a, b) =>
    a.name.localeCompare(b.name, "th"),
  );

  return (
    <AppShell
      title="เมนู"
      action={
        <button
          type="button"
          className="rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white"
          onClick={() => {
            setEditing(null);
            setMode("create");
          }}
          disabled={data.ingredients.length === 0}
        >
          สร้าง
        </button>
      }
    >
      {data.ingredients.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          ยังไม่มีวัตถุดิบ — ไปเพิ่มที่แท็บวัตถุดิบก่อน
        </p>
      ) : sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-10 text-center">
          <p className="text-[var(--ink)]">ยังไม่มีเมนู</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            เลือกของ + จำนวน แล้วดูต้นทุนกับราคาแนะนำได้เลย
          </p>
          <button
            type="button"
            className="mt-4 btn-primary"
            onClick={() => setMode("create")}
          >
            สร้างเมนูแรก
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl bg-[var(--surface)]">
          {sorted.map((menu) => {
            const { total } = menuFoodCost(menu, data.ingredients);
            const suggest = suggestedSellPrice(total, data.settings);
            const profit =
              menu.sellPrice != null
                ? profitAfterGrab(
                    menu.sellPrice,
                    total,
                    data.settings.grabFeePercent,
                  )
                : null;
            return (
              <li key={menu.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                  onClick={() => {
                    setEditing(menu);
                    setMode("edit");
                  }}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{menu.name}</p>
                    <p className="text-sm text-[var(--muted)]">
                      ต้นทุน {formatBaht(total)} บ.
                      {menu.sellPrice != null &&
                        ` · ขาย ${formatBaht(menu.sellPrice)} บ.`}
                    </p>
                    {profit != null && (
                      <p
                        className={`text-sm ${
                          profit >= data.settings.targetProfitBaht
                            ? "text-[var(--accent)]"
                            : "text-[var(--warn)]"
                        }`}
                      >
                        กำไรหลังแกร็บ {formatBaht(profit)} บ.
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-[var(--muted)]">ขั้นต่ำ</p>
                    <p className="font-semibold tabular-nums text-[var(--accent)]">
                      {formatBaht(suggest)}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}

export default function MenusPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="เมนู">
          <p className="text-[var(--muted)]">กำลังโหลด…</p>
        </AppShell>
      }
    >
      <MenusInner />
    </Suspense>
  );
}
