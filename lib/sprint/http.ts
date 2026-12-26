import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit, hashClientIdentifier } from "@/lib/security/rate-limit";
import { getCohortStatus, type SprintResult } from "./service";

const COOKIE = "aff_sprint";
const SIXTY_DAYS = 60 * 60 * 24 * 60;

export const sprintToken = (request: NextRequest) => request.cookies.get(COOKIE)?.value ?? null;

/** The page and the API share one origin: any other origin is refused before the body is read. */
function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const host = new URL(origin).host;
    return host === request.headers.get("host") || host === request.headers.get("x-forwarded-host");
  } catch {
    return false;
  }
}

export type SprintBody = Record<string, unknown>;

/** Shared guard of every POST: origin, rate limit, JSON object. */
export async function readSprintRequest(
  request: NextRequest,
  bucket: string,
  limit: number,
): Promise<{ body: SprintBody } | { response: NextResponse }> {
  const refuse = (error: string, status: number, extra?: object) => ({
    response: NextResponse.json({ ok: false, error, ...extra }, { status }),
  });
  if (!sameOrigin(request)) return refuse("forbidden", 403);

  const client = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "local";
  const rate = checkRateLimit({
    bucket: `sprint-${bucket}`,
    key: hashClientIdentifier(client),
    limit,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) return refuse("rate_limited", 429, { retryAfterSeconds: rate.retryAfterSeconds });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return refuse("validation", 400);
  return { body: body as SprintBody };
}

const STATUS: Record<string, number> = {
  no_registration: 401,
  not_verified: 409,
  already_registered: 409,
  closed: 409,
  full: 409,
  cooldown: 429,
  too_many_codes: 429,
  code_locked: 429,
  email_unavailable: 503,
  email_failed: 502,
};

export async function sprintResponse(result: SprintResult): Promise<NextResponse> {
  const cohort = await getCohortStatus();
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error, retryAfterSeconds: result.retryAfterSeconds, cohort },
      { status: STATUS[result.error] ?? 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  const response = NextResponse.json(
    { ok: true, registration: result.view, cohort, ...(result.debugCode ? { debugCode: result.debugCode } : {}) },
    { headers: { "Cache-Control": "no-store" } },
  );
  if (result.token) {
    response.cookies.set({
      name: COOKIE,
      value: result.token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/sprint",
      maxAge: SIXTY_DAYS,
    });
  }
  return response;
}

/**
 * Drizzle puts the query parameters (name, phone, e-mail) in its own message:
 * only the database error underneath is logged.
 */
export function sprintServerError(error: unknown): NextResponse {
  const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
  const message = cause instanceof Error ? cause.message : "unknown error";
  console.error("[sprint]", message.startsWith("Failed query") ? "database query failed" : message);
  return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
}
