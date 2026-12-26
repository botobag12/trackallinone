import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PILLAR_CATEGORIES,
  getPillarCategory,
  isPillarIndexable,
  mergePillarCategories,
  pillarPath,
} from "../src/lib/pillar-categories.js";

test("exactly eight approved courier categories in order", () => {
  assert.deepEqual(
    PILLAR_CATEGORIES.map((category) => category.title),
    [
      "Postal Services",
      "Express Couriers",
      "Parcel Delivery Networks",
      "E-commerce and COD Logistics",
      "International Shipping",
      "Freight and Supply Chain Logistics",
      "Last-Mile Delivery",
      "Business Shipping and API Integrations",
    ]
  );
  assert.equal(new Set(PILLAR_CATEGORIES.map((c) => c.value)).size, 8);
});

test("empty state: all eight cards, none linked", () => {
  const merged = mergePillarCategories([]);
  assert.equal(merged.length, 8);
  assert.ok(merged.every((category) => category.pillar === null));
  assert.equal(merged[0].number, "01");
  assert.equal(merged[7].number, "08");
});

test("published pillar fills only its category card", () => {
  const merged = mergePillarCategories([
    {
      title: "Postal pillar",
      slug: "postal-services-guide",
      categoryType: "postal-services",
    },
  ]);
  assert.equal(merged[0].pillar.slug, "postal-services-guide");
  assert.ok(merged.slice(1).every((category) => category.pillar === null));
  assert.equal(pillarPath(merged[0].pillar), "/guides/pillars/postal-services-guide");
});

test("featured pillar with lowest displayOrder wins a category", () => {
  const merged = mergePillarCategories([
    { slug: "plain", categoryType: "express-couriers", displayOrder: 1 },
    {
      slug: "featured",
      categoryType: "express-couriers",
      displayOrder: 50,
      featuredOnGuides: true,
    },
  ]);
  assert.equal(merged[1].pillar.slug, "featured");
});

test("unknown category values are ignored, lookup is safe", () => {
  const merged = mergePillarCategories([
    { slug: "x", categoryType: "not-a-category" },
  ]);
  assert.ok(merged.every((category) => category.pillar === null));
  assert.equal(getPillarCategory("nope"), null);
  assert.equal(getPillarCategory("last-mile-delivery").title, "Last-Mile Delivery");
});

test("sitemap/index gate: published, due and not noindex only", () => {
  const now = Date.parse("2026-12-26T00:00:00Z");
  assert.equal(
    isPillarIndexable({ slug: "a", publishedAt: "2026-12-25T00:00:00Z" }, now),
    true
  );
  assert.equal(
    isPillarIndexable({ slug: "a", publishedAt: "2026-12-27T00:00:00Z" }, now),
    false
  );
  assert.equal(
    isPillarIndexable(
      { slug: "a", publishedAt: "2026-12-25T00:00:00Z", noIndex: true },
      now
    ),
    false
  );
  assert.equal(isPillarIndexable({ slug: "a" }, now), false);
  assert.equal(isPillarIndexable(null, now), false);
});

test("schema and routes are wired without touching tracking", () => {
  const read = (path) =>
    readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

  const schemaIndex = read("src/sanity/schemaTypes/index.js");
  assert.match(schemaIndex, /pillarGuideType/);

  const pillarSchema = read("src/sanity/schemaTypes/pillarGuideType.js");
  for (const field of [
    "categoryType",
    "seoTitle",
    "seoDescription",
    "officialSources",
    "relatedCouriers",
    "relatedArticles",
    "relatedCountries",
    "displayOrder",
    "featuredOnGuides",
    "noIndex",
    "reviewer",
  ]) {
    assert.match(pillarSchema, new RegExp(field), field);
  }

  const postSchema = read("src/sanity/schemaTypes/postType.js");
  assert.match(postSchema, /name: 'pillarGuide'/);
  assert.match(postSchema, /name: 'pillarCategory'/);

  const guidesPage = read("src/app/guides/page.js");
  assert.match(guidesPage, /GuidesPillarSections/);
  assert.match(guidesPage, /revalidate = 86400/);

  // Sitemap validation lives in the shared builder; the route only
  // fetches (daily-cached) and delegates, so pillars are filtered by
  // isPillarIndexable (published, due, not noindex) there.
  const sitemap = read("src/app/sitemap.js");
  assert.match(sitemap, /buildSitemapUrls/);
  const sitemapUrls = read("src/lib/sitemap-urls.js");
  assert.match(sitemapUrls, /isPillarIndexable/);
});
