import { getTranslations } from "next-intl/server";
import { SiteShell } from "@/components/site/SiteShell";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

// This boundary sits at the locale root, above the (public) group, so it brings its own shell.
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <SiteShell>
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <h1 className="mb-4 text-[34px] sm:text-[46px]">{t("title")}</h1>
        <p className="mb-9">{t("subtitle")}</p>
        <a className="cta" href={SPRINT_PAGE_PATH}>
          {t("cta")}
        </a>
      </div>
    </SiteShell>
  );
}
