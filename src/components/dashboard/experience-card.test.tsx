import { describe, it, expect, vi } from "vitest";

// The marketplace card must be ONE anchor to the service detail page, with no
// nested interactive elements (guards against the <a> inside <a> hydration
// regression) and no inert favorite button.

function LinkMock() {
  return null;
}
vi.mock("@/i18n/navigation", () => ({ Link: LinkMock }));
// Echoes the key, and appends the price for ICU calls so "From {price}" threading is visible.
vi.mock("next-intl", () => ({
  useTranslations: () => (k: string, p?: Record<string, unknown>) => (p?.price ? `${k}:${p.price}` : k),
}));
vi.mock("framer-motion", () => ({
  motion: { article: (props: Record<string, unknown>) => ({ __article: true, props }) },
}));
vi.mock("./destination-image", () => ({ DestinationImage: () => null }));
vi.mock("@/components/ui/brand-pattern", () => ({
  BrandPattern: () => null,
  getBrandPatternTone: () => "a",
}));

const { ExperienceCard } = await import("./experience-card");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function walk(node: any, visit: (n: any) => void) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((n) => walk(n, visit));
    return;
  }
  visit(node);
  const children = node.props?.children ?? node.props?.props?.children;
  if (children !== undefined) walk(children, visit);
}

describe("ExperienceCard", () => {
  it("is a single anchor to the service detail page, with no nested links or buttons", () => {
    const tree = ExperienceCard({ serviceId: "svc-1", title: "Desert Trek", providerName: "Acme", price: "25 OMR" });

    let linkCount = 0;
    let linkHref: string | undefined;
    let buttonCount = 0;
    walk(tree, (n) => {
      if (n.type === LinkMock) {
        linkCount += 1;
        linkHref = n.props?.href as string;
      }
      if (n.type === "button" || n.type === "a") buttonCount += 1;
    });

    expect(linkCount).toBe(1); // exactly one navigational element
    expect(linkHref).toBe("/services/svc-1");
    expect(buttonCount).toBe(0); // no favorite button, no nested raw anchor
  });

  // DISCOVERY & DETAIL TRUTHFULNESS — truthful "From" prefix and a compact availability signal.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function strings(tree: any): string[] {
    const out: string[] = [];
    walk(tree, (n) => {
      const c = n.props?.children;
      if (typeof c === "string") out.push(c);
      if (Array.isArray(c)) for (const x of c) if (typeof x === "string") out.push(x);
    });
    return out;
  }

  it("prefixes the price with 'From' ONLY when priceIsFrom is set", () => {
    const withFrom = strings(ExperienceCard({ serviceId: "s", title: "t", providerName: "p", price: "10 OMR", priceIsFrom: true }));
    expect(withFrom).toContain("fromPrice:10 OMR");

    const bare = strings(ExperienceCard({ serviceId: "s", title: "t", providerName: "p", price: "10 OMR", priceIsFrom: false }));
    expect(bare).toContain("10 OMR");
    expect(bare).not.toContain("fromPrice:10 OMR");
  });

  it("renders the shared availability label when given a state, and nothing when omitted", () => {
    const withAvail = strings(ExperienceCard({ serviceId: "s", title: "t", providerName: "p", price: "10 OMR", availability: "BOOKABLE_NOW" }));
    expect(withAvail).toContain("availabilityBookable");

    const none = strings(ExperienceCard({ serviceId: "s", title: "t", providerName: "p", price: "10 OMR" }));
    for (const key of ["availabilityBookable", "availabilityOpen", "availabilityNone", "availabilityUnavailable"]) {
      expect(none).not.toContain(key);
    }
  });
});

// 2026-12-13 "Omani sands" design phase 3 — the opt-in app-style look keeps every rule above.
describe("ExperienceCard appearance='sands'", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function strings(tree: any): string[] {
    const out: string[] = [];
    walk(tree, (n) => {
      const c = n.props?.children;
      if (typeof c === "string") out.push(c);
      if (Array.isArray(c)) for (const x of c) if (typeof x === "string") out.push(x);
    });
    return out;
  }

  it("is still exactly one link to the detail page, with no buttons or raw anchors", () => {
    const tree = ExperienceCard({ serviceId: "svc-9", title: "Khasab Dhow", providerName: "Acme", price: "25 OMR", appearance: "sands" });
    let links = 0;
    let href: string | undefined;
    let others = 0;
    walk(tree, (n) => {
      if (n.type === LinkMock) {
        links += 1;
        href = n.props?.href as string;
      }
      if (n.type === "button" || n.type === "a") others += 1;
    });
    expect(links).toBe(1);
    expect(href).toBe("/services/svc-9");
    expect(others).toBe(0);
  });

  it("shows title, provider, governorate, 'From' price and the availability label — nothing invented", () => {
    const text = strings(
      ExperienceCard({
        serviceId: "s",
        title: "Khasab Dhow",
        providerName: "Acme",
        price: "10 OMR",
        priceIsFrom: true,
        location: "Musandam",
        availability: "NO_CURRENT_AVAILABILITY",
        appearance: "sands",
      }),
    );
    expect(text).toEqual(expect.arrayContaining(["Khasab Dhow", "Acme", "Musandam", "fromPrice:10 OMR", "availabilityNone"]));
  });

  it("falls back to the neutral 'price unavailable' label and omits absent chips", () => {
    const text = strings(ExperienceCard({ serviceId: "s", title: "t", providerName: "p", appearance: "sands" }));
    expect(text).toContain("priceUnavailableLabel");
    for (const key of ["availabilityBookable", "availabilityOpen", "availabilityNone", "availabilityUnavailable"]) {
      expect(text).not.toContain(key);
    }
  });
});
