import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Mot de passe oublié — AFF" };

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16 sm:py-24">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center font-heading text-[26px] font-semibold text-aff-text sm:text-[30px]">
          Mot de passe oublié
        </h1>
        <p className="mb-9 text-center text-[14.5px] text-aff-muted">
          Indiquez votre email, nous vous envoyons un lien de réinitialisation.
        </p>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
