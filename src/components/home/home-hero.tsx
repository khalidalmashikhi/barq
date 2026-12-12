import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getServerTranslator } from "@/lib/i18n/get-server-translator";
import { homeGovernorateHref } from "@/lib/discovery/home-nav";
import { regionLabelKey } from "@/lib/regions";
import { clsx } from "@/components/ui/clsx";
import { GovernorateIcon } from "@/components/ui/governorate-icon";

// HOME-1 — Layer 1: HERO / SEARCH / GOVERNORATE.
//
// Deliberately compact (no full-bleed photo panel — BARQ has no real destination photos yet — no dual CTAs): one concise
// headline, one supporting line, the marketplace search, and the governorate
// scope selector — nothing else. Reuses the EXISTING hero.* copy (title/subtitle/
// search) rather than inventing new strings.
//
// Search is a plain GET form to /services (reuses its `q` param) — zero client JS.
// Governorate chips are plain <Link>s that re-scope the HOME itself
// (homeGovernorateHref → "/?region=CODE"); the page re-reads getHomeDiscovery for
// that region, so the previews below update. "All Oman" clears the scope. No
// client-side filtering is duplicated here — the server read model is the single
// source of the scoped data.

type HomeHeroProps = {
  governorates: { code: string; labelKey: string }[];
  selectedGovernorate: string | null;
};

export async function HomeHero({ governorates, selectedGovernorate }: HomeHeroProps) {
  const t = await getServerTranslator("landing");
  const tCommon = await getServerTranslator("common");

  // 2026-12-11 "Omani sands" phase 2: an app-style hero — start-aligned headline, the capsule search
  // right under it, and the governorate chips in ONE horizontally scrolling row (was four wrapped rows).
  const chipBase =
    "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
  const chipActive = "bg-primary text-primary-foreground shadow-premium";
  const chipIdle = "border border-foreground/10 bg-card text-foreground/75 hover:bg-primary/5 hover:text-primary";

  return (
    <section className="px-4 pb-4 pt-3 sm:px-6 sm:pb-8 sm:pt-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <p className="text-sm font-semibold text-secondary-700">{t("hero.eyebrow")}</p>

        <h1 className="text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">{t("hero.title")}</h1>

        <p className="text-base leading-relaxed text-foreground/70">{t("hero.subtitle")}</p>

        <form action="/services" method="GET" role="search" className="w-full">
          <div className="flex items-center gap-2 rounded-full border border-foreground/10 bg-card p-1.5 shadow-[0_6px_18px_rgba(9,67,103,0.07)]">
            <Search size={20} strokeWidth={2} className="ms-3 shrink-0 text-foreground/60" aria-hidden />
            <input
              type="search"
              name="q"
              aria-label={t("home.searchAria")}
              placeholder={t("hero.searchPlaceholder")}
              className="min-h-11 min-w-0 flex-1 bg-transparent px-1 text-base text-foreground placeholder:text-foreground/50 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {t("hero.searchButton")}
            </button>
          </div>
        </form>

        <nav
          aria-label={t("home.governorateAria")}
          className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          <Link
            href={homeGovernorateHref(null)}
            aria-current={selectedGovernorate === null ? "page" : undefined}
            className={clsx(chipBase, selectedGovernorate === null ? chipActive : chipIdle)}
          >
            {t("home.allOman")}
          </Link>
          {governorates.map((gov) => {
            const active = selectedGovernorate === gov.code;
            const labelKey = regionLabelKey(gov.code);
            if (!labelKey) return null;
            return (
              <Link
                key={gov.code}
                href={homeGovernorateHref(gov.code)}
                aria-current={active ? "page" : undefined}
                className={clsx(chipBase, "inline-flex items-center gap-1.5", active ? chipActive : chipIdle)}
              >
                <GovernorateIcon code={gov.code} size={14} strokeWidth={1.75} />
                {tCommon(labelKey)}
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
