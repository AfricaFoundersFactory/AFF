"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { auditLog } from "@/db/schema";
import { assertSuperAdmin } from "@/lib/auth/rbac";
import { getSession } from "@/lib/auth/session";
import { cancelRegistration, confirmPayment } from "@/lib/sprint/service";

/**
 * Owner actions on Sprint registrations. A server action is a public endpoint:
 * the super_admin check is done here, not only in the page that shows the button.
 */
/** Only refusals come back as a state: after a success the row moves, so the page itself shows the result. */
export type SprintAdminState = { message: string } | null;

async function requireSuperAdmin(): Promise<string> {
  const session = await getSession();
  assertSuperAdmin(session);
  return (session as { user: { id: string } }).user.id;
}

async function audit(actorUserId: string, action: string, metadata: Record<string, unknown>) {
  await getDb().insert(auditLog).values({ id: randomUUID(), actorUserId, action, metadata });
}

const idOf = (form: FormData) => String(form.get("id") ?? "");

function showResult(id: string): never {
  revalidatePath("/[locale]/admin/sprint", "page");
  redirect(`/fr/admin/sprint?fait=${encodeURIComponent(id)}`);
}

export async function confirmSprintPaymentAction(_: SprintAdminState, form: FormData): Promise<SprintAdminState> {
  const adminId = await requireSuperAdmin();
  const result = await confirmPayment(idOf(form), adminId);
  if (!result.ok) {
    revalidatePath("/[locale]/admin/sprint", "page");
    return {
      message:
        result.error === "full"
          ? "La promo a déjà dix places payées. Rembourse ce dépôt ou propose la promo suivante."
          : "Cette inscription n'attend plus de paiement. La liste vient d'être mise à jour.",
    };
  }
  const { row } = result;
  await audit(adminId, "sprint:payment_received", { registrationId: row.id, voucher: row.voucherCode, amountXof: row.amountXof });
  showResult(row.id);
}

export async function cancelSprintRegistrationAction(_: SprintAdminState, form: FormData): Promise<SprintAdminState> {
  const adminId = await requireSuperAdmin();
  const result = await cancelRegistration(idOf(form));
  if (!result.ok) {
    revalidatePath("/[locale]/admin/sprint", "page");
    return { message: "Cette inscription ne peut plus être annulée ici." };
  }
  await audit(adminId, "sprint:canceled", { registrationId: result.row.id, voucher: result.row.voucherCode });
  showResult(result.row.id);
}
