import { articlePath } from "./article-url.js";
import { isCategoryIndexable } from "./category-content.js";
import { isPillarIndexable, pillarPath } from "./pillar-categories.js";

export const SITEMAP_BASE_URL = "https://www.trackallinone.com";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Slugs that would be shadowed by a real /guides/* route. */
const RESERVED_GENERAL_SLUGS = new Set(["category", "countries", "pillars"]);

export function isValidSlug(slug) {
  return typeof slug === "string" && SLUG_PATTERN.test(slug);
}

function isDraft(item) {
  return typeof item?._id === "string" && item._id.startsWith("drafts.");
}

function isDue(item, now) {
  if (!item?.publishedAt) return false;
  const time = new Date(item.publishedAt).getTime();
  return Number.isFinite(time) && time <= now;
}

function isCompletePublished(item, now) {
  return (
    item &&
    !isDraft(item) &&
    item.noIndex !== true &&
    isValidSlug(item.slug) &&
    isDue(item, now)
  );
}

function withLastModified(entry, item, now) {
  if (!item?.lastModified) return entry;
  const time = new Date(item.lastModified).getTime();
  // Never emit an invalid or future lastmod.
  if (!Number.isFinite(time) || time > now) return entry;
  return { ...entry, lastModified: new Date(time) };
}

/**
 * Build the sitemap URL list with validation, so the sitemap can
 * never contradict the site's own indexation rules:
 * - drafts, future-dated, incomplete and noindex documents excluded
 * - article courierIds must be "general" or a known courier, and a
 *   general slug must not collide with a courier/route segment
 * - country guides must exist in the country data (route 404s else)
 * - guide hubs only when a published courier guide backs them
 *   (otherwise the hub is a noindex placeholder)
 * - categories only when enriched and substantive (see
 *   category-content.js), matching their robots metadata
 * - duplicate URLs de-duplicated
 */
export function buildSitemapUrls({
  courierIds = [],
  countrySlugs = [],
  articles = [],
  countryGuides = [],
  pillarGuides = [],
  guideHubCourierIds = [],
  categories = [],
  now = Date.now(),
} = {}) {
  const knownCouriers = new Set(courierIds.filter(isValidSlug));
  const knownCountries = new Set(countrySlugs.filter(isValidSlug));
  const backedHubs = new Set(guideHubCourierIds);

  const entries = [];
  const push = (path, item) =>
    entries.push(
      withLastModified({ url: `${SITEMAP_BASE_URL}${path}` }, item, now)
    );

  for (const path of [
    "",
    "/couriers",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/guides",
    "/couriers/amazon",
  ]) {
    push(path);
  }

  for (const id of knownCouriers) push(`/couriers/${id}`);
  for (const id of knownCouriers) {
    if (backedHubs.has(id)) push(`/guides/${id}`);
  }

  for (const category of categories || []) {
    if (isValidSlug(category?.slug) && isCategoryIndexable(category.slug, category.postCount)) {
      push(`/guides/category/${category.slug}`);
    }
  }

  for (const guide of countryGuides || []) {
    if (isCompletePublished(guide, now) && knownCountries.has(guide.slug)) {
      push(`/guides/countries/${guide.slug}`, guide);
    }
  }

  for (const article of articles || []) {
    if (!isCompletePublished(article, now)) continue;
    if (article.courierId === "general") {
      if (RESERVED_GENERAL_SLUGS.has(article.slug) || knownCouriers.has(article.slug)) {
        continue;
      }
    } else if (!knownCouriers.has(article.courierId)) {
      continue;
    }
    push(articlePath(article), article);
  }

  for (const pillar of pillarGuides || []) {
    if (isValidSlug(pillar?.slug) && !isDraft(pillar) && isPillarIndexable(pillar, now)) {
      push(pillarPath(pillar), pillar);
    }
  }

  const seen = new Set();
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
