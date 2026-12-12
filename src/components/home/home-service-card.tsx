import { MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { clsx } from "@/components/ui/clsx";
import { BrandPattern, getBrandPatternTone } from "@/components/ui/brand-pattern";

// HOME-1 — the minimal customer service card used by "Selected for you".
//
// Honours the minimal DiscoveryCard DTO exactly: a large cover image, the title,
// ONE location fact, and a starting price — nothing else. Deliberately NO
// provider name/bio, description, status/verification badge, rating, or id. The
// whole card is a single <Link> (no nested anchors — the project's known
// nested-<a> hydration hazard). Pure/presentational: every string arrives already
// resolved, so this file has no i18n or data access and is trivially testable.

type HomeServiceCardProps = {
  href: string;
  name: string;
  /** Real uploaded Supabase cover URL, or null → approved brand-pattern fallback. */
  coverUrl: string | null;
  /** Already-localized governorate label, or null when the region is unknown. */
  locationLabel: string | null;
  /** Already-localized price label — "From {price}" only when it's really a floor,
   *  otherwise the bare price; null when no active price. */
  priceLabel: string | null;
  /** Already-localized compact availability label (Discovery & Detail Truthfulness),
   *  or null to show none. `available` only tints it (bookable vs muted). */
  availabilityLabel?: string | null;
  available?: boolean;
  /** Fallback-pattern seed so cards look stable/distinct without a cover. */
  seed: string;
  className?: string;
};

// 2026-12-11 "Omani sands" phase 2: an inset, rounded image inside a cream card; the governorate rides
// on the image as a navy chip and the availability as a small cream badge; then title and price.
// Same props, same single <Link>, same facts — only the presentation changed.
export function HomeServiceCard({ href, name, coverUrl, locationLabel, priceLabel, availabilityLabel = null, available = false, seed, className }: HomeServiceCardProps) {
  return (
    <Link
      href={href}
      aria-label={name}
      className={clsx(
        "group block h-full rounded-[1.6rem] border border-foreground/10 bg-card p-2 transition-shadow duration-300 hover:shadow-premium focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-accent/10">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- provider-supplied Supabase host; next/image remotePatterns is a POST-LAUNCH follow-up
          <img
            src={coverUrl}
            alt={name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-accent/10 text-primary/25">
            <BrandPattern tone={getBrandPatternTone(seed)} className="absolute inset-0" />
            <MapPin size={28} strokeWidth={1.5} className="relative" aria-hidden />
          </div>
        )}

        {locationLabel ? (
          <span className="absolute start-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
            {locationLabel}
          </span>
        ) : null}

        {/* Compact, truthful availability signal on the image. */}
        {availabilityLabel ? (
          <span
            className={clsx(
              "absolute bottom-2 end-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-card/95 px-2.5 py-1 text-xs font-semibold",
              available ? "text-secondary-700" : "text-foreground/70",
            )}
          >
            {availabilityLabel}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1 px-1.5 pb-1.5 pt-2.5">
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">{name}</h3>
        {priceLabel ? <span className="text-base font-bold text-primary">{priceLabel}</span> : null}
      </div>
    </Link>
  );
}
