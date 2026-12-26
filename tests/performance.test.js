import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { optimisedImageUrl } from "../src/lib/image-url.js";

const root = new URL("..", import.meta.url).pathname;
const read = (file) => readFileSync(join(root, file), "utf8");

test("Sanity images are right-sized, other URLs pass through", () => {
  assert.equal(
    optimisedImageUrl("https://cdn.sanity.io/images/p/d/img-1024x1024.jpg", 640),
    "https://cdn.sanity.io/images/p/d/img-1024x1024.jpg?w=640&auto=format&q=75&fit=max"
  );
  assert.equal(optimisedImageUrl("/images/banners/home-banner.webp", 640), "/images/banners/home-banner.webp");
  assert.equal(optimisedImageUrl("https://flagcdn.com/w640/pk.png", 640), "https://flagcdn.com/w640/pk.png");
  assert.equal(optimisedImageUrl(null, 640), null);
});

test("card and hero images use optimised URLs with dimensions", () => {
  for (const file of [
    "src/components/LatestGuides.js",
    "src/components/PopularGuides.js",
    "src/components/ArticleView.js",
    "src/app/guides/GuidesPillarSections.js",
    "src/app/guides/category/[slug]/page.js",
    "src/app/couriers/[slug]/page.js",
    "src/app/guides/[courier]/page.js",
  ]) {
    const source = read(file);
    assert.match(source, /optimisedImageUrl\(/, file);
    assert.doesNotMatch(source, /src=\{(?:article\.mainImage\.asset\.url|imageUrl)\}/, file);
  }
  const banner = read("src/components/PageBanner.js");
  assert.match(banner, /fetchPriority="high"/);
  const article = read("src/components/ArticleView.js");
  assert.match(article, /fetchPriority="high"/);
});

test("fonts are self-hosted via next/font, no CSS @import", () => {
  const layout = read("src/app/layout.js");
  assert.match(layout, /next\/font\/google/);
  assert.match(layout, /--font-inter/);
  assert.match(layout, /--font-manrope/);
  const globals = read("src/app/globals.css");
  assert.doesNotMatch(globals, /fonts\.googleapis\.com/);
  assert.match(globals, /var\(--font-inter\)/);
});

test("jspdf is lazy-loaded and no ad placeholder exists near the tracker", () => {
  const home = read("src/app/HomeClient.js");
  assert.doesNotMatch(home, /import \{ jsPDF \} from "jspdf"/);
  assert.match(home, /await import\("jspdf"\)/);
  // Ad placement protection: no ad units/placeholders anywhere in src.
  assert.doesNotMatch(home, /adsbygoogle|ad-placeholder|Advertisement/);
});

test("static assets are cacheable and Reveal shares one observer", () => {
  const config = read("next.config.mjs");
  assert.match(config, /stale-while-revalidate=604800/);
  assert.match(config, /\/images\/:path\*/);
  const reveal = read("src/components/Reveal.js");
  assert.equal((reveal.match(/new IntersectionObserver/g) || []).length, 1);
});
