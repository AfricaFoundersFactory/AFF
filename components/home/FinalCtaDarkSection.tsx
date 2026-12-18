import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";

/**
 * Deliberate "noir profond" panel — the one place on the home page that
 * uses the dark register, closing the page on a strong editorial note.
 */
export async function FinalCtaDarkSection() {
  const t = await getTranslations("home.finalCta");

  return (
    <section className="relative overflow-hidden bg-aff-dark-bg px-6 py-20 text-center sm:px-10 sm:py-28 lg:px-[120px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-md sm:h-[600px] sm:w-[1000px]"
        style={{
          background:
            "radial-gradient(circle, rgba(108,44,246,0.28) 0%, rgba(158,167,242,0.1) 45%, rgba(21,21,21,0) 72%)",
        }}
      />
      <h2 className="relative mx-auto mb-4 max-w-[760px] font-serif text-2xl italic leading-[1.35] text-aff-dark-fg sm:text-[32px] lg:text-[42px]">
        {t("headline")}
      </h2>
      <p className="relative mx-auto mb-10 max-w-[680px] font-heading text-xl font-semibold text-aff-periwinkle sm:text-2xl">
        {t("accent")}
      </p>
      <div className="relative mx-auto flex w-full max-w-sm flex-col gap-3.5 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-4">
        <ButtonLink href="/score" block className="sm:w-auto">
          {t("scoreCta")}
        </ButtonLink>
        <ButtonLink href="/mentor" variant="secondaryOnDark" block className="sm:w-auto">
          {t("mentorCta")}
        </ButtonLink>
      </div>
    </section>
  );
}
