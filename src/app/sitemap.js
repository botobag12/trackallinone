import couriers from "@/data/couriers";
import { countries } from "@/data/countries";
import { client } from "@/sanity/lib/client";
import { buildSitemapUrls } from "@/lib/sitemap-urls";

// Daily ISR, matching the Sanity fetch cache below: the sitemap is
// regenerated at most once a day, so visitors and crawlers never
// trigger a fresh CMS request. New guides can therefore lag the
// sitemap by up to a day (their pages render on demand regardless).
export const revalidate = 86400;

// One combined, daily-cached Sanity query for every dynamic section.
// Drafts are excluded in GROQ and again in buildSitemapUrls, which
// also drops future-dated, incomplete, noindex, duplicate and
// unroutable entries so the sitemap matches the site's robots rules.
const SITEMAP_QUERY = `{
  "articles": *[
    _type == "post" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    defined(courierId) &&
    defined(publishedAt)
  ] {
    _id,
    "slug": slug.current,
    courierId,
    publishedAt,
    "lastModified": _updatedAt
  },
  "countryGuides": *[
    _type == "countryGuide" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    defined(publishedAt)
  ] {
    _id,
    "slug": slug.current,
    publishedAt,
    "lastModified": _updatedAt
  },
  "pillarGuides": *[
    _type == "pillarGuide" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    defined(publishedAt)
  ] {
    _id,
    "slug": slug.current,
    publishedAt,
    noIndex,
    "lastModified": _updatedAt
  },
  "guideHubs": *[
    _type == "courierGuide" &&
    !(_id in path("drafts.**")) &&
    defined(courierId) &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] { courierId },
  "categories": *[
    _type == "category" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current)
  ] {
    "slug": slug.current,
    "postCount": count(*[
      _type == "post" &&
      !(_id in path("drafts.**")) &&
      defined(slug.current) &&
      defined(courierId) &&
      defined(publishedAt) &&
      publishedAt <= now() &&
      references(^._id)
    ])
  }
}`;

export default async function sitemap() {
  // Fail loudly on a Sanity error: returning a partial sitemap with
  // a 200 would tell Google hundreds of URLs were removed. A 500
  // keeps the last good sitemap in the index until the next retry.
  const data = await client.fetch(
    SITEMAP_QUERY,
    {},
    { next: { revalidate: 86400 } }
  );

  return buildSitemapUrls({
    courierIds: couriers.map((courier) => courier.id),
    countrySlugs: countries.map((country) => country.slug),
    articles: data?.articles || [],
    countryGuides: data?.countryGuides || [],
    pillarGuides: data?.pillarGuides || [],
    guideHubCourierIds: (data?.guideHubs || []).map((hub) => hub.courierId),
    categories: data?.categories || [],
  });
}
