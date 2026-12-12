
import couriers from "@/data/couriers";
import { client } from "@/sanity/lib/client";

// Refresh the sitemap at least once per hour.
export const revalidate = 3600;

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
        defined(publishedAt) &&
        publishedAt <= $now
      ] {
        "slug": slug.current,
        courierId,
        "lastModified": _updatedAt
      }`,
      { now: new Date().toISOString() },
      // Match the country/category pages: without an explicit fetch
      // revalidation window, the Sanity response can stay cached from
      // build time even though the route itself revalidates hourly.
      { next: { revalidate: 3600 } }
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
        defined(publishedAt) &&
        publishedAt <= $now
      ] {
        "slug": slug.current,
        "lastModified": _updatedAt
      }`,
      { now: new Date().toISOString() },
      { next: { revalidate: 3600 } }
    );
  } catch (error) {
    console.error("Could not fetch Sanity country guides for sitemap:", error);
  }

  const countryGuideUrls = countryGuides.map((guide) => ({
    url: `${baseUrl}/guides/countries/${guide.slug}`,
    ...(guide.lastModified
      ? { lastModified: new Date(guide.lastModified) }
      : {}),
  }));

  const articleUrls = articles.map((article) => ({
    // General posts (courierId "general") live at /guides/<slug>.
    url:
      article.courierId === "general"
        ? `${baseUrl}/guides/${article.slug}`
        : `${baseUrl}/guides/${article.courierId}/${article.slug}`,
    ...(article.lastModified
      ? { lastModified: new Date(article.lastModified) }
      : {}),
  }));

  return [
    ...staticUrls,
    ...courierUrls,
    ...guideHubUrls,
    ...categoryUrls,
    ...countryGuideUrls,
    ...articleUrls,
  ];
}
