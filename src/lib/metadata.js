/**
 * Strip a trailing " | TrackAllInOne" from a page title.
 *
 * The root layout applies the title template "%s | TrackAllInOne", so a
 * document title that already ends with the brand name renders twice
 * ("Tracking Guides | TrackAllInOne | TrackAllInOne").
 *
 * Use this for every document title — including titles coming from Sanity,
 * where editors may have saved the suffix in an SEO field (11 courier
 * profiles already have it). Open Graph / Twitter titles are NOT templated
 * by Next.js, so they keep the brand suffix as written.
 */
export function stripTitleSuffix(title) {
  if (typeof title !== "string") return title;

  const stripped = title.replace(/\s*\|\s*TrackAllInOne\s*$/, "").trim();

  return stripped || title;
}
