import { Map as MapIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getServerTranslator } from "@/lib/i18n/get-server-translator";

// 2026-10-17 — Trip planner entry point on the customer Home ("خطط رحلتك" / "Plan your trip").
// A plain link to the public planner page — no data, no request, nothing provider-related.

export async function PlanTripCard() {
  const t = await getServerTranslator("trips");
  return (
    // 2026-12-11 "Omani sands" phase 2: a navy feature card (the reference's highlighted band) with a
    // cream capsule call to action. Same copy, same destination.
    <section aria-labelledby="plan-trip-title" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 rounded-[1.75rem] bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-start gap-3">
          <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
            <MapIcon size={24} strokeWidth={1.75} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="plan-trip-title" className="text-xl font-semibold text-white">
              {t("homeCardTitle")}
            </h2>
            <p className="text-sm text-white/85">{t("homeCardBody")}</p>
          </div>
        </div>
        <Link href="/trips" className="inline-flex min-h-12 items-center justify-center rounded-full bg-card px-6 text-base font-semibold text-primary hover:bg-card/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-primary">
          {t("homeCardCta")}
        </Link>
      </div>
    </section>
  );
}
