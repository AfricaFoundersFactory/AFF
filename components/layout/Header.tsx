import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNav } from "./MobileNav";
import { NavLink } from "./NavLink";
import { HeaderFrame } from "./HeaderFrame";

export async function Header() {
  const t = await getTranslations("nav");
  const tc = await getTranslations("common");

  const items = [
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

      <nav className="hidden items-center gap-5 xl:flex 2xl:gap-8" aria-label="Main">
        {items.map((item) => (
          <NavLink key={item.href} href={item.href}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="hidden shrink-0 items-center gap-4 xl:flex 2xl:gap-5">
        <LanguageSwitcher />
        <NavLink href="/sign-in">{t("signIn")}</NavLink>
        <ButtonLink href="/join" className="whitespace-nowrap px-4 py-2.5 text-[13.5px]">
          {tc("joinCta")}
        </ButtonLink>
      </div>

      <MobileNav items={items} signInLabel={t("signIn")} joinLabel={tc("joinCta")} />
    </HeaderFrame>
  );
}
