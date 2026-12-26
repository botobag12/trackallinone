import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { buildPageMetadata, DEFAULT_OG_IMAGE } from "../src/lib/metadata.js";
import { buildSitemapUrls, isValidSlug } from "../src/lib/sitemap-urls.js";
import { isCategoryIndexable } from "../src/lib/category-content.js";

const root = new URL("..", import.meta.url).pathname;
const read = (file) => readFileSync(join(root, file), "utf8");
const NOW = Date.parse("2026-12-26T00:00:00Z");
const PAST = "2026-12-01T00:00:00Z";
const FUTURE = "2027-01-01T00:00:00Z";

test("page metadata is page-specific for OG and Twitter", () => {
  const meta = buildPageMetadata({
    title: "DHL Tracking Guide",
    description: "Guide description.",
    path: "/guides/dhl",
  });
  assert.equal(meta.alternates.canonical, "https://www.trackallinone.com/guides/dhl");
  assert.equal(meta.openGraph.title, "DHL Tracking Guide | TrackAllInOne");
  assert.equal(meta.openGraph.description, "Guide description.");
  assert.equal(meta.openGraph.url, meta.alternates.canonical);
  assert.equal(meta.openGraph.images[0].width, 900);
  assert.equal(meta.openGraph.images[0].height, 600);
  assert.equal(meta.twitter.title, meta.openGraph.title);
  assert.equal(meta.twitter.description, "Guide description.");
  assert.deepEqual(meta.twitter.images, ["/TRACK.png"]);
  assert.equal(DEFAULT_OG_IMAGE.width, 900);

  const article = buildPageMetadata({
    title: "Post | TrackAllInOne",
    description: "Post description.",
    path: "/guides/dhl/post",
    type: "article",
    image: "https://cdn.sanity.io/images/x/y.jpg",
    imageAlt: "Post image",
    publishedTime: PAST,
  });
  assert.equal(article.openGraph.title, "Post | TrackAllInOne");
  assert.equal(article.openGraph.images[0].alt, "Post image");
  assert.equal(article.twitter.images[0], "https://cdn.sanity.io/images/x/y.jpg");
});

