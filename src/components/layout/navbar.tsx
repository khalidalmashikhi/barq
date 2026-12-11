import { Link } from "@/i18n/navigation";
import { getSession } from "@/lib/auth";
import { getServerTranslator } from "@/lib/i18n/get-server-translator";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { navLinks } from "./nav-links";
import { MobileNav } from "./mobile-nav";
import { LanguageSwitcher } from "./language-switcher";

// Navbar — Phase F.1 (UI/UX Redesign Foundation). Server Component:
// reads session read-only via getSession() to decide Sign In vs. My
// Account, and to tell MobileNav (a small isolated Client Component)
// whether the user is authenticated — no mutation, consistent with
// RBAC helpers being server-only.
//
// NOW ACTUALLY WIRED IN — the prior "Visual Identity Sprint" version
// of this file was built but never rendered by any page
// ("STILL NOT WIRED INTO ANY PAGE", its own comment said). This phase
// renders it at the top of the new public landing page
// (src/app/[locale]/page.tsx), the first page that actually needs a
// marketing-site header. Also fixed: `next/link` → `@/i18n/navigation`'s
// locale-aware Link (the prior version's plain `next/link` usage would
// have dropped the current locale prefix on every click — the same
// class of bug every other navigational component in this app already
// avoids), and hardcoded Arabic strings → next-intl's "landing"
// namespace, for real bilingual parity instead of an Arabic-only nav.

// Phase 2 navbar revision (Brand Identity Reset): logo switched from
// "mark" to "wordmark" at h-10 (was h-7) for real brand presence — the
// icon alone at any size still only reads as an abstract shape; the
// wordmark gives it a legible name. h-10 was chosen because the
// Button component (the row's other content) already renders at
// roughly that height (py-2.5 + text-sm), so the header's own overall
// height is unchanged — the row was already governed by the button,
// not the previous, shorter logo. Added the first real, functional
// LanguageSwitcher — the only previously-existing "language" control
// anywhere (AppTopBar's Globe button) is a decorative placeholder with
// no dropdown/action, not a working switcher.

export async function Navbar() {
  const session = await getSession();
  const t = await getServerTranslator("landing");

  return (
    // 2026-12-11 "Omani sands" app shell: on phones the header is a compact app bar that blends into the
    // canvas (no divider line, tighter padding); from lg it keeps its divider and spacing as before.
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/85 backdrop-blur-md lg:border-border">
      {/* Phase 3C Slice A — header/overflow guards: gap + min-w-0 so the right cluster can shrink,
          the logo never clips (shrink-0 + object-contain), and the row never overflows horizontally. */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 overflow-x-clip px-4 py-3 sm:px-6 lg:py-4">
        <Link href="/" className="shrink-0">
          <Logo variant="wordmark" className="h-8 w-auto object-contain sm:h-10" />
        </Link>

        <nav className="hidden min-w-0 items-center gap-6 lg:flex">
          {navLinks.map((link) => {
            const className =
              "rounded-sm text-sm text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
            // In-page anchors (#...) stay raw <a>; real routes use the
            // locale-aware Link so the current locale prefix is preserved
            // (a raw <a href="/services"> dropped it — i18n stabilization).
            return link.href.startsWith("#") ? (
              <a key={link.href} href={link.href} className={className}>
                {t(link.labelKey)}
              </a>
            ) : (
              <Link key={link.href} href={link.href} className={className}>
                {t(link.labelKey)}
              </Link>
            );
          })}
        </nav>

        {/* Right cluster — the language switcher is ALWAYS visible here (never hidden in the
            hamburger); the auth button is desktop-only; the hamburger is mobile-only. */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <div className="hidden lg:block">
            {session ? (
              <Link href="/dashboard">
                <Button variant="secondary">{t("nav.myAccount")}</Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button variant="primary">{t("nav.signIn")}</Button>
              </Link>
            )}
          </div>
          <MobileNav isAuthenticated={Boolean(session)} />
        </div>
      </div>
    </header>
  );
}
