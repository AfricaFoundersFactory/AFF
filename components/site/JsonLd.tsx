import { toScript } from "@/lib/site/structured-data";

/** Structured data for search engines. A plain <script>: it is data, not code. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toScript(data) }} />;
}
