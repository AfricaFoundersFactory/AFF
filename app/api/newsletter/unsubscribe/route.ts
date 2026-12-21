import { NextResponse } from "next/server";
import { unsubscribeNewsletterByToken } from "@/lib/services/newsletter";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const outcome = await unsubscribeNewsletterByToken(token);
  if (!outcome.ok) {
    return NextResponse.json({ ok: false, error: "invalid_token" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fr";
  if (token) {
    await unsubscribeNewsletterByToken(token);
  }
  return NextResponse.redirect(
    new URL(`/${locale}/newsletter/unsubscribe?done=${token ? "1" : "0"}`, url.origin),
  );
}
