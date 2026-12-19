import { NextResponse } from "next/server";
import { sendAdminNotificationEmail } from "@/lib/email/send";

type SubmissionKind = "community" | "pitch";

function safeValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  return String(value).trim().slice(0, 4000) || "—";
}

function renderFields(data: Record<string, unknown>): string {
  return Object.entries(data)
    .map(([key, value]) => `${key}: ${safeValue(value)}`)
    .join("\n");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      kind?: SubmissionKind;
      data?: Record<string, unknown>;
    };

    if (
      (body.kind !== "community" && body.kind !== "pitch") ||
      !body.data ||
      typeof body.data !== "object"
    ) {
      return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
    }

    const title =
      body.kind === "community"
        ? "Nouvelle demande d'inscription AFF"
        : "Nouvelle candidature Pitch AFF";

    const result = await sendAdminNotificationEmail({
      title,
      detail: renderFields(body.data),
    });

    if (!result.ok) {
      console.error("[AFF submission] admin notification failed", result.error);
      return NextResponse.json(
        { ok: false, error: "notification_failed" },
        { status: 503 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[AFF submission] failed", error);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
