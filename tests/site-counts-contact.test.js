import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import couriers from "../src/data/couriers.js";
import { countries } from "../src/data/countries.js";
import { PILLAR_CATEGORIES } from "../src/lib/pillar-categories.js";
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO,
  COUNTRY_GUIDE_COUNT,
  DETAILED_COURIER_PROFILE_COUNT,
  PILLAR_CATEGORY_COUNT,
  TRACKING_COURIER_COUNT,
} from "../src/lib/site-stats.js";

const root = new URL("..", import.meta.url).pathname;

function sourceFiles(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(js|jsx)$/.test(entry) ? [path] : [];
  });
}

test("public count constants match their source collections", () => {
  assert.equal(TRACKING_COURIER_COUNT, 785);
  assert.equal(DETAILED_COURIER_PROFILE_COUNT, couriers.length);
  assert.equal(COUNTRY_GUIDE_COUNT, countries.length);
  assert.equal(PILLAR_CATEGORY_COUNT, PILLAR_CATEGORIES.length);
});

test("public contact email is centralised and personal email is absent", () => {
  assert.equal(CONTACT_EMAIL, "rahathussain.projects@gmail.com");

  const publicSource = sourceFiles(join(root, "src"))
    .filter((path) => !path.includes("/src/app/api/"))
    .filter((path) => !path.includes("/src/components/admin/"))
    .map((path) => readFileSync(path, "utf8"))
    .join("\n");

  assert.equal(publicSource.includes(["botobag47", "gmail.com"].join("@")), false);
  assert.match(publicSource, /CONTACT_EMAIL/);
});

test("key public count wording uses shared constants", () => {
  const files = [
    "src/app/HomeClient.js",
    "src/app/about/page.js",
    "src/app/guides/GuidesExplorer.js",
    "src/app/couriers/amazon/page.js",
    "src/app/guides/[courier]/page.js",
    "src/components/Footer.js",
  ];

  for (const file of files) {
    const source = readFileSync(join(root, file), "utf8");
    assert.doesNotMatch(
      source,
      /\b785 couriers\b|\b195 published country guides\b|\b22 detailed courier\b|\b22 couriers\b/,
      file
    );
    assert.match(source, /site-stats/, file);
  }
});

test("every mailto link carries the [TrackAllInOne] subject tag", () => {
  assert.equal(
    CONTACT_MAILTO,
    "mailto:rahathussain.projects@gmail.com?subject=%5BTrackAllInOne%5D%20Website%20enquiry"
  );

  // The only mailto: literal in src is the central CONTACT_MAILTO
  // definition; every page/component links via that constant, so no
  // bare (untagged) mailto can slip in.
  const files = sourceFiles(join(root, "src"));
  for (const path of files) {
    const source = readFileSync(path, "utf8");
    if (path.endsWith("src/lib/site-stats.js")) continue;
    assert.equal(source.includes("mailto:"), false, path);
  }
  for (const file of [
    "src/app/about/page.js",
    "src/app/contact/page.js",
    "src/app/privacy/page.js",
    "src/app/terms/page.js",
    "src/components/Footer.js",
  ]) {
    assert.match(readFileSync(join(root, file), "utf8"), /CONTACT_MAILTO/, file);
  }

  // Visible address text stays the plain email, and JSON-LD schema
  // email fields stay plain (no subject) in layout.
  const layout = readFileSync(join(root, "src/app/layout.js"), "utf8");
  assert.match(layout, /email: CONTACT_EMAIL,/);
  assert.equal(layout.includes("CONTACT_MAILTO"), false);
});
