import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { SignInForm } from "@/components/auth/SignInForm";
import { SPRINT_PAGE_PATH } from "@/lib/sprint/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.signIn" });
  // Nothing to find here from a search engine: the links on the page stay followed.
  return { title: t("title"), description: t("description"), robots: { index: false, follow: true } };
}

export default async function SignInPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("signIn");

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16 sm:py-24">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center font-heading text-[26px] font-semibold text-aff-text sm:text-[30px]">
          {t("title")}
        </h1>
        <p className="mb-9 text-center text-[15.5px] text-aff-muted">{t("subtitle")}</p>

        <Suspense fallback={null}>
          <SignInForm
            strings={{
              email: t("email"),
              password: t("password"),
              forgot: t("forgot"),
              submit: t("submit"),
              submitting: t("submitting"),
              genericError: t("genericError"),
            }}
          />
        </Suspense>

        <p className="mt-7 text-center text-sm text-aff-muted">
          {t("noAccount")}{" "}
          {/* Plain <a>: the home page is served outside the app router. */}
          <a href={`${SPRINT_PAGE_PATH}#prix`} className="font-bold text-aff-accent">
            {t("joinSprint")}
          </a>
        </p>
      </div>
    </div>
  );
}
