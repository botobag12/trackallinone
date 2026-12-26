import Link from "next/link";
import { optimisedImageUrl } from "@/lib/image-url";
import { client } from "@/sanity/lib/client";
import couriers from "@/data/couriers";
import Reveal from "@/components/Reveal";
import { articlePath } from "@/lib/article-url";
import styles from "@/app/guides/guides.module.css";

/**
 * Popular Guides — an editorially selected collection of the
 * most useful evergreen guides. There is no popularity or
 * analytics field on posts, so these slugs are curated by hand
 * from the published posts — no popularity statistics are
 * invented. Cards reuse the LatestGuides card style.
 */

const POPULAR_SLUGS = [
  { courierId: "usps", slug: "how-to-track-a-package-in-the-usa" },
  { courierId: "fedex", slug: "fedex-tracking-problems-solutions" },
  { courierId: "ups", slug: "the-ultimate-ups-tracking-guide-how-to-understand-and-track-your-shipments" },
  { courierId: "dhl", slug: "the-complete-guide-to-dhl-tracking-formats-statuses-issues-and-resolutions" },
  { courierId: "usps", slug: "usps-integration-ecommerce-usa" },
  { courierId: "fedex", slug: "a-complete-guide-to-fedex-tracking-statuses-exceptions-and-solutions" },
];

const POPULAR_ARTICLES_QUERY = `*[
  _type == "post" &&
  defined(slug.current) &&
  defined(courierId) &&
  defined(publishedAt) &&
  publishedAt <= now() &&
  slug.current in $slugs
] {
  _id,
  title,
  "slug": slug.current,
  courierId,
  excerpt,
  publishedAt,
  mainImage { alt, asset->{url} }
}`;

function formatDate(date) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export default async function PopularGuides() {
  let articles = [];

  try {
    articles = await client.fetch(
      POPULAR_ARTICLES_QUERY,
      { slugs: POPULAR_SLUGS.map((item) => item.slug) },
      { next: { revalidate: 86400 } }
    );
  } catch {
    return null;
  }

  if (!articles.length) return null;

  // Keep the curated order, skipping any slug that is not published.
  const bySlug = new Map(articles.map((article) => [article.slug, article]));
  const ordered = POPULAR_SLUGS.map((item) => bySlug.get(item.slug)).filter(Boolean);

  if (!ordered.length) return null;

  return (
    <section className={styles.content}>
      <Reveal>
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.sectionEyebrow}>POPULAR GUIDES</span>

          <h2>Guides readers find most helpful</h2>

          <p>
            The most useful tracking guides and how-to articles, chosen
            by our editors — from fixing delivery problems to setting up
            e-commerce shipping.
          </p>
        </div>

        <Link href="/guides" className={styles.readLink}>
          View All Guides →
        </Link>
      </div>
      </Reveal>

      <div className={styles.grid}>
        {ordered.map((article, index) => {
          const courier = couriers.find((item) => item.id === article.courierId);
          const courierName = courier?.name || "Courier Guide";
          const articleUrl = articlePath(article);

          return (
            <Reveal
              key={article._id}
              delay={Math.min(index * 80, 480)}
              className="h-full min-w-0"
            >
            <article className={`${styles.articleCard} h-full`}>
              <Link
                href={articleUrl}
                className={styles.thumbnailWrap}
                aria-label={`Read ${article.title}`}
              >
                {article.mainImage?.asset?.url ? (
                  <img
                    src={optimisedImageUrl(article.mainImage.asset.url, 640)}
                    alt={article.mainImage.alt || `Featured image for ${article.title}`}
                    className={styles.thumbnail}
                    loading="lazy"
                    decoding="async"
                    width={640}
                    height={400}
                  />
                ) : (
                  <div className={styles.thumbnailPlaceholder}>
                    <span>{courierName}</span>
                    <span>Tracking Guide</span>
                  </div>
                )}
              </Link>

              <div className={styles.articleCardBody}>
                <div className={styles.cardMeta}>
                  <span className={styles.categoryTag}>{courierName}</span>

                  <span className={styles.articleDate}>
                    {formatDate(article.publishedAt)}
                  </span>
                </div>

                <h3 className={styles.articleTitle}>
                  <Link href={articleUrl}>{article.title}</Link>
                </h3>

                {article.excerpt && (
                  <p className={styles.articleExcerpt}>{article.excerpt}</p>
                )}

                <div className={styles.articleCardFooter}>
                  <Link href={articleUrl} className={styles.readLink}>
                    Read Guide <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
