"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  dashboardNavGroups,
  dashboardBottomNavItems,
} from "@/lib/dashboard/navigation";
import { ChevronDownIcon } from "./icons";

function NavRow({
  href,
  label,
  collapsed,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  collapsed: boolean;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "block truncate rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors",
        active
          ? "bg-aff-accent-soft text-aff-text"
          : "text-aff-muted hover:bg-aff-bg hover:text-aff-text",
      )}
    >
      {label}
    </Link>
  );
}

function SidebarContent({
  collapsed,
  pathname,
  onNavigate,
}: {
  collapsed: boolean;
  pathname: string;
  onNavigate: () => void;
}) {
  const t = useTranslations("dashboard.nav");
  const tg = useTranslations("dashboard.navGroups");
  const ta = useTranslations("dashboard.advancedTools");
  const [advancedOpen, setAdvancedOpen] = useState(false);

  return (
    <>
      <div className="flex h-16 shrink-0 items-center border-b border-aff-line px-4">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="truncate font-heading text-[13.5px] font-bold tracking-[0.06em] text-aff-text no-underline"
        >
          {collapsed ? "AFF" : "AFRICA FOUNDERS FACTORY"}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        {dashboardNavGroups.map((group) => {
          // Advanced tools (Pitch Lab, Financials, Data Room, Investors,
          // etc.) stay fully functional and preserved, just collapsed by
          // default — the founder's primary path above stays short.
          if (group.collapsible && !collapsed) {
            const groupHasActiveItem = group.items.some((item) => pathname === item.href);
            const open = advancedOpen || groupHasActiveItem;
            return (
              <div key={group.key} className="mb-5">
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((v) => !v)}
                  aria-expanded={open}
                  className="mb-1.5 flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-aff-muted hover:bg-aff-bg hover:text-aff-text"
                >
                  <span>{tg(group.key)}</span>
                  <ChevronDownIcon
                    className={cn("h-3.5 w-3.5 transition-transform duration-200", open ? "rotate-180" : "")}
                  />
                  <span className="sr-only">{open ? ta("collapse") : ta("expand")}</span>
                </button>
                {open ? (
                  <div className="flex flex-col gap-0.5">
                    {group.items.map((item) => (
                      <NavRow
                        key={item.href + item.key}
                        href={item.href}
                        label={t(item.key)}
                        collapsed={collapsed}
                        active={pathname === item.href}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }

          return (
            <div key={group.key} className="mb-5">
              {!collapsed ? (
                <div className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.12em] text-aff-muted">
                  {tg(group.key)}
                </div>
              ) : null}
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <NavRow
                    key={item.href + item.key}
                    href={item.href}
                    label={t(item.key)}
                    collapsed={collapsed}
                    active={pathname === item.href}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="flex flex-col gap-0.5 border-t border-aff-line px-3 py-3">
        {dashboardBottomNavItems.map((item) => (
          <NavRow
            key={item.href}
            href={item.href}
            label={t(item.key)}
            collapsed={collapsed}
            active={pathname === item.href}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </>
  );
}

export function DashboardSidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-aff-line bg-aff-bg2 transition-[width] duration-200 lg:flex",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <SidebarContent collapsed={collapsed} pathname={pathname} onNavigate={() => {}} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside className="absolute inset-y-0 left-0 z-10 flex w-72 flex-col border-r border-aff-line bg-aff-bg2">
            <SidebarContent collapsed={false} pathname={pathname} onNavigate={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
