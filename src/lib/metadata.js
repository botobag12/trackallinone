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

export const SITE_URL = "https://www.trackallinone.com";

/** Default social image. public/TRACK.png is really 900x600. */
export const DEFAULT_OG_IMAGE = {
  url: "/TRACK.png",
  width: 900,
  height: 600,
  alt: "TrackAllInOne - Universal Shipment Tracking",
};

/**
 * Page-specific metadata with matching Open Graph and Twitter cards.
 *
 * Next.js page-level `openGraph` replaces (does not merge with) the
 * root layout's, and a page without `twitter` inherits the layout's
 * generic card — so every public page must build its metadata here
 * to guarantee its own title/description/url and an og:image.
 * `path` is the canonical path ("/guides/dhl"); `image` may be a
 * Sanity image URL string for article-like pages.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  image,
  imageAlt,
  publishedTime,
  modifiedTime,
  robots,
}) {
  const canonical = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const socialTitle = /\|\s*TrackAllInOne\s*$/.test(title)
    ? title
    : `${title} | TrackAllInOne`;
  const images = image
    ? [{ url: image, alt: imageAlt || socialTitle }]
    : [{ ...DEFAULT_OG_IMAGE, alt: imageAlt || DEFAULT_OG_IMAGE.alt }];

  return {
    title,
    description,
    alternates: { canonical },
    ...(robots ? { robots } : {}),
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: "TrackAllInOne",
      type,
      images,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: images.map((item) => item.url),
    },
  };
}
