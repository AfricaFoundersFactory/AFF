"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/Button";

type ForgotPasswordStrings = {
  emailLabel: string;
  submit: string;
  submitting: string;
  sentTemplate: string;
};

export function ForgotPasswordForm({ strings }: { strings: ForgotPasswordStrings }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setSubmitting(false);
    setSent(true);
  }

  if (sent) {
    return (
      <p className="text-sm leading-relaxed text-aff-text">
        {strings.sentTemplate.replace("{email}", email)}
      </p>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <div>
        <label htmlFor="forgot-email" className="mb-2 block text-[13px] font-semibold text-aff-muted">
          {strings.emailLabel}
        </label>
        <input
          id="forgot-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          className="w-full rounded-lg border border-aff-line bg-aff-bg2 px-4 py-3.5 text-[15px] text-aff-text placeholder:text-aff-muted focus:border-aff-accent"
        />
      </div>
      <Button type="submit" block disabled={submitting}>
        {submitting ? strings.submitting : strings.submit}
      </Button>
    </form>
  );
}
