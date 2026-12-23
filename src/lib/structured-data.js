/**
 * Structured data (JSON-LD) builders.
 *
 * Accuracy rules: only emit what is visibly on the page and backed by
 * real data. No invented ratings, reviews, offers or dates. Canonical
 * host is www, matching metadataBase and every page canonical.
 */

export const SITE_URL = "https://www.trackallinone.com";
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/**
 * BreadcrumbList matching the visible <Breadcrumbs> trail.
 * items: [{ name, path }] excluding Home, which is prepended here
 * exactly as the Breadcrumbs component does. The final item is the
 * current page; its URL is included (Google allows this).
 */
export function breadcrumbList(items) {
  const trail = [{ name: "Home", path: "/" }, ...items];

  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}

/**
 * FAQPage from the exact Q&A pairs rendered on the page.
 * Returns null when there is no usable FAQ content, so callers can
 * filter it out rather than emitting an empty FAQPage.
 */
export function faqPage(faqs) {
  const valid = (faqs || []).filter(
    (faq) =>
      typeof faq?.question === "string" &&
      faq.question.trim() &&
      typeof faq?.answer === "string" &&
      faq.answer.trim()
  );

  if (valid.length === 0) return null;

  return {
    "@type": "FAQPage",
    mainEntity: valid.map((faq) => ({
      "@type": "Question",
      name: faq.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer.trim(),
      },
    })),
  };
}

/**
 * Article for guide posts. Only fields backed by Sanity data are
 * included; author/publisher reference the Organization defined in
 * the root layout (the Sanity author is the brand account).
 */
export function article({
  headline,
  description,
  path,
  imageUrl,
  datePublished,
  dateModified,
}) {
  const data = {
    "@type": "Article",
    headline,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}${path}`,
    },
    author: { "@type": "Organization", name: "TrackAllInOne Editorial Team", "@id": ORGANIZATION_ID },
    reviewedBy: { "@type": "Person", name: "Rahat Hussain", url: `${SITE_URL}/about#editorial` },
    publisher: { "@id": ORGANIZATION_ID },
  };

  if (description) data.description = description;
  if (imageUrl) data.image = [imageUrl];
  if (datePublished) data.datePublished = datePublished;
  if (dateModified) data.dateModified = dateModified;

  return data;
}
