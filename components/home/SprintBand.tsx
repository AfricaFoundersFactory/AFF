import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

/**
 * Entry point to the Sprint page, in the Sprint's own colours so visitors
 * recognise it on arrival. Plain <a>: /fr/sprint is served from public/sprint.
 */
export async function SprintBand() {
  const t = await getTranslations("home.sprint");

  return (
    <section className="px-6 pt-14 sm:px-10 sm:pt-20 lg:px-[120px]">
      <div className="relative mx-auto grid max-w-[1200px] overflow-clip rounded-[var(--radius-aff-lg)] bg-[#8E0F3F] text-white md:grid-cols-[minmax(0,1fr)_340px]">
        <div className="p-7 sm:p-10 lg:p-12">
          <h2 className="font-heading text-[26px] font-semibold leading-[1.2] sm:text-[34px]">{t("title")}</h2>
          <p className="mt-4 max-w-[58ch] text-[15.5px] leading-relaxed sm:text-[17px]">{t("body")}</p>
          <a
            href={SPRINT_PAGE_PATH}
            className="mt-7 inline-flex min-h-12 items-center justify-center rounded-[var(--radius-aff-sm)] bg-[#FFC53D] px-6 py-3 text-[15px] font-bold text-[#3A0620] no-underline transition-colors hover:bg-[#FFD166]"
          >
            {t("cta")}
          </a>
        </div>
        <div className="relative hidden min-h-[290px] md:block">
          <div aria-hidden className="absolute -bottom-24 left-4 h-[340px] w-[340px] rounded-full bg-[#FFC53D]" />
          <Image
            src="/sprint/img/marouane.webp"
            alt={t("photoAlt")}
            width={800}
            height={807}
            unoptimized
            // Flush with the right and bottom edges: the photo itself is cropped there.
            className="absolute -bottom-8 right-0 w-[320px] max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
