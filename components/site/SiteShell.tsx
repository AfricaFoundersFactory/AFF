import { getLocale, getTranslations } from "next-intl/server";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";
import { Logo } from "./Logo";
import "./site.css";

const SECTIONS = ["programme", "coach", "secret", "prix", "questions"] as const;

/**
 * Header and footer of the home page (public/sprint), for the few public pages
 * rendered by the app: sign-in, passwords, legal texts, 404. Plain links: the
 * home page is served outside the app router.
 */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("site");
  const locale = await getLocale();

  return (
    <div className="site">
      <header className="barre">
        <Logo href={SPRINT_PAGE_PATH} />
        <nav aria-label={t("sections")}>
          {SECTIONS.map((id) => (
            <a key={id} href={`${SPRINT_PAGE_PATH}#${id}`}>
              {t(id)}
            </a>
          ))}
        </nav>
        <a className="cta" href={`${SPRINT_PAGE_PATH}#inscription`}>
          {t("score")}
        </a>
      </header>
      <main>{children}</main>
      <footer className="pied">
        <Logo href={SPRINT_PAGE_PATH} />
        <a href={`/${locale}/privacy`}>{t("privacy")}</a>
        <a href={`/${locale}/terms`}>{t("terms")}</a>
        <a href={`/${locale}/cookies`}>{t("cookies")}</a>
        <a href={`/${locale}/sign-in`}>{t("signIn")}</a>
      </footer>
    </div>
  );
}