test("every public page builds metadata through the helper", () => {
  const files = [
    "src/app/about/page.js",
    "src/app/contact/page.js",
    "src/app/privacy/page.js",
    "src/app/terms/page.js",
    "src/app/couriers/page.js",
    "src/app/couriers/amazon/page.js",
    "src/app/couriers/[slug]/page.js",
    "src/app/guides/page.js",
    "src/app/guides/[courier]/page.js",
    "src/app/guides/[courier]/[slug]/page.js",
    "src/app/guides/category/[slug]/page.js",
    "src/app/guides/countries/[slug]/page.js",
    "src/app/guides/pillars/[slug]/page.js",
  ];
  for (const file of files) {
    assert.match(read(file), /buildPageMetadata/, file);
    assert.doesNotMatch(read(file), /openGraph:\s*\{/, file);
  }
  assert.doesNotMatch(read("src/app/layout.js"), /width: 1200/);
});

test("sitemap excludes invalid, duplicate, draft, future, incomplete and noindex entries", () => {
  const urls = buildSitemapUrls({
    courierIds: ["dhl", "ups"],
    countrySlugs: ["pakistan", "usa"],
    guideHubCourierIds: ["dhl"], // ups hub is a noindex placeholder
    categories: [
      { slug: "tracking-guides", postCount: 47 },
      { slug: "technical-support", postCount: 2 }, // too thin
      { slug: "unknown-category", postCount: 99 }, // not enriched
    ],
    articles: [
      { _id: "a1", slug: "good-post", courierId: "dhl", publishedAt: PAST, lastModified: PAST },
      { _id: "a1-dupe", slug: "good-post", courierId: "dhl", publishedAt: PAST },
      { _id: "drafts.a2", slug: "draft-post", courierId: "dhl", publishedAt: PAST },
      { _id: "a3", slug: "future-post", courierId: "dhl", publishedAt: FUTURE },
      { _id: "a4", slug: "Bad Slug!", courierId: "dhl", publishedAt: PAST },
      { _id: "a5", slug: "orphan", courierId: "not-a-courier", publishedAt: PAST },
      { _id: "a6", slug: "general-post", courierId: "general", publishedAt: PAST },
      { _id: "a7", slug: "dhl", courierId: "general", publishedAt: PAST }, // shadowed by hub
      { _id: "a8", slug: "category", courierId: "general", publishedAt: PAST }, // shadowed route
      { _id: "a9", slug: "incomplete", courierId: "dhl" }, // no publishedAt
      { _id: "a10", slug: "hidden", courierId: "dhl", publishedAt: PAST, noIndex: true },
    ],
    countryGuides: [
      { _id: "c1", slug: "pakistan", publishedAt: PAST, lastModified: PAST },
      { _id: "c2", slug: "atlantis", publishedAt: PAST }, // not in country data: route 404s
      { _id: "drafts.c3", slug: "usa", publishedAt: PAST },
      { _id: "c4", slug: "usa", publishedAt: FUTURE },
    ],
    pillarGuides: [
      { _id: "p1", slug: "postal-pillar", publishedAt: PAST, noIndex: false },
      { _id: "p2", slug: "hidden-pillar", publishedAt: PAST, noIndex: true },
      { _id: "drafts.p3", slug: "draft-pillar", publishedAt: PAST },
    ],
    now: NOW,
  }).map((entry) => entry.url);

  const has = (path) => urls.includes(`https://www.trackallinone.com${path}`);
  assert.equal(new Set(urls).size, urls.length, "no duplicates");
  assert.ok(has(""));
  assert.ok(has("/couriers/dhl") && has("/couriers/ups") && has("/couriers/amazon"));
  assert.ok(has("/guides/dhl"));
  assert.equal(has("/guides/ups"), false, "unbacked hub excluded");
  assert.ok(has("/guides/category/tracking-guides"));
  assert.equal(has("/guides/category/technical-support"), false);
  assert.equal(has("/guides/category/unknown-category"), false);
  assert.ok(has("/guides/dhl/good-post"));
  assert.ok(has("/guides/general-post"));
  for (const excluded of [
    "/guides/dhl/draft-post",
    "/guides/dhl/future-post",
    "/guides/not-a-courier/orphan",
    "/guides/dhl/incomplete",
    "/guides/dhl/hidden",
    "/guides/countries/atlantis",
    "/guides/countries/usa",
    "/guides/pillars/hidden-pillar",
    "/guides/pillars/draft-pillar",
  ]) {
    assert.equal(has(excluded), false, excluded);
  }
  assert.ok(has("/guides/countries/pakistan"));
  assert.ok(has("/guides/pillars/postal-pillar"));
  assert.equal(isValidSlug("good-slug-1"), true);
  assert.equal(isValidSlug("../etc"), false);
});

test("category indexation requires enriched content and enough posts", () => {
  assert.equal(isCategoryIndexable("tracking-guides", 47), true);
  assert.equal(isCategoryIndexable("tracking-guides", 2), false);
  assert.equal(isCategoryIndexable("anything-else", 100), false);
  const page = read("src/app/guides/category/[slug]/page.js");
  assert.match(page, /isCategoryIndexable\(category\.slug, posts\.length\)/);
  assert.match(page, /How to use these guides/);
  assert.match(page, /Frequently asked questions/);
});

test("body h1 blocks are demoted so pages keep one h1", () => {
  for (const file of [
    "src/app/guides/countries/[slug]/page.js",
    "src/components/ArticleView.js",
    "src/app/guides/[courier]/page.js",
  ]) {
    assert.match(read(file), /h1: \(\{ children/, file);
  }
});

test("branded 404, favicon and utility noindex metadata exist", () => {
  assert.ok(existsSync(join(root, "public/favicon.ico")));
  const notFound = read("src/app/not-found.js");
  assert.match(notFound, /Page Not Found/);
  assert.match(notFound, /index: false/);
  assert.match(notFound, /\/guides/);
  for (const file of ["src/app/admin/layout.js", "src/app/studio/[[...tool]]/page.jsx"]) {
    const source = read(file);
    assert.match(source, /index: false, follow: false/, file);
    assert.match(source, /canonical: null/, file);
  }
  const robots = read("src/app/robots.js");
  assert.match(robots, /"\/api\/"/);
  assert.match(robots, /"\/studio\/"/);
  assert.doesNotMatch(robots, /"\/admin\/"/);
  // Sitemap fails loudly instead of silently shrinking.
  assert.doesNotMatch(read("src/app/sitemap.js"), /catch/);
});
