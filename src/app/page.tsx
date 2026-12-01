"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import {
  formatBaht,
  menuFoodCost,
  profitAfterGrab,
  suggestedSellPrice,
} from "@/lib/calc";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { ready, data } = useStore();

  if (!ready) {
    return (
      <AppShell title="สรุป">
        <p className="text-[var(--muted)]">กำลังโหลด…</p>
      </AppShell>
    );
  }

  const { ingredients, purchases, menus, settings } = data;
  const noPrice = ingredients.filter((i) => !(i.costPerUnit > 0)).length;

  return (
    <AppShell title="สรุป">
      <section className="mb-6 grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-[var(--surface)] px-3 py-4">
          <p className="text-xs text-[var(--muted)]">วัตถุดิบ</p>
          <p className="text-2xl font-semibold tabular-nums">{ingredients.length}</p>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] px-3 py-4">
          <p className="text-xs text-[var(--muted)]">ซื้อเข้า</p>
          <p className="text-2xl font-semibold tabular-nums">{purchases.length}</p>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] px-3 py-4">
          <p className="text-xs text-[var(--muted)]">เมนู</p>
          <p className="text-2xl font-semibold tabular-nums">{menus.length}</p>
        </div>
      </section>

      {noPrice > 0 && (
        <section className="mb-6 rounded-2xl border border-[var(--warn)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm">
          <p className="text-[var(--warn)]">
            มี {noPrice} รายการยังไม่มีราคา —{" "}
            <Link href="/purchases" className="font-semibold underline">
              ไปบันทึกซื้อเข้า
            </Link>
          </p>
        </section>
      )}

      <section className="mb-6 rounded-2xl bg-[var(--accent-soft)] px-4 py-4">
        <p className="text-sm text-[var(--muted)]">ตั้งค่าตอนนี้</p>
        <p className="mt-1 text-[var(--ink)]">
          คอมแกร็บ {settings.grabFeePercent}% · กำไรเป้า{" "}
          {formatBaht(settings.targetProfitBaht)} บ./เมนู
        </p>
        <Link href="/settings" className="mt-2 inline-block text-sm font-medium text-[var(--accent)]">
          แก้ตั้งค่า
        </Link>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-semibold text-[var(--ink)]">เมนูล่าสุด</h2>
          <Link href="/menus" className="text-sm text-[var(--accent)]">
            ทั้งหมด
          </Link>
        </div>

        {menus.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center">
            <p className="text-[var(--ink)]">ยังไม่มีเมนู</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              มีวัตถุดิบพร้อมแล้ว — ไปประกอบเมนูเพื่อดูต้นทุนและราคาแนะนำ
            </p>
            <Link
              href="/menus"
              className="mt-4 inline-block rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              สร้างเมนู
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl bg-[var(--surface)]">
            {menus.slice(-5).reverse().map((menu) => {
              const { total } = menuFoodCost(menu, ingredients);
              const suggest = suggestedSellPrice(total, settings);
              const profit =
                menu.sellPrice != null
                  ? profitAfterGrab(
                      menu.sellPrice,
                      total,
                      settings.grabFeePercent,
                    )
                  : null;
              return (
                <li key={menu.id}>
                  <Link
                    href={`/menus?edit=${menu.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{menu.name}</p>
                      <p className="text-sm text-[var(--muted)]">
                        ต้นทุน {formatBaht(total)} บ.
                        {profit != null && ` · กำไร ${formatBaht(profit)} บ.`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[var(--muted)]">ขายขั้นต่ำ</p>
                      <p className="font-semibold tabular-nums text-[var(--accent)]">
                        {formatBaht(suggest)}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
