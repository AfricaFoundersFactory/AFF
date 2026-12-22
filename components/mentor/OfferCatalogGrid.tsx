import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { PublicOfferCode } from "@/lib/mentor/catalog";
import {
  resolveOfferBookingChannel,
  type OfferBookingLocale,
} from "@/lib/mentor/whatsapp";

export type OfferDisplayItem = {
  code: PublicOfferCode;
  badge: string;
  name: string;
  price: string;
  positioning: string;
  duration: string;
  deliverables: string[];
  note?: string;
  featured?: boolean;
};

export type OfferCtaStrings = {
  freeScore: string;
  whatsappFixed: string;
  whatsappCustom: string;
  emailFixed: string;
  emailCustom: string;
};

const CUSTOM_OFFER_CODES: readonly PublicOfferCode[] = [
  "EXECUTIVE_ADVISORY",
  "AFF_EXPERT_PACK",
];

export function OfferCatalogGrid({
  offers,
  locale,
  ctaStrings,
  compact = false,
}: {
  offers: OfferDisplayItem[];
  locale: OfferBookingLocale;
  ctaStrings: OfferCtaStrings;
  compact?: boolean;
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((offer) => {
        const channel = resolveOfferBookingChannel(offer.code, locale);
        const isCustom = CUSTOM_OFFER_CODES.includes(offer.code);

        let ctaLabel = ctaStrings.freeScore;
        if (channel.mode === "whatsapp") {
          ctaLabel = isCustom ? ctaStrings.whatsappCustom : ctaStrings.whatsappFixed;
        } else if (channel.mode === "email_fallback") {
          ctaLabel = isCustom ? ctaStrings.emailCustom : ctaStrings.emailFixed;
        }

        const visibleDeliverables = compact
          ? offer.deliverables.slice(0, 2)
          : offer.deliverables;

        return (
          <article
            key={offer.code}
            data-offer-code={offer.code}
            className={cn(
              "flex flex-col rounded-[var(--radius-aff-lg)] border p-7 text-left transition-shadow sm:p-8",
              offer.featured
                ? "border-aff-violet bg-aff-bg2 shadow-[var(--shadow-aff-raised)]"
                : "border-aff-line bg-aff-bg2 shadow-[var(--shadow-aff-card)]",
            )}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-block rounded-[var(--radius-aff-pill)] bg-aff-bg3 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-aff-accent uppercase">
                {offer.badge}
              </span>
            </div>

            <h3 className="font-heading text-xl font-semibold text-aff-text">
              {offer.name}
            </h3>

            <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-aff-muted">
              {offer.positioning}
            </p>

            <div className="mt-5 border-y border-aff-line py-4">
              <div className="font-serif text-3xl leading-tight text-aff-text sm:text-[34px]">
                {offer.price}
              </div>
              <div className="mt-1.5 text-xs font-medium text-aff-muted">
                {offer.duration}
              </div>
            </div>

            <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-sm leading-relaxed text-aff-text">
              {visibleDeliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[8px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aff-violet"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {!compact && offer.note ? (
              <p className="mt-5 text-xs leading-relaxed text-aff-muted">
                {offer.note}
              </p>
            ) : null}

            <div className="mt-7 pt-1">
              <ButtonLink
                href={channel.href}
                external={channel.external}
                variant={offer.featured ? "primary" : "secondary"}
                block
              >
                {ctaLabel}
              </ButtonLink>
            </div>
          </article>
        );
      })}
    </div>
  );
}
