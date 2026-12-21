import { NextResponse } from "next/server";
import {
  checkRateLimit,
  hashClientIdentifier,
  isHoneypotFilled,
} from "@/lib/security/rate-limit";
import { recordPublicSubmission } from "@/lib/services/public-submissions";

type SubmissionKind = "community" | "pitch";

export async function POST(request: Request) {
  try {
    const forwarded =
      request.headers.get("x-forwarded-for") ??
      request.headers.get("x-real-ip") ??
      "local";
    const clientKey = hashClientIdentifier(forwarded);

    const limit = checkRateLimit({
      bucket: "public-submissions",
      key: clientKey,
      limit: 8,
      windowMs: 10 * 60 * 1000,
    });

    if (!limit.allowed) {
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    }

    const body = (await request.json()) as {
      kind?: SubmissionKind;
      data?: Record<string, unknown>;
      honeypot?: string;
    };

    if (isHoneypotFilled(body.honeypot)) {
      return NextResponse.json({ ok: true });
    }

    if (
      (body.kind !== "community" && body.kind !== "pitch") ||
      !body.data ||
      typeof body.data !== "object"
    ) {
      return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
    }

    const emailCandidate =
      typeof body.data.email === "string" ? body.data.email : null;

    const notificationTitle =
      body.kind === "community"
        ? "Nouvelle demande d'inscription AFF"
        : "Nouvelle candidature Pitch AFF";

    const result = await recordPublicSubmission({
      kind: body.kind,
      email: emailCandidate,
      payload: body.data,
      notificationTitle,
    });

    return NextResponse.json({ ok: true, id: result.id, emailDelivered: result.emailDelivered });
  } catch (error) {
    console.error("[AFF submission] failed", error);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}
