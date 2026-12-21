"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/Button";

type ResetPasswordStrings = {
  newPasswordLabel: string;
  submit: string;
  submitting: string;
  invalidToken: string;
  genericError: string;
};

export function ResetPasswordForm({ strings }: { strings: ResetPasswordStrings }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return <p className="text-sm leading-relaxed text-aff-orange-text">{strings.invalidToken}</p>;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error: resetError } = await authClient.resetPassword({ newPassword, token });
    setSubmitting(false);
    if (resetError) {
      setError(resetError.message ?? strings.genericError);
      return;
    }
    router.push("/sign-in" as never);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <div>
        <label htmlFor="new-password" className="mb-2 block text-[13px] font-semibold text-aff-muted">
          {strings.newPasswordLabel}
        </label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-aff-line bg-aff-bg2 px-4 py-3.5 text-[15px] text-aff-text focus:border-aff-accent"
        />
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-aff-orange-text">
          {error}
        </p>
      )}
      <Button type="submit" block disabled={submitting}>
        {submitting ? strings.submitting : strings.submit}
      </Button>
    </form>
  );
}
