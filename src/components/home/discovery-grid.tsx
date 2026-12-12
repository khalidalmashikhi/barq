import { Link } from "@/i18n/navigation";
import { getServerTranslator } from "@/lib/i18n/get-server-translator";
import { DISCOVERY_GROUP_KEYS, type DiscoveryGroupKey } from "@/lib/discovery/discovery-groups";
import { discoveryNavItems } from "@/lib/discovery/home-nav";
import { discoveryIcon } from "./discovery-icons";

// HOME-1 — Layer 2: WHAT ARE YOU LOOKING FOR?
//
// The six approved discovery groups, in canonical registry order, each a single
// icon + label card. Classification is the app-owned registry's authority
// (discoveryNavItems → sortOrder), NEVER a label or the serviceTypeKey vertical.
// A card carries ONLY an icon and a label — no description, count, badge, price,
// or rating. MORE is a navigation entry into the broader /services browse
// surface (discoveryGroupHref), never a random service bucket.
//
// Region-aware: the active governorate (if any) rides along in each href so the
// destination listing opens already scoped to the same governorate the visitor
// picked in the hero.

// Typed bridge group-key -> its "landing" message key. Co-located and
// `satisfies`-checked so a renamed/removed key is a compile error, and so the
// literal keys stay assignable to the strict next-intl translator.
const GROUP_LABEL_KEY = {
  EXPERIENCES: "discoveryExperiences",
  TOURIST_GUIDES: "discoveryTouristGuides",
  TRANSPORT: "discoveryTransport",
  CAR_RENTAL: "discoveryCarRental",
  MARINE_TRIPS: "discoveryMarineTrips",
  MORE: "discoveryMore",
} as const satisfies Record<DiscoveryGroupKey, string>;

// 2026-12-11 "Omani sands" phase 2: circular category tiles in one horizontally scrolling row on phones
// (a spread row from lg). Tints rotate through the logo's hues; the label sits under the circle.
const CARD_CLASSNAME =
  "group flex flex-col items-center gap-2 rounded-2xl p-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
const CIRCLE_TINTS = [
  "bg-secondary/15 text-secondary-700",
  "bg-primary/10 text-primary",
  "bg-accent/15 text-accent-700",
  "bg-muted/25 text-primary",
] as const;

type DiscoveryGridProps = {
  region: string | null;
};

export async function DiscoveryGrid({ region }: DiscoveryGridProps) {
  const t = await getServerTranslator("landing");
  const items = discoveryNavItems(region);

  return (
    <section aria-labelledby="home-discovery-heading" className="py-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <h2 id="home-discovery-heading" className="mb-4 px-4 text-xl font-bold tracking-tight text-primary sm:px-6 sm:text-2xl">
          {t("home.whatLookingFor")}
        </h2>

        <ul className="flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:px-6 lg:justify-between [&::-webkit-scrollbar]:hidden">
          {items.map((item, index) => {
            const Icon = discoveryIcon(item.iconKey);
            return (
              <li key={item.key} className="w-[5.5rem] shrink-0">
                <Link href={item.href} className={CARD_CLASSNAME}>
                  <span
                    className={`flex size-[4.75rem] items-center justify-center rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 ${CIRCLE_TINTS[index % CIRCLE_TINTS.length]}`}
                  >
                    <Icon size={28} strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="text-sm font-medium leading-snug text-foreground">{t(GROUP_LABEL_KEY[item.key as DiscoveryGroupKey])}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// Re-exported for tests that assert canonical order without importing the registry.
export const HOME_DISCOVERY_ORDER = DISCOVERY_GROUP_KEYS;
