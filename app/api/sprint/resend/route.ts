import type { NextRequest } from "next/server";
import { readSprintRequest, sprintResponse, sprintServerError, sprintToken } from "@/lib/sprint/http";
import { resendCode } from "@/lib/sprint/service";

export async function POST(request: NextRequest) {
  try {
    const guarded = await readSprintRequest(request, "resend", 8);
    if ("response" in guarded) return guarded.response;
    return await sprintResponse(await resendCode(sprintToken(request)));
  } catch (error) {
    return sprintServerError(error);
  }
}
