import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.forgotPassword" });
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("authPages");

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16 sm:py-24">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center font-heading text-[26px] font-semibold text-aff-text sm:text-[30px]">
          {t("forgotTitle")}
        </h1>
        <p className="mb-9 text-center text-[14.5px] text-aff-muted">
          {t("forgotSubtitle")}
        </p>
        <ForgotPasswordForm
          strings={{
            emailLabel: t("forgotEmailLabel"),
            submit: t("forgotSubmit"),
            submitting: t("forgotSubmitting"),
            sentTemplate: t.raw("forgotSent") as string,
          }}
        />
      </div>
    </div>
  );
}
