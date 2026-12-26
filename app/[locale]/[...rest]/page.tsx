import { notFound } from "next/navigation";

/** Unknown addresses under /fr or /en show app/[locale]/not-found.tsx, in the site's design. */
export default function UnknownPage() {
  notFound();
}
