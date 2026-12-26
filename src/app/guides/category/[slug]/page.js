import Link from "next/link";
import { optimisedImageUrl } from "@/lib/image-url";
import { notFound } from "next/navigation";
import { client } from "@/sanity/lib/client";
import couriers from "@/data/couriers";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageBanner, { bannerSecondaryLinkClassName } from "@/components/PageBanner";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, faqPage } from "@/lib/structured-data";
import styles from "@/app/guides/guides.module.css";
import { buildPageMetadata, stripTitleSuffix } from "@/lib/metadata";
import {
  CATEGORY_CONTENT,
  isCategoryIndexable,
} from "@/lib/category-content";
import { articlePath } from "@/lib/article-url";

export const revalidate = 86400;
export const dynamicParams = true;

/**
 * Category landing pages — /guides/category/[slug].
 *
 * The footer links to the site's categories, so each category needs
 * a real destination. Categories come from Sanity (type `category`);
 * posts carry a categories[] reference to them. Only published posts
 * (publishedAt <= now()) are listed, newest first.
 */

const CATEGORY_QUERY = `*[
  _type == "category" &&
  slug.current == $slug
][0] {
  _id,
  title,
  "slug": slug.current
}`;

const CATEGORY_POSTS_QUERY = `*[
  _type == "post" &&
  defined(slug.current) &&
  defined(courierId) &&
  defined(publishedAt) &&
  publishedAt <= now() &&
  references($categoryId)
] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  courierId,
  excerpt,
  publishedAt,
  mainImage { alt, asset->{url} }
}`;

// Category documents carry no description field in Sanity, so the
// unique editorial content for these pages lives in
// src/lib/category-content.js, keyed by slug.

async function getCategory(slug) {
  return client.fetch(
    CATEGORY_QUERY,
    { slug },
    { next: { revalidate: 86400 } }
  );
}

async function getCategoryPosts(categoryId) {
  return client.fetch(
    CATEGORY_POSTS_QUERY,
    { categoryId },
    { next: { revalidate: 86400 } }
  );
}

export async function generateStaticParams() {
  // The two categories that exist in Sanity today. dynamicParams is
  // true, so a category added later works without a rebuild.
  return [{ slug: "tracking-guides" }, { slug: "technical-support" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  const posts = await getCategoryPosts(category._id);
  const description =
    CATEGORY_CONTENT[category.slug]?.description ||
    `Articles in the ${category.title} category on TrackAllInOne.`;

  return buildPageMetadata({
    title: stripTitleSuffix(category.title),
    description,
    path: `/guides/category/${category.slug}`,
    // Thin listings must not be indexed: enriched unique content
    // plus at least three published articles, or noindex,follow.
    robots: {
      index: isCategoryIndexable(category.slug, posts.length),
      follow: true,
    },
  });
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) notFound();

  const articles = await getCategoryPosts(category._id);
  const content = CATEGORY_CONTENT[category.slug];
  const description =
    content?.description ||
    `Articles in the ${category.title} category.`;

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbList([
            { name: "Guides", path: "/guides" },
            {
              name: category.title,
              path: `/guides/category/${category.slug}`,
            },
          ]),
          // FAQ schema only for the FAQs visibly rendered below.
          ...(content?.faqs?.length ? [faqPage(content.faqs)] : []),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: "Guides", href: "/guides" },
          { label: category.title },
        ]}
      />

      <PageBanner
        eyebrow="Guide category"
        title={category.title}
        description={description}
        image="/images/banners/guides-banner.webp"
        imageAlt="Parcel tracking guides and delivery map"
      >
        <Link href="/guides" className={bannerSecondaryLinkClassName}>All guides</Link>
      </PageBanner>
      <div className={styles.content}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>CATEGORY</span>

            <h2>{category.title}</h2>

            <p>{description}</p>

            <p style={{ marginTop: 10 }}>
              {articles.length === 1
                ? "1 article in this category."
                : `${articles.length} articles in this category.`}
            </p>
          </div>

          <Link href="/guides" className={styles.readLink}>
            View All Guides →
          </Link>
        </div>

        {content && (
          <section aria-label={`About ${category.title}`}>
            {content.intro.map((paragraph) => (
              <p key={paragraph} className={styles.articleExcerpt} style={{ marginTop: 12 }}>
                {paragraph}
              </p>
            ))}

            <h2 style={{ marginTop: 28 }}>How to use these guides</h2>
            <ul className={styles.articleExcerpt} style={{ marginTop: 10, paddingLeft: 20, listStyle: "disc" }}>
              {content.howToUse.map((item) => (
                <li key={item} style={{ marginTop: 6 }}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {articles.length > 0 ? (
          <div className={styles.grid}>
            {articles.map((article) => {
              const courier = couriers.find(
                (item) => item.id === article.courierId
              );
              const courierName = courier?.name || "Tracking Guide";
              const articleUrl = articlePath(article);

              return (
                <article className={styles.articleCard} key={article._id}>
                  <Link
                    href={articleUrl}
                    className={styles.thumbnailWrap}
                    aria-label={`Read ${article.title}`}
                  >
                    {article.mainImage?.asset?.url ? (
                      <img
                        src={optimisedImageUrl(article.mainImage.asset.url, 640)}
                        alt={
                          article.mainImage.alt ||
                          `Featured image for ${article.title}`
                        }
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
                      <span className={styles.categoryTag}>
                        {courierName}
                      </span>

                      <span className={styles.articleDate}>
                        {formatDate(article.publishedAt)}
                      </span>
                    </div>

                    <h3 className={styles.articleTitle}>
                      <Link href={articleUrl}>{article.title}</Link>
                    </h3>

                    {article.excerpt && (
                      <p className={styles.articleExcerpt}>
                        {article.excerpt}
                      </p>
                    )}

                    <div className={styles.articleCardFooter}>
                      <Link href={articleUrl} className={styles.readLink}>
                        Read Guide <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className={styles.articleExcerpt}>
            No articles in this category yet.
          </p>
        )}

        {content?.faqs?.length > 0 && (
          <section aria-label="Frequently asked questions" style={{ marginTop: 36 }}>
            <h2>Frequently asked questions</h2>
            {content.faqs.map((faq) => (
              <details key={faq.question} style={{ marginTop: 14 }}>
                <summary style={{ fontWeight: 700, cursor: "pointer" }}>
                  {faq.question}
                </summary>
                <p className={styles.articleExcerpt} style={{ marginTop: 8 }}>
                  {faq.answer}
                </p>
              </details>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
