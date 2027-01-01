"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import BrandMark from "@/components/BrandMark";
import ThemeToggle from "@/components/ThemeToggle";

interface NavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "New Import" },
  { href: "/history", label: "Former Files" },
  { href: "/schemas", label: "Schema Presets" },
];

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "New Import",
    subtitle: "Upload and clean any CSV file",
  },
  "/history": {
    title: "Former Files",
    subtitle: "Saved imports in your account",
  },
  "/schemas": {
    title: "Schema Presets",
    subtitle: "Built-in target formats and cleaning rules",
  },
};

export default function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meta = ROUTE_META[pathname] ?? {
    title: "RowCraft",
    subtitle: "Workspace",
  };

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div className="space-y-7">
        <div className="flex items-center justify-between px-1.5">
          <BrandMark />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden flex h-7 w-7 items-center justify-center rounded-[4px] text-ink-muted hover:bg-subtle hover:text-ink"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
            </svg>
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] transition-colors ${
                  active
                    ? "bg-active font-semibold text-ink"
                    : "font-normal text-ink-secondary hover:bg-subtle hover:text-ink"
                }`}
              >
                <span
                  className={`h-3.5 w-[3px] rounded-[1px] transition-colors ${
                    active ? "bg-pine" : "bg-transparent"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3.5 border-t border-hairline pt-4">
        <div className="flex items-center gap-2.5 px-1">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "h-7 w-7 rounded-[4px]",
              },
            }}
          />
          {isLoaded ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">
                {user?.fullName || user?.username || "Account"}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {user?.primaryEmailAddress?.emailAddress || ""}
              </p>
            </div>
          ) : (
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-20 rounded-[3px] bg-subtle animate-pulse" />
              <div className="h-2.5 w-28 rounded-[3px] bg-subtle animate-pulse" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 px-1 text-[11px] text-ink-muted">
          <Link href="/privacy" className="hover:text-ink transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-ink transition-colors">
            Terms
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[232px] shrink-0 border-r border-hairline bg-surface">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[248px] max-w-[80vw] border-r border-hairline bg-surface">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-hairline bg-surface px-5 lg:px-9">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-[4px] border border-hairline bg-surface text-ink-secondary hover:bg-subtle"
            >
              <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
                <path
                  d="M2.5 4.5H15.5M2.5 9H15.5M2.5 13.5H15.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              </svg>
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <h1 className="text-[15px] font-semibold text-ink truncate">
                {meta.title}
              </h1>
              <span className="hidden sm:inline font-mono text-xs text-ink-muted">
                /
              </span>
              <span className="hidden sm:inline text-[13px] text-ink-muted truncate">
                {meta.subtitle}
              </span>
            </div>
          </div>

          <ThemeToggle />
        </header>

        <main className="flex-1 px-5 py-6 lg:px-9 lg:py-7">
          <div className="mx-auto max-w-[1140px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
