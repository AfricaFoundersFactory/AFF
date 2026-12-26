import type { NextRequest } from "next/server";
import { readSprintRequest, sprintResponse, sprintServerError, sprintToken } from "@/lib/sprint/http";
import { verifyCode } from "@/lib/sprint/service";

export async function POST(request: NextRequest) {
  try {
    const guarded = await readSprintRequest(request, "verify", 20);
    if ("response" in guarded) return guarded.response;
    const code = typeof guarded.body.code === "string" ? guarded.body.code : "";
    return await sprintResponse(await verifyCode(sprintToken(request), code));
  } catch (error) {
    return sprintServerError(error);
  }
}
