"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type {
  PublicEditorialResource,
  PublicResourceAccess,
  PublicResourceCategoryKey,
} from "@/lib/resources/public-library";

type CategoryItem = {
  key: PublicResourceCategoryKey;
  label: string;
};

type RelatedOfferLink = {
  code: "AFF_DIAGNOSTIC" | "BUSINESS_MODEL_SPRINT" | "AFF_EXPERT_PACK";
  name: string;
  price: string;
  href: string;
  external: boolean;
  ctaLabel: string;
};

type LibraryStrings = {
  searchPlaceholder: string;
  filterAllCategories: string;
  filterAccessAll: string;
  filterAccessFree: string;
  filterAccessPreview: string;
  badgeFree: string;
  badgePreview: string;
  readingTimeTemplate: string;
  readGuide: string;
  hideGuide: string;
  keyPointsTitle: string;
  relatedOfferPrefix: string;
  resultsCountTemplate: string;
  emptySearch: string;
  resetFilters: string;
};

export type LocalizedResourceView = {
  id: string;
  category: PublicResourceCategoryKey;
  categoryLabel: string;
  access: PublicResourceAccess;
  readingMinutes: number;
  formatLabel: string;
  title: string;
  summary: string;
  keyPoints: string[];
  practicalNote: string;
  relatedOfferCode: PublicEditorialResource["relatedOfferCode"];
};

export function PublicResourcesLibrary({
  categories,
  resources,
  offerLinks,
  strings,
}: {
  categories: CategoryItem[];
  resources: LocalizedResourceView[];
  offerLinks: Record<PublicEditorialResource["relatedOfferCode"], RelatedOfferLink>;
  strings: LibraryStrings;
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<PublicResourceCategoryKey | "all">("all");
  const [activeAccess, setActiveAccess] = useState<PublicResourceAccess | "all">("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    resources[0] ? { [resources[0].id]: true } : {},
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (activeAccess !== "all" && item.access !== activeAccess) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.summary,
        item.categoryLabel,
        item.formatLabel,
        ...item.keyPoints,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [resources, query, activeCategory, activeAccess]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetAll = () => {
    setQuery("");
    setActiveCategory("all");
    setActiveAccess("all");
  };

  return (
    <div>
      <div className="mb-8 rounded-[var(--radius-aff-lg)] border border-aff-line bg-aff-bg2 p-5 sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={strings.searchPlaceholder}
              aria-label={strings.searchPlaceholder}
              className="w-full rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg px-4 py-3 text-[14.5px] text-aff-text placeholder:text-aff-muted focus:border-aff-accent"
            />
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={strings.filterAccessAll}
          >
            {(
              [
                { key: "all", label: strings.filterAccessAll },
                { key: "free", label: strings.filterAccessFree },
                { key: "preview", label: strings.filterAccessPreview },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveAccess(opt.key)}
                aria-pressed={activeAccess === opt.key}
                className={cn(
                  "rounded-[var(--radius-aff-pill)] border px-3.5 py-2 text-xs font-semibold transition-colors",
                  activeAccess === opt.key
                    ? "border-aff-cta-bg bg-aff-cta-bg text-aff-cta-fg"
                    : "border-aff-line bg-aff-bg text-aff-muted hover:border-aff-accent hover:text-aff-text",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            aria-pressed={activeCategory === "all"}
            className={cn(
              "rounded-[var(--radius-aff-pill)] border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeCategory === "all"
                ? "border-aff-accent bg-aff-bg3 text-aff-accent"
                : "border-aff-line bg-transparent text-aff-muted hover:text-aff-text",
            )}
          >
            {strings.filterAllCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategory(cat.key)}
              aria-pressed={activeCategory === cat.key}
              className={cn(
                "rounded-[var(--radius-aff-pill)] border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                activeCategory === cat.key
                  ? "border-aff-accent bg-aff-bg3 text-aff-accent"
                  : "border-aff-line bg-transparent text-aff-muted hover:text-aff-text",
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 text-xs font-semibold tracking-[0.06em] text-aff-muted uppercase">
        {strings.resultsCountTemplate.replace("{count}", String(filtered.length))}
      </div>

      {filtered.length === 0 ? (
        <Card padding="lg" className="text-left">
          <p className="mb-4 text-[15px] text-aff-muted">{strings.emptySearch}</p>
          <Button type="button" variant="secondary" onClick={resetAll}>
            {strings.resetFilters}
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {filtered.map((item) => {
            const expanded = Boolean(expandedIds[item.id]);
            const relatedOffer = offerLinks[item.relatedOfferCode];

            return (
              <Card
                key={item.id}
                padding="lg"
                className="flex flex-col justify-between text-left"
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-[var(--radius-aff-pill)] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase",
                        item.access === "free"
                          ? "bg-aff-bg3 text-aff-accent"
                          : "bg-aff-orange/12 text-aff-orange-text",
                      )}
                    >
                      {item.access === "free" ? strings.badgeFree : strings.badgePreview}
                    </span>
                    <span className="text-xs font-semibold text-aff-muted">
                      {item.categoryLabel}
                    </span>
                    <span className="text-xs text-aff-muted">
                      · {item.formatLabel} ·{" "}
                      {strings.readingTimeTemplate.replace(
                        "{minutes}",
                        String(item.readingMinutes),
                      )}
                    </span>
                  </div>

                  <h3 className="font-heading text-xl font-semibold leading-[1.3] text-aff-text">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 max-w-[60ch] text-[14.5px] leading-relaxed text-aff-muted">
                    {item.summary}
                  </p>

                  {expanded ? (
                    <div className="mt-5 rounded-[var(--radius-aff-md)] border border-aff-line bg-aff-bg p-5">
                      <div className="mb-3 text-xs font-semibold tracking-[0.08em] text-aff-accent uppercase">
                        {strings.keyPointsTitle}
                      </div>
                      <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-aff-text">
                        {item.keyPoints.map((pt) => (
                          <li key={pt} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-[8px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-aff-violet"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 border-t border-aff-line pt-3.5 text-[13px] leading-relaxed text-aff-muted">
                        {item.practicalNote}
                      </p>

                      {relatedOffer ? (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-aff-line pt-3.5">
                          <div className="text-xs text-aff-muted">
                            {strings.relatedOfferPrefix}{" "}
                            <strong className="text-aff-text">
                              {relatedOffer.name} ({relatedOffer.price})
                            </strong>
                          </div>
                          {relatedOffer.external ? (
                            <a
                              href={relatedOffer.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-aff-accent underline underline-offset-2"
                            >
                              {relatedOffer.ctaLabel} →
                            </a>
                          ) : (
                            <Link
                              href={relatedOffer.href}
                              className="text-xs font-semibold text-aff-accent underline underline-offset-2"
                            >
                              {relatedOffer.ctaLabel} →
                            </Link>
                          )}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => toggleExpand(item.id)}
                    className="text-sm font-semibold text-aff-accent hover:text-aff-accent-hover"
                  >
                    {expanded ? strings.hideGuide : `${strings.readGuide} →`}
                  </button>

                  {item.access === "preview" && relatedOffer ? (
                    <ButtonLink
                      href={relatedOffer.href}
                      external={relatedOffer.external}
                      variant="secondary"
                      className="px-4 py-2 text-xs"
                    >
                      {relatedOffer.name}
                    </ButtonLink>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
