import { NextResponse, type NextRequest } from "next/server";
import { isSprintPaymentMethod } from "@/lib/sprint/config";
import { readSprintRequest, sprintResponse, sprintServerError, sprintToken } from "@/lib/sprint/http";
import { requestPayment } from "@/lib/sprint/service";

export async function POST(request: NextRequest) {
  try {
    const guarded = await readSprintRequest(request, "payment", 12);
    if ("response" in guarded) return guarded.response;
    const { method, commitment } = guarded.body;
    if (!isSprintPaymentMethod(method) || commitment !== true) {
      return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
    }
    return await sprintResponse(await requestPayment(sprintToken(request), method));
  } catch (error) {
    return sprintServerError(error);
  }
}
