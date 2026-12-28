import { NextResponse, type NextRequest } from "next/server";
import { sendStartupRequestReceived } from "@/lib/email/send";
import { isHoneypotFilled } from "@/lib/security/rate-limit";
import { recordPublicSubmission } from "@/lib/services/public-submissions";
import { STARTUP_OFFERS } from "@/lib/site/startups";
import { formatXof } from "@/lib/sprint/config";
import { readSprintRequest, sprintServerError } from "@/lib/sprint/http";
import { CUSTOMER_RANGES, parseStartupRequest } from "@/lib/startups/request";

/** Request form of /fr/startups: kept in the database, sent to the owner, acknowledged to the founder. */
export async function POST(request: NextRequest) {
  try {
    const guarded = await readSprintRequest(request, "startups", 5);
    if ("response" in guarded) return guarded.response;
    const { body } = guarded;
    if (typeof body.website === "string" && isHoneypotFilled(body.website)) {
      return NextResponse.json({ ok: false, error: "validation" }, { status: 400 });
    }
    const parsed = parseStartupRequest(body);
    if (!parsed.ok) {
      return NextResponse.json({ ok: false, error: "validation", fields: parsed.fields }, { status: 400 });
    }
    const { offer, name, email, whatsapp, startup, customers } = parsed.request;
    const { name: offerName, priceXof } = STARTUP_OFFERS[offer];

    await recordPublicSubmission({
      kind: "startup",
      email,
      payload: {
        Offre: `${offerName}, ${formatXof(priceXof)}`,
        Nom: name,
        "E-mail": email,
        WhatsApp: whatsapp,
        Startup: startup,
        Clients: CUSTOMER_RANGES[customers],
      },
      notificationTitle: `Demande startup : ${offerName}, ${name}`,
      replyTo: email,
    });

    // The request is already saved: a failed acknowledgement must not look like a failed request.
    const acknowledged = await sendStartupRequestReceived(email, { name, offerName }).then(
      (result) => result.ok,
      () => false,
    );
    return NextResponse.json({ ok: true, acknowledged }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return sprintServerError(error);
  }
}
