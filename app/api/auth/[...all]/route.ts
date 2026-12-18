import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth/better-auth";
import { isDatabaseConfigured } from "@/db/client";
import { NextResponse } from "next/server";

function notConfigured() {
  return NextResponse.json(
    {
      error:
        "Auth is not configured on this deployment (no DATABASE_URL). " +
        "See AFF_R03_AUTH_DB.md.",
    },
    { status: 503 },
  );
}

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) return notConfigured();
  return toNextJsHandler(getAuth().handler).GET(request);
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return notConfigured();
  return toNextJsHandler(getAuth().handler).POST(request);
}
