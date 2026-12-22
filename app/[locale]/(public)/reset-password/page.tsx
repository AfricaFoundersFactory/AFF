import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.resetPassword" });
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

export default async function ResetPasswordPage({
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
        <h1 className="mb-4 text-center font-heading text-[26px] font-semibold text-aff-text sm:text-[30px]">
          {t("resetTitle")}
        </h1>
        <Suspense fallback={null}>
          <ResetPasswordForm
            strings={{
              newPasswordLabel: t("resetNewPassword"),
              submit: t("resetSubmit"),
              submitting: t("resetSubmitting"),
              invalidToken: t("resetInvalidToken"),
              genericError: t("resetGenericError"),
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
