import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

// 2026-12-11 "Omani sands" phase 2 — the Home trust tiles state only what the platform already does
// (admin-approved providers, per-governorate browsing, the pre-request total). They never promise
// payments (PAYMENT_PROVIDER is NONE) and carry no link, data or request.

vi.mock("@/lib/i18n/get-server-translator", () => ({
  getServerTranslator: async () => (key: string) => key,
}));

const { TrustHighlights } = await import("./trust-highlights");

function collectStrings(node: unknown, acc: string[] = []): string[] {
  if (typeof node === "string") acc.push(node);
  else if (Array.isArray(node)) for (const child of node) collectStrings(child, acc);
  else if (node && typeof node === "object") collectStrings((node as { props?: { children?: unknown } }).props?.children, acc);
  return acc;
}

const LOCALES = ["ar", "en", "de", "it", "pl", "fr", "cs", "ru"] as const;
const home = (l: string) => (JSON.parse(readFileSync(path.join(process.cwd(), "messages", l, "landing.json"), "utf8")) as { home: Record<string, string> }).home;

describe("TrustHighlights", () => {
  it("renders exactly three tiles — verified providers, governorates, clear price — in that order", async () => {
    const strings = collectStrings(await TrustHighlights());
    expect(strings).toEqual([
      "home.trustVerifiedTitle",
      "home.trustVerifiedBody",
      "home.trustRegionsTitle",
      "home.trustRegionsBody",
      "home.trustPriceTitle",
      "home.trustPriceBody",
    ]);
  });

  it("is static: no link, form, data access or server action", () => {
    const src = readFileSync(path.join(process.cwd(), "src/components/home/trust-highlights.tsx"), "utf8");
    expect(src).not.toMatch(/@\/lib\/db|prisma|fetch\(|Action\(|<Link|<a |<form/);
  });

  it.each(LOCALES)("%s: every trust key exists and none promises payment", (l) => {
    const m = home(l);
    for (const k of ["viewAll", "trustAria", "trustVerifiedTitle", "trustVerifiedBody", "trustRegionsTitle", "trustRegionsBody", "trustPriceTitle", "trustPriceBody"]) {
      expect(m[k]?.trim().length ?? 0, `${l}.home.${k}`).toBeGreaterThan(0);
    }
    for (const k of ["trustVerifiedTitle", "trustVerifiedBody", "trustRegionsTitle", "trustRegionsBody", "trustPriceTitle", "trustPriceBody"]) {
      expect(m[k], `${l}.home.${k}`).not.toMatch(/pay|دفع|zahl|paie|pagament|płat|plat|оплат/i);
    }
  });

  it("Arabic uses the approved wording and the correct brand spelling", () => {
    const ar = home("ar");
    expect(ar.trustVerifiedTitle).toBe("مزودون موثّقون");
    expect(ar.trustPriceTitle).toBe("سعر واضح");
    expect(JSON.stringify(ar)).not.toContain("بارق");
  });
});
