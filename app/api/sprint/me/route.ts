import { NextResponse, type NextRequest } from "next/server";
import { getCohortStatus, getMyRegistration } from "@/lib/sprint/service";
import { sprintServerError, sprintToken } from "@/lib/sprint/http";

export const dynamic = "force-dynamic";

/** Places left, plus this browser's own registration if it started one. */
export async function GET(request: NextRequest) {
  try {
    const [cohort, registration] = await Promise.all([getCohortStatus(), getMyRegistration(sprintToken(request))]);
    return NextResponse.json({ ok: true, cohort, registration }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return sprintServerError(error);
  }
}
