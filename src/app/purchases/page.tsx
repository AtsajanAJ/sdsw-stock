"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PurchaseEditor } from "@/components/PurchaseEditor";
import { formatBaht, purchaseUnitPrice } from "@/lib/calc";
import { useStore } from "@/lib/store";

export default function PurchasesPage() {
  const { ready, data, addPurchase, deletePurchase } = useStore();
  const [creating, setCreating] = useState(false);

  if (!ready) {
    return (
      <AppShell title="ซื้อเข้า">
        <p className="text-[var(--muted)]">กำลังโหลด…</p>
      </AppShell>
    );
  }

  if (creating) {
    return (
      <AppShell title="บันทึกของเข้า">
        <PurchaseEditor
          ingredients={data.ingredients}
          onSave={(purchase) => {
            addPurchase(purchase);
            setCreating(false);
          }}
          onCancel={() => setCreating(false)}
        />
      </AppShell>
    );
  }

  const byId = new Map(data.ingredients.map((i) => [i.id, i]));

  return (
    <AppShell
      title="ซื้อเข้า"
      action={
        <button
          type="button"
          className="rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white"
          onClick={() => setCreating(true)}
          disabled={data.ingredients.length === 0}
        >
          บันทึก
        </button>
      }
    >
      <p className="mb-4 text-sm text-[var(--muted)]">
        เลือกของ → จำนวน → ราคา/หน่วย หรือราคารวม
      </p>

      {data.ingredients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-10 text-center">
          <p>ยังไม่มีวัตถุดิบให้ซื้อเข้า</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            ไปแท็บวัตถุดิบ เพิ่มชื่อกับหน่วยก่อน
          </p>
        </div>
      ) : data.purchases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-10 text-center">
          <p>ยังไม่มีรายการซื้อเข้า</p>
          <button
            type="button"
            className="mt-4 btn-primary"
            onClick={() => setCreating(true)}
          >
            บันทึกรอบแรก
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl bg-[var(--surface)]">
          {data.purchases.map((p) => {
            const ing = byId.get(p.ingredientId);
            const unit = ing?.unitLabel ?? "หน่วย";
            return (
              <li key={p.id} className="px-4 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {ing?.name ?? "(ของถูกลบ)"}
                    </p>
                    <p className="text-sm text-[var(--muted)]">
                      {p.qty} {unit} · รวม {formatBaht(p.totalPrice)} บ.
                      {p.note ? ` · ${p.note}` : ""}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {new Date(p.createdAt).toLocaleString("th-TH", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold tabular-nums text-[var(--accent)]">
                      {formatBaht(purchaseUnitPrice(p))}
                    </p>
                    <p className="text-xs text-[var(--muted)]">บ./{unit}</p>
                    <button
                      type="button"
                      className="mt-2 text-sm text-[var(--warn)]"
                      onClick={() => {
                        if (confirm("ลบรายการซื้อเข้านี้?")) {
                          deletePurchase(p.id);
                        }
                      }}
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
