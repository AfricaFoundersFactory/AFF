import { measurementId, measureScript } from "@/lib/site/measure";

/** Read at each request: setting AFF_GA_ID needs a restart, not a new version of the pages. */
export const dynamic = "force-dynamic";

export function GET() {
  return new Response(measureScript(measurementId()), {
    headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
