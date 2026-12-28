import type { Metadata } from "next";

/** Picture shown when a page is shared on WhatsApp, LinkedIn or Facebook: 1200 x 630. Change ?v= with the file. */
export type ShareImage = { url: string; alt: string };
const DEFAULT_IMAGE: ShareImage = {
  url: "/sprint/img/partage.jpg?v=20261228",
  alt: "Marouane Jebbar, coach du Sprint AFF : quatre semaines en ligne, 50 000 F",
};
export const STARTUP_IMAGE: ShareImage = {
  url: "/sprint/img/partage-startups.jpg?v=20261228",
  alt: "Programme Startup d'Africa Founders Factory : préparer ta levée de fonds en huit semaines",
};

/** Metadata shared by the long public pages. French only, so no language alternates. */
export function pageMetadata({
  title,
  description,
  path,
  published,
  updated,
  image = DEFAULT_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  published?: string;
  updated?: string;
  image?: ShareImage;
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
      images: [{ url: image.url, width: 1200, height: 630, alt: image.alt }],
      ...(published ? { type: "article", publishedTime: published, modifiedTime: updated } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
