"use client";

import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ButtonLink } from "@/components/ui/Button";
import { StartupSwitcher } from "./StartupSwitcher";
import { UserMenu } from "./UserMenu";
import { NotificationsButton } from "./NotificationsButton";
import { MenuIcon, PanelToggleIcon } from "./icons";
import type { SessionUser } from "@/lib/auth/session";

export function DashboardTopbar({
  user,
  onOpenMobileNav,
  onToggleCollapsed,
}: {
  user: SessionUser;
  onOpenMobileNav: () => void;
  onToggleCollapsed: () => void;
}) {
  const t = useTranslations("dashboard.mentorDiscreet");

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-aff-line bg-aff-bg/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onOpenMobileNav}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-aff-muted hover:bg-aff-bg2 hover:text-aff-text lg:hidden"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Toggle sidebar"
          onClick={onToggleCollapsed}
          className="hidden h-9 w-9 items-center justify-center rounded-lg text-aff-muted hover:bg-aff-bg2 hover:text-aff-text lg:flex"
        >
          <PanelToggleIcon className="h-5 w-5" />
        </button>
        <StartupSwitcher />
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* AFF Mentor must stay discreetly accessible everywhere — never
            locked to end-of-journey (R02 doctrine). Responsive visibility
            is applied on this wrapper, never as a `hidden`/display
            override on <ButtonLink> itself: Button's own base class
            already sets `inline-flex` unconditionally, and Tailwind v4
            generates utilities in scan order rather than JSX order, so a
            `hidden` override competes with that base class instead of
            reliably beating it (see AFF_R03_DESIGN_SYSTEM.md). */}
        <div className="hidden sm:block">
          <ButtonLink href="/mentor" variant="secondary" className="px-3.5 py-2 text-[12.5px]">
            {t("cta")}
          </ButtonLink>
        </div>
        <NotificationsButton />
        <LanguageSwitcher className="hidden sm:flex" />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
