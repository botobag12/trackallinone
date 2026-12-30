import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  CONTACT_EMAIL,
  COUNTS_DEFINITION,
  INDEPENDENCE_STATEMENT,
  TRACKING_OUTCOMES_DEFINITION,
} from "../src/lib/site-stats.js";

const root = new URL("..", import.meta.url).pathname;
const read = (file) => readFileSync(join(root, file), "utf8");

function sourceFiles(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(js|jsx)$/.test(entry) ? [path] : [];
  });
}

test("count definitions are consistent and distinct", () => {
  assert.match(COUNTS_DEFINITION, /785 couriers and postal services are searchable and selectable in the tracking catalogue/);
  assert.match(COUNTS_DEFINITION, /22 couriers have detailed profiles and tracking guides/);
  assert.match(COUNTS_DEFINITION, /195 country guides are published/);
  for (const word of ["directly here", "official courier", "general guidance only", "unavailable"]) {
    assert.match(TRACKING_OUTCOMES_DEFINITION, new RegExp(word));
  }
  assert.match(INDEPENDENCE_STATEMENT, /independent/);
  assert.match(INDEPENDENCE_STATEMENT, /trademarks belong to their respective owners/);
});

test("Google CMP tag is env-gated and no ad units exist pre-approval", async () => {
  const source = sourceFiles(join(root, "src"))
    .map((path) => readFileSync(path, "utf8"))
    .join("\n");
  assert.equal(/<ins[^>]*adsbygoogle/.test(source), false);
  assert.doesNotMatch(source, /ca-pub-\d{16}/);
  const layout = read("src/app/layout.js");
  assert.match(layout, /Google Privacy & messaging CMP is env-gated/);
  assert.match(layout, /docs\/google-cmp-setup\.md/);
  const cmp = read("src/components/GoogleCmp.js");
  assert.match(layout, /ad_storage: 'denied'/);
  assert.match(layout, /ad_user_data: 'denied'/);
  assert.match(layout, /ad_personalization: 'denied'/);
  assert.match(cmp, /strategy="afterInteractive"/);
  const { getGoogleCmpConfig, isCmpExcludedPath } = await import(
    "../src/lib/google-cmp.js"
  );
  assert.equal(getGoogleCmpConfig({}).enabled, false);
  assert.equal(
    getGoogleCmpConfig({
      NEXT_PUBLIC_GOOGLE_CMP_ENABLED: "true",
      NEXT_PUBLIC_ADSENSE_PUBLISHER_ID: "pub-123",
    }).enabled,
    false,
  );
  assert.deepEqual(
    getGoogleCmpConfig({
      NEXT_PUBLIC_GOOGLE_CMP_ENABLED: "true",
      NEXT_PUBLIC_ADSENSE_PUBLISHER_ID: "ca-pub-1234567890123456",
    }),
    {
      enabled: true,
      publisherId: "pub-1234567890123456",
      clientId: "ca-pub-1234567890123456",
    },
  );
  assert.equal(isCmpExcludedPath("/admin"), true);
  assert.equal(isCmpExcludedPath("/studio"), true);
  assert.equal(isCmpExcludedPath("/privacy"), false);
});

test("privacy and terms describe current functionality honestly", () => {
  const privacy = read("src/app/privacy/page.js");
  const terms = read("src/app/terms/page.js");
  assert.match(privacy, /December 30, 2026/);
  assert.match(terms, /December 26, 2026/);
  for (const doc of [privacy, terms]) {
    assert.match(doc, /COUNTS_DEFINITION/);
    assert.match(doc, /TRACKING_OUTCOMES_DEFINITION/);
    assert.match(doc, /CONTACT_EMAIL/);
    assert.doesNotMatch(doc, /approximately/);
  }
  assert.equal(CONTACT_EMAIL, "rahathussain.projects@gmail.com");
  // No false CMP claim: CMP is explicitly not in use yet.
  assert.match(privacy, /no consent management platform \(CMP\) is currently in use/);
  assert.match(privacy, /No Google AdSense script, ad units or advertising cookies are loaded/);
  assert.match(privacy, /trackallinone_visitor_id/);
  assert.match(privacy, /Vercel \(hosting\)/);
  assert.match(privacy, /Sanity \(content management\)/);
  assert.match(privacy, /Supabase/);
  assert.match(terms, /does not currently display\s+advertising/);
  assert.match(terms, /clearly labelled\s+as advertising or sponsored/);
  assert.match(terms, /INDEPENDENCE_STATEMENT/);
});

test("contact page routes parcel problems to the courier", () => {
  const contact = read("src/app/contact/page.js");
  assert.match(contact, /we cannot locate\s+parcels, change deliveries or refund orders/);
  assert.match(contact, /CONTACT_EMAIL/);
  assert.doesNotMatch(contact, /support specialist/i);
});
