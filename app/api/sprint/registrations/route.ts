import { NextResponse, type NextRequest } from "next/server";
import { isHoneypotFilled } from "@/lib/security/rate-limit";
import { parseContact } from "@/lib/sprint/contact";
import { readSprintRequest, sprintResponse, sprintServerError, sprintToken } from "@/lib/sprint/http";
import { register } from "@/lib/sprint/service";

export async function POST(request: NextRequest) {
  try {
    const guarded = await readSprintRequest(request, "register", 8);
    if ("response" in guarded) return guarded.response;
    const { body } = guarded;

    if (typeof body.website === "string" && isHoneypotFilled(body.website)) {
      return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
    }
    const parsed = parseContact(body);
    if (!parsed.ok) {
      return NextResponse.json({ ok: false, error: "validation", fields: parsed.fields }, { status: 400 });
    }
    return await sprintResponse(await register(parsed.contact, sprintToken(request)));
  } catch (error) {
    return sprintServerError(error);
  }
}
