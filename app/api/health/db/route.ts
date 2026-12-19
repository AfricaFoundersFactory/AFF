import { NextResponse } from "next/server";
import { pingDatabase, isDatabaseConfigured } from "@/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, mode: "demo", error: "DATABASE_URL is not set" },
      { status: process.env.NODE_ENV === "production" ? 503 : 200 },
    );
  }

  const result = await pingDatabase();
  return NextResponse.json(
    { ok: result.ok, mode: "postgres", error: result.error },
    { status: result.ok ? 200 : 503 },
  );
}
