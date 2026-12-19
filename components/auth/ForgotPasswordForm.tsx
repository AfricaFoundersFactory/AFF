"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/Button";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setSubmitting(false);
    // Always show the same confirmation regardless of whether the email
    // exists — never reveal account existence through this form.
    setSent(true);
  }

  if (sent) {
    return (
      <p className="text-sm text-aff-text">
        Si un compte existe pour {email}, un email de réinitialisation vient d&apos;être envoyé.
      </p>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <div>
        <label htmlFor="forgot-email" className="mb-2 block text-[13px] font-semibold text-aff-muted">
          Email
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
        {submitting ? "Envoi..." : "Envoyer le lien de réinitialisation"}
      </Button>
    </form>
  );
}
