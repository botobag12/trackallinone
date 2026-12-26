
import couriers from "@/data/couriers";
import { client } from "@/sanity/lib/client";
import { articlePath } from "@/lib/article-url";
import { isPillarIndexable, pillarPath } from "@/lib/pillar-categories";

// Regenerate on each request: route-level hourly ISR was not firing
// reliably in production (sitemap lagged published guides by hours).
// The Sanity fetches below stay cached for an hour, so this is cheap.
export const revalidate = 86400;

export default async function sitemap() {
  const baseUrl = "https://www.trackallinone.com";

  const staticPages = [
    "",
    "/couriers",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/guides",
    // Dedicated Amazon tracking page (not one of the 22 featured
    // couriers, so it is not in the couriers list above).
    "/couriers/amazon",
  ];

  // Static and code-driven pages have no reliable per-page modified date,
  // so omit lastModified rather than stamping every build/regeneration time.
  const staticUrls = staticPages.map((path) => ({
    url: `${baseUrl}${path}`,
  }));

  const courierUrls = couriers.map((courier) => ({
    url: `${baseUrl}/couriers/${courier.id}`,
  }));

  const guideHubUrls = couriers.map((courier) => ({
    url: `${baseUrl}/guides/${courier.id}`,
  }));

  // Fetch published articles from Sanity.
  let articles = [];

  try {
    articles = await client.fetch(
      `*[
        _type == "post" &&
        !(_id in path("drafts.**")) &&
        defined(slug.current) &&
        defined(courierId) &&
        defined(publishedAt)
      ] {
        "slug": slug.current,
        courierId,
        publishedAt,
        "lastModified": _updatedAt
      }`,
      {},
      // Match the country/category pages: without an explicit fetch
      // revalidation window, the Sanity response can stay cached from
      // build time even though the route itself revalidates daily.
      { next: { revalidate: 86400 } }
    );
  } catch (error) {
    console.error("Could not fetch Sanity articles for sitemap:", error);
  }

  // Category landing pages (the two categories that exist in Sanity).
  const categoryUrls = ["tracking-guides", "technical-support"].map(
    (slug) => ({
      url: `${baseUrl}/guides/category/${slug}`,
    })
  );

  // Fetch published country guides from Sanity. Only guides that are
  // actually published belong in the sitemap — the other ~193 country
  // pages are noindex placeholders and are deliberately excluded.
  let countryGuides = [];

  try {
    countryGuides = await client.fetch(
      `*[
        _type == "countryGuide" &&
        !(_id in path("drafts.**")) &&
        defined(slug.current) &&
        defined(publishedAt)
      ] {
        "slug": slug.current,
        publishedAt,
        "lastModified": _updatedAt
      }`,
      {},
      { next: { revalidate: 86400 } }
    );
  } catch (error) {
    console.error("Could not fetch Sanity country guides for sitemap:", error);
  }

  // Published, indexable pillar guides only. Drafts, future-dated
  // and noindex pillars are deliberately excluded.
  let pillarGuides = [];

  try {
    pillarGuides = await client.fetch(
      `*[
        _type == "pillarGuide" &&
        !(_id in path("drafts.**")) &&
        defined(slug.current) &&
        defined(publishedAt) &&
        noIndex != true
      ] {
        "slug": slug.current,
        publishedAt,
        noIndex,
        "lastModified": _updatedAt
      }`,
      {},
      { next: { revalidate: 86400 } }
    );
  } catch (error) {
    console.error("Could not fetch Sanity pillar guides for sitemap:", error);
  }

  // Only guides/articles whose publish slot has passed belong in the
  // sitemap. Filtered here (not in GROQ) so the cached Sanity fetch
  // is not keyed on a changing $now value.
  const now = Date.now();
  const due = (item) =>
    item.publishedAt && new Date(item.publishedAt).getTime() <= now;
  countryGuides = countryGuides.filter(due);
  articles = articles.filter(due);
  pillarGuides = pillarGuides.filter((pillar) => isPillarIndexable(pillar, now));

  const countryGuideUrls = countryGuides.map((guide) => ({
    url: `${baseUrl}/guides/countries/${guide.slug}`,
    ...(guide.lastModified
      ? { lastModified: new Date(guide.lastModified) }
      : {}),
  }));

  const articleUrls = articles.map((article) => ({
    url: `${baseUrl}${articlePath(article)}`,
    ...(article.lastModified
      ? { lastModified: new Date(article.lastModified) }
      : {}),
  }));

  const pillarGuideUrls = pillarGuides.map((pillar) => ({
    url: `${baseUrl}${pillarPath(pillar)}`,
    ...(pillar.lastModified
      ? { lastModified: new Date(pillar.lastModified) }
      : {}),
  }));

  return [
    ...staticUrls,
    ...courierUrls,
    ...guideHubUrls,
    ...categoryUrls,
    ...countryGuideUrls,
    ...articleUrls,
    ...pillarGuideUrls,
  ];
}
