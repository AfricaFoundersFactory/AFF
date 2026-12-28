import Link from "next/link";
import { preload } from "react-dom";
import { getLocale, getTranslations } from "next-intl/server";
import { COMPANY } from "@/lib/site/company";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import "./site.css";

const SECTIONS = ["programme", "coach", "secret", "prix", "questions"] as const;

/**
 * Header and footer of the home page (public/sprint), for the public pages
 * rendered by the app: guides, founder page, sign-in, legal texts, 404. Plain links to
 * the home page: it is served outside the app router.
 */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("site");
  const locale = await getLocale();
  preload("/sprint/fonts/lexend.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <div className="site">
      {/* Audience measurement, only after the visitor accepts. See lib/site/measure.ts. */}
      <script async src="/mesure.js" />
      <header className="barre">
        <Logo href={SPRINT_PAGE_PATH} />
        <nav aria-label={t("sections")}>
          {SECTIONS.map((id) => (
            <a key={id} href={`${SPRINT_PAGE_PATH}#${id}`}>
              {t(id)}
            </a>
          ))}
          <Link prefetch={false} href="/fr/startups">{t("startups")}</Link>
        </nav>
        <a className="cta" href={`${SPRINT_PAGE_PATH}#inscription`}>
          {t("score")}
        </a>
        <MobileMenu label="Menu">
          <nav aria-label="Menu">
            <div>
              <b>{t("sprint")}</b>
              {(["programme", "coach", "prix", "secret", "questions"] as const).map((id) => (
                <a key={id} href={`${SPRINT_PAGE_PATH}#${id}`}>
                  {t(id)}
                </a>
              ))}
            </div>
            <div>
              <b>{t("learn")}</b>
              <Link prefetch={false} href="/fr/startups">{t("startups")}</Link>
              <Link prefetch={false} href="/fr/guides">{t("guides")}</Link>
              <Link prefetch={false} href="/fr/accompagnement-startup-cote-d-ivoire">{t("menuProgrammes")}</Link>
              <Link prefetch={false} href="/fr/marouane-jebbar">Marouane Jebbar</Link>
              <a href={`/${locale}/sign-in`}>{t("signIn")}</a>
            </div>
          </nav>
          <a className="cta" href={`${SPRINT_PAGE_PATH}#inscription`}>
            {t("score")}
          </a>
        </MobileMenu>
      </header>
      <main>{children}</main>
      <footer className="pied">
        <Logo href={SPRINT_PAGE_PATH} />
        <nav aria-label={t("sprint")}>
          <b>{t("sprint")}</b>
          <a href={`${SPRINT_PAGE_PATH}#programme`}>{t("programme")}</a>
          <a href={`${SPRINT_PAGE_PATH}#prix`}>{t("prix")}</a>
          <a href={`${SPRINT_PAGE_PATH}#secret`}>{t("secret")}</a>
          <a href={`/${locale}/sign-in`}>{t("signIn")}</a>
        </nav>
        <nav aria-label={t("learn")}>
          <b>{t("learn")}</b>
          <Link prefetch={false} href="/fr/startups">{t("startupProgramme")}</Link>
          <Link prefetch={false} href="/fr/guides">{t("guides")}</Link>
          <Link prefetch={false} href="/fr/accompagnement-startup-cote-d-ivoire">{t("programmes")}</Link>
          <Link prefetch={false} href="/fr/marouane-jebbar">Marouane Jebbar</Link>
        </nav>
        <nav aria-label={t("information")}>
          <b>{t("information")}</b>
          <Link prefetch={false} href="/fr/privacy">{t("privacy")}</Link>
          <Link prefetch={false} href="/fr/terms">{t("terms")}</Link>
          <Link prefetch={false} href="/fr/cookies">{t("cookies")}</Link>
          <a href="mailto:contact@africafoundersfactory.com">{t("contact")}</a>
        </nav>
        <p>{t("operator", { company: COMPANY.name })}</p>
      </footer>
    </div>
  );
}
