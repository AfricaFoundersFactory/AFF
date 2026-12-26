"use client";

import { useActionState } from "react";
import {
  cancelSprintRegistrationAction,
  confirmSprintPaymentAction,
  type SprintAdminState,
} from "@/lib/actions/sprint-admin";

const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius-aff-md,10px)] px-4 text-sm font-semibold transition disabled:opacity-60";

/**
 * Two steps on purpose: opening the row shows what is about to be confirmed,
 * then a second click confirms it. The visitor receives an e-mail right after.
 */
export function SprintRowActions({ id, summary, canConfirm }: { id: string; summary: string; canConfirm: boolean }) {
  const [paid, confirm, confirming] = useActionState<SprintAdminState, FormData>(confirmSprintPaymentAction, null);
  const [canceled, cancel, canceling] = useActionState<SprintAdminState, FormData>(cancelSprintRegistrationAction, null);
  const state = paid ?? canceled;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-start gap-3">
        {canConfirm && (
          <details className="group">
            <summary className={`${button} list-none bg-[var(--aff-cta-bg)] text-white group-open:hidden`}>Paiement reçu</summary>
            <form action={confirm} className="rounded-[var(--radius-aff-md,10px)] bg-aff-accent-soft p-4">
              <input type="hidden" name="id" value={id} />
              <p className="mb-3 max-w-[46ch] text-sm text-aff-text">{summary}</p>
              <button type="submit" disabled={confirming} className={`${button} bg-[var(--aff-cta-bg)] text-white`}>
                {confirming ? "Confirmation en cours" : "Oui, confirmer la place"}
              </button>
            </form>
          </details>
        )}
        <details className="group">
          <summary className={`${button} list-none border border-aff-line text-aff-muted group-open:hidden`}>Annuler</summary>
          <form action={cancel} className="rounded-[var(--radius-aff-md,10px)] border border-aff-line p-4">
            <input type="hidden" name="id" value={id} />
            <p className="mb-3 max-w-[46ch] text-sm text-aff-text">
              L&apos;inscription et son code ne seront plus valables. Aucun e-mail n&apos;est envoyé.
            </p>
            <button type="submit" disabled={canceling} className={`${button} border border-aff-line-strong text-aff-text`}>
              {canceling ? "Annulation en cours" : "Oui, annuler l'inscription"}
            </button>
          </form>
        </details>
      </div>
      <p role="alert" className={`text-sm font-medium text-aff-orange-text ${state ? "mt-3" : ""}`}>
        {state?.message}
      </p>
    </div>
  );
}
