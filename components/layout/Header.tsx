import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";
import { HeaderFrame } from "./HeaderFrame";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

export async function Header() {
  const t = await getTranslations("nav");
  const tc = await getTranslations("common");

  const items = [
    // Standalone page outside the app router, French only (see AFF_SPRINT.md): a plain link, not a client-side one.
    { href: SPRINT_PAGE_PATH, label: t("sprint"), standalone: true },
    { href: "/mission", label: t("mission") },
    { href: "/score", label: t("score") },
    { href: "/mentor", label: t("mentor") },
    { href: "/community", label: t("community") },
    { href: "/resources", label: t("resources") },
    { href: "/about", label: t("about") },
  ];

  return (
    <HeaderFrame>
      <Link
        href="/"
        className="shrink-0 whitespace-nowrap font-heading text-[13px] font-bold tracking-[0.05em] text-aff-text no-underline sm:text-[15px]"
      >
        AFRICA FOUNDERS FACTORY
      </Link>

      <nav className="hidden items-center gap-4 xl:flex 2xl:gap-6" aria-label="Main">
        {items.map((item) => (
          <NavLink key={item.href} href={item.href} standalone={item.standalone}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="hidden shrink-0 items-center gap-4 xl:flex 2xl:gap-5">
        <LanguageSwitcher />
        <NavLink href="/sign-in">{t("signIn")}</NavLink>
        <ButtonLink href="/join" className="whitespace-nowrap px-4! py-2.5! text-[13.5px]!">
          {tc("joinCta")}
        </ButtonLink>
      </div>

      <MobileNav items={items} signInLabel={t("signIn")} joinLabel={tc("joinCta")} />
    </HeaderFrame>
  );
}
