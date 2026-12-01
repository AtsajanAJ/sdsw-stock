"use client";

import { AppShell } from "@/components/AppShell";
import { formatBaht } from "@/lib/calc";
import { useStore } from "@/lib/store";

export default function SettingsPage() {
  const { ready, data, updateSettings, resetToSeed } = useStore();

  if (!ready) {
    return (
      <AppShell title="ตั้งค่า">
        <p className="text-[var(--muted)]">กำลังโหลด…</p>
      </AppShell>
    );
  }

  const { settings } = data;

  return (
    <AppShell title="ตั้งค่า">
      <div className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-[var(--muted)]">
            ค่าคอมแกร็บ / แพลตฟอร์ม (%)
          </span>
          <input
            className="field"
            inputMode="decimal"
            value={settings.grabFeePercent}
            onChange={(e) =>
              updateSettings({ grabFeePercent: Number(e.target.value) || 0 })
            }
          />
          <span className="text-sm text-[var(--muted)]">
            ใช้คำนวณราคาขายขั้นต่ำและกำไรหลังหักคอม
          </span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-[var(--muted)]">
            กำไรขั้นต่ำที่อยากได้ต่อเมนู (บาท)
          </span>
          <input
            className="field"
            inputMode="decimal"
            value={settings.targetProfitBaht}
            onChange={(e) =>
              updateSettings({
                targetProfitBaht: Number(e.target.value) || 0,
              })
            }
          />
          <span className="text-sm text-[var(--muted)]">
            ตอนนี้เป้า {formatBaht(settings.targetProfitBaht)} บาท หลังหักคอมแล้ว
          </span>
        </label>

        <div className="rounded-2xl bg-[var(--surface)] px-4 py-4 text-sm text-[var(--muted)]">
          <p className="font-medium text-[var(--ink)]">ข้อมูลเก็บที่ไหน</p>
          <p className="mt-1">
            บันทึกในเครื่องนี้เท่านั้น (localStorage) — ยังไม่ sync ข้ามมือถือ
          </p>
        </div>

        <button
          type="button"
          className="btn-danger"
          onClick={() => {
            if (
              confirm(
                "รีเซ็ตวัตถุดิบ + ซื้อเข้าเป็นลิสต์ตั้งต้น และลบเมนูทั้งหมดในเครื่องนี้?",
              )
            ) {
              resetToSeed();
            }
          }}
        >
          รีเซ็ตเป็นข้อมูลตั้งต้น
        </button>
      </div>
    </AppShell>
  );
}
