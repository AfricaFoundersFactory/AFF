"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter, Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/Button";

interface Strings {
  email: string;
  password: string;
  forgot: string;
  submit: string;
  submitting: string;
  genericError: string;
}

export function SignInForm({ strings }: { strings: Strings }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const { error: signInError } = await authClient.signIn.email({ email, password });

    setSubmitting(false);
    if (signInError) {
      setError(signInError.message ?? strings.genericError);
      return;
    }
    router.push(next as never);
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-4" aria-label="Connexion" onSubmit={onSubmit}>
      <div>
        <label htmlFor="signin-email" className="mb-2 block text-[14px] font-semibold text-aff-muted">
          {strings.email}
        </label>
        <input
          id="signin-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          className="w-full rounded-lg border border-aff-line bg-aff-bg2 px-4 py-3.5 text-[16px] text-aff-text placeholder:text-aff-muted focus:border-aff-accent"
        />
      </div>
      <div>
        <label htmlFor="signin-password" className="mb-2 block text-[14px] font-semibold text-aff-muted">
          {strings.password}
        </label>
        <input
          id="signin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-lg border border-aff-line bg-aff-bg2 px-4 py-3.5 text-[16px] text-aff-text placeholder:text-aff-muted focus:border-aff-accent"
        />
      </div>
      {error && (
        <p role="alert" className="text-[14px] text-aff-orange-text">
          {error}
        </p>
      )}
      <Link href="/forgot-password" className="py-[10px] text-[15px] underline underline-offset-4">
        {strings.forgot}
      </Link>
      <Button type="submit" block className="mt-1" disabled={submitting}>
        {submitting ? strings.submitting : strings.submit}
      </Button>
    </form>
  );
}
