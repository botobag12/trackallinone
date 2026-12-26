import { client } from "@/sanity/lib/client";

/**
 * Server-side data for the Guides page pillar/general sections and
 * the pillar article route.
 *
 * Cost rule: one combined Sanity query per surface, cached for a
 * day through Next ISR fetch caching. Visitors are served the
 * cached page; nobody triggers a fresh Sanity request per view.
 * Any Sanity failure falls back to empty data so /guides still
 * renders its existing content.
 */

const DAILY = { next: { revalidate: 86400 } };

const GUIDES_SECTIONS_QUERY = `{
  "pillars": *[
    _type == "pillarGuide" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    defined(categoryType) &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(displayOrder asc, publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    categoryType,
    excerpt,
    publishedAt,
    displayOrder,
    featuredOnGuides,
    mainImage { alt, caption, asset->{ url } },
    "supportingCount": count(*[
      _type == "post" &&
      !(_id in path("drafts.**")) &&
      defined(publishedAt) &&
      publishedAt <= now() &&
      (pillarGuide._ref == ^._id || pillarCategory == ^.categoryType)
    ])
  },
  "generalGuides": *[
    _type == "post" &&
    courierId == "general" &&
    !(_id in path("drafts.**")) &&
    defined(slug.current) &&
    defined(publishedAt) &&
    publishedAt <= now()
  ] | order(publishedAt desc)[0...6] {
    _id,
    title,
    "slug": slug.current,
    courierId,
    excerpt,
    publishedAt,
    mainImage { alt, caption, asset->{ url } }
  }
}`;

export async function getGuidesSections() {
  try {
    const data = await client.fetch(GUIDES_SECTIONS_QUERY, {}, DAILY);
    return {
      pillars: data?.pillars || [],
      generalGuides: data?.generalGuides || [],
    };
  } catch (error) {
    console.error("Could not fetch pillar/general guides:", error);
    return { pillars: [], generalGuides: [] };
  }
}

const PILLAR_QUERY = `*[
  _type == "pillarGuide" &&
  !(_id in path("drafts.**")) &&
  slug.current == $slug &&
  defined(publishedAt) &&
  publishedAt <= now()
][0] {
  _id,
  title,
  "slug": slug.current,
  categoryType,
  excerpt,
  mainImage { alt, caption, asset->{ url } },
  publishedAt,
  updatedAt,
  seoTitle,
  seoDescription,
  noIndex,
  faqs[] { _key, question, answer },
  body[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{ url }
    }
  },
  author->{ name },
  reviewer->{ name },
  relatedCouriers,
  relatedArticles[]->{
    _id,
    title,
    "slug": slug.current,
    courierId,
    excerpt,
    publishedAt
  },
  relatedCountries[]->{
    _id,
    countryName,
    "slug": slug.current
  },
  officialSources[] { _key, title, url, publisher, accessedAt }
}`;

export async function getPillarGuide(slug) {
  try {
    return await client.fetch(PILLAR_QUERY, { slug }, DAILY);
  } catch (error) {
    console.error("Could not fetch pillar guide:", error);
    return null;
  }
}

const PILLAR_SLUGS_QUERY = `*[
  _type == "pillarGuide" &&
  !(_id in path("drafts.**")) &&
  defined(slug.current) &&
  defined(publishedAt) &&
  publishedAt <= now()
] { "slug": slug.current }`;

export async function getPillarSlugs() {
  try {
    const rows = await client.fetch(PILLAR_SLUGS_QUERY, {}, DAILY);
    return (rows || []).map((row) => ({ slug: row.slug }));
  } catch (error) {
    console.error("Could not fetch pillar slugs:", error);
    return [];
  }
}
