import type { Metadata } from "next";

/** Metadata shared by the long public pages. French only, so no language alternates. */
export function pageMetadata({
  title,
  description,
  path,
  published,
  updated,
}: {
  title: string;
  description: string;
  path: string;
  published?: string;
  updated?: string;
}): Metadata {
  return {
    title: { absolute: `${title} | AFF` },
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Africa Founders Factory",
      locale: "fr_FR",
      images: [{ url: "/sprint/img/partage.jpg?v=20261228", width: 1200, height: 630, alt: "Marouane Jebbar, coach du Sprint AFF : quatre semaines en ligne, 50 000 F" }],
      ...(published ? { type: "article", publishedTime: published, modifiedTime: updated } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
