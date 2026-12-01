"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const tabs = [
  { href: "/", label: "สรุป", match: (p: string) => p === "/" },
  {
    href: "/purchases",
    label: "ซื้อเข้า",
    match: (p: string) => p.startsWith("/purchases"),
  },
  {
    href: "/ingredients",
    label: "วัตถุดิบ",
    match: (p: string) => p.startsWith("/ingredients"),
  },
  {
    href: "/menus",
    label: "เมนู",
    match: (p: string) => p.startsWith("/menus"),
  },
  {
    href: "/settings",
    label: "ตั้งค่า",
    match: (p: string) => p.startsWith("/settings"),
  },
] as const;

export function AppShell({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col bg-[var(--bg)]">
      <header className="sticky top-0 z-10 border-b border-[var(--line)] bg-[var(--bg)]/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[0.7rem] tracking-[0.08em] text-[var(--muted)]">
              SDSW
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
              {title}
            </h1>
          </div>
          {action}
        </div>
      </header>

      <main className="flex-1 px-4 py-4 pb-24">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--line)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {tabs.map((tab) => {
            const active = tab.match(pathname);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center gap-0.5 py-3 text-[0.7rem] font-medium transition-colors ${
                  active
                    ? "text-[var(--accent)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span
                  className={`h-1 w-1 rounded-full ${
                    active ? "bg-[var(--accent)]" : "bg-transparent"
                  }`}
                  aria-hidden
                />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
