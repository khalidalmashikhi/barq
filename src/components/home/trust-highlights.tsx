import { ShieldCheck, MapPin, ReceiptText } from "lucide-react";
import { getServerTranslator } from "@/lib/i18n/get-server-translator";

// 2026-12-11 "Omani sands" phase 2 — three short trust tiles under the categories.
//
// Every line states something the platform ALREADY does — nothing aspirational:
//   • verified providers — a provider only publishes after BARQ's admin approval;
//   • by governorate     — the whole marketplace can be browsed per governorate (region filter);
//   • clear price        — the booking form shows the full expected total before the request.
// Payments are deliberately NOT mentioned (PAYMENT_PROVIDER is NONE). Static, server-rendered, no data.

const TILES = [
  { icon: ShieldCheck, tint: "bg-secondary/15 text-secondary-700", title: "home.trustVerifiedTitle", body: "home.trustVerifiedBody" },
  { icon: MapPin, tint: "bg-primary/10 text-primary", title: "home.trustRegionsTitle", body: "home.trustRegionsBody" },
  { icon: ReceiptText, tint: "bg-accent/15 text-accent-700", title: "home.trustPriceTitle", body: "home.trustPriceBody" },
] as const;

export async function TrustHighlights() {
  const t = await getServerTranslator("landing");
  return (
    <section aria-label={t("home.trustAria")} className="px-4 py-2 sm:px-6 sm:py-6">
      <ul className="mx-auto grid max-w-6xl grid-cols-3 gap-2.5 sm:gap-4">
        {TILES.map(({ icon: Icon, tint, title, body }) => (
          <li key={title} className="flex flex-col items-center gap-2 rounded-[1.4rem] border border-foreground/10 bg-card px-2 py-4 text-center">
            <span aria-hidden className={`flex size-11 items-center justify-center rounded-full ${tint}`}>
              <Icon size={22} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-bold leading-snug text-primary">{t(title)}</span>
            <span className="text-xs leading-snug text-foreground/70">{t(body)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
