/**
 * The eight courier category pillars approved for TrackAllInOne.
 *
 * This is the single source of truth shared by the Sanity schema
 * (dropdown values), the Guides page cards and the pillar article
 * route, so the three can never drift apart. `value` is what is
 * stored in Sanity as `categoryType` / `pillarCategory`.
 */
export const PILLAR_CATEGORIES = [
  {
    value: "postal-services",
    title: "Postal Services",
    description:
      "How national postal operators move letters and parcels, how international mail is handed between countries, and how postal tracking really works.",
    tags: ["National post", "International mail"],
  },
  {
    value: "express-couriers",
    title: "Express Couriers",
    description:
      "Time-definite delivery explained: cut-off times, hub sorting, air networks, guaranteed services and why express costs more.",
    tags: ["Urgent delivery", "Time-definite"],
  },
  {
    value: "parcel-delivery-networks",
    title: "Parcel Delivery Networks",
    description:
      "Domestic parcel networks from drop-off to doorstep: depots, linehaul, last-mile rounds, returns and failed-delivery handling.",
    tags: ["Domestic parcels", "Returns"],
  },
  {
    value: "ecommerce-cod-logistics",
    title: "E-commerce and COD Logistics",
    description:
      "Delivery for online sellers: cash on delivery, warehousing, fulfilment, returns processing and seller tracking tools.",
    tags: ["Online sellers", "Cash on delivery"],
  },
  {
    value: "international-shipping",
    title: "International Shipping",
    description:
      "Cross-border parcels end to end: export and import scans, customs clearance, duties and taxes, and realistic transit times.",
    tags: ["Customs", "Cross-border"],
  },
  {
    value: "freight-supply-chain",
    title: "Freight and Supply Chain Logistics",
    description:
      "Pallets, air and sea freight, warehousing and B2B supply chains: how large shipments move and how freight tracking differs.",
    tags: ["Freight", "Warehousing"],
  },
  {
    value: "last-mile-delivery",
    title: "Last-Mile Delivery",
    description:
      "The final leg to your door: same-day delivery, lockers, pickup points, delivery windows and what happens after a missed attempt.",
    tags: ["Same-day", "Lockers"],
  },
  {
    value: "business-shipping-apis",
    title: "Business Shipping and API Integrations",
    description:
      "Shipping for businesses: label creation, rate and tracking APIs, store integrations, webhooks and automation.",
    tags: ["APIs", "Store integrations"],
  },
];

export const PILLAR_CATEGORY_VALUES = PILLAR_CATEGORIES.map(
  (category) => category.value
);

export function getPillarCategory(value) {
  return (
    PILLAR_CATEGORIES.find((category) => category.value === value) || null
  );
}

/** Canonical path for a published pillar guide. */
export function pillarPath(pillar) {
  return `/guides/pillars/${pillar.slug}`;
}

/**
 * A pillar belongs in the sitemap (and is indexable) only when it is
 * published, its publish slot has passed and editors have not set
 * the noindex control.
 */
export function isPillarIndexable(pillar, now = Date.now()) {
  return Boolean(
    pillar?.slug &&
      pillar.publishedAt &&
      new Date(pillar.publishedAt).getTime() <= now &&
      pillar.noIndex !== true
  );
}

/**
 * Merge published pillar documents into the fixed eight-category
 * order for the Guides page. Categories without a published pillar
 * yet keep their card (with `pillar: null`) so the section always
 * shows all eight and never links to a page that does not exist.
 * When several pillars share a category, the featured one with the
 * lowest displayOrder wins.
 */
export function mergePillarCategories(pillars = []) {
  const byCategory = new Map();

  for (const pillar of pillars || []) {
    if (!pillar?.categoryType || !pillar?.slug) continue;
    const existing = byCategory.get(pillar.categoryType);
    if (!existing || comparePillars(pillar, existing) < 0) {
      byCategory.set(pillar.categoryType, pillar);
    }
  }

  return PILLAR_CATEGORIES.map((category, index) => ({
    ...category,
    number: String(index + 1).padStart(2, "0"),
    pillar: byCategory.get(category.value) || null,
  }));
}

function comparePillars(a, b) {
  const featured =
    Number(b.featuredOnGuides === true) -
    Number(a.featuredOnGuides === true);
  if (featured !== 0) return featured;
  return (a.displayOrder ?? 100) - (b.displayOrder ?? 100);
}
