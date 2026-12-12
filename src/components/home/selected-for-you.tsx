import { Link } from "@/i18n/navigation";
import { getServerTranslator } from "@/lib/i18n/get-server-translator";
import { regionLabelKey } from "@/lib/regions";
import { governorateBrowseHref, serviceCardHref } from "@/lib/discovery/home-nav";
import { bookabilityLabelKey, isBookable } from "@/lib/services/bookability";
import type { DiscoveryCard } from "@/lib/discovery/get-home-discovery";
import { HomeServiceCard } from "./home-service-card";

// HOME-1 — Layer 3: SELECTED FOR YOU (مختارات لك).
//
// A clean, bounded grid of the read model's DETERMINISTIC `recommended` list
// (newest published, region-scoped) — explicitly NOT AI or personalized. No client
// JS; follows the document direction (RTL / LTR). Renders nothing when there is
// nothing to show (honest empty — no skeletons, no filler).

type SelectedForYouProps = {
  items: DiscoveryCard[];
  /** The governorate the Home is scoped to (or null for All Oman) — "View all" keeps the same scope. */
  region?: string | null;
};

export async function SelectedForYou({ items, region = null }: SelectedForYouProps) {
  if (items.length === 0) return null;

  const t = await getServerTranslator("landing");
  const tCommon = await getServerTranslator("common");
  const tServices = await getServerTranslator("services");

  // 2026-12-11 "Omani sands" phase 2: a sand band with the heading + "View all", then a two-column
  // card grid on phones (three / six columns wider) — the reference's product rows, for services.
  return (
    <section aria-labelledby="home-selected-heading" className="mt-6 bg-muted/15 px-4 py-7 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="home-selected-heading" className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
              {t("home.selectedForYou")}
            </h2>
            <p className="text-sm text-foreground/70">{t("home.selectedForYouSubtitle")}</p>
          </div>
          <Link
            href={region ? governorateBrowseHref(region) : "/services"}
            className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            {t("home.viewAll")}
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((card) => {
            const labelKey = regionLabelKey(card.regionCode);
            const locationLabel = labelKey ? tCommon(labelKey) : null;
            // "From" ONLY when the headline is genuinely a floor (multiple active prices);
            // a single price shows bare — the card no longer claims a minimum it isn't.
            const priceLabel = card.price
              ? card.priceIsFrom
                ? t("home.priceFrom", { price: card.price })
                : card.price
              : null;
            return (
              <li key={card.id} className="min-w-0">
                <HomeServiceCard
                  href={serviceCardHref(card.id)}
                  name={card.name}
                  coverUrl={card.coverUrl}
                  locationLabel={locationLabel}
                  priceLabel={priceLabel}
                  availabilityLabel={tServices(bookabilityLabelKey(card.bookability))}
                  available={isBookable(card.bookability)}
                  seed={card.id}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
