import Link from "next/link";
import { PortableText } from "next-sanity";
import styles from "@/app/guides/guides.module.css";
import ArticleTableOfContents from "@/app/guides/[courier]/[slug]/ArticleTableOfContents";
import ArticleRating from "@/components/ArticleRating";
import { optimisedImageUrl } from "@/lib/image-url";
import ReadingProgress from "@/components/ReadingProgress";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import {
  article as articleSchema,
  breadcrumbList,
  faqPage,
} from "@/lib/structured-data";

/**
 * Shared article renderer for guide posts, used by both
 * /guides/[courier]/[slug] (courier posts) and /guides/[slug]
 * (general posts with courierId "general", rendered by the
 * [courier] route when the segment is not a courier).
 */

export function formatArticleDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

function getPlainText(children = []) {
  return children
    .map((child) => child.text || "")
    .join("")
    .trim();
}

function getTableOfContents(body = [], hasFaqs = false) {
  const items = body
    .filter(
      (block) =>
        block._type === "block" &&
        ["h2", "h3"].includes(block.style)
    )
    .map((block) => ({
      id: `section-${block._key}`,
      text: getPlainText(block.children),
      level: block.style === "h3" ? 3 : 2,
    }))
    .filter((item) => item.text);

  if (hasFaqs) {
    items.push({
      id: "faqs",
      text: "Frequently asked questions",
      level: 2,
    });
  }

  return items;
}

/* Split a PortableText body into sections on h2 headings so each
   section can render inside its own bordered card. Blocks before
   the first h2 (the intro) stay unboxed. Block objects are passed
   through untouched, so keys, images and the h2 ids the table of
   contents links to are preserved. */
function splitBodyIntoSections(body = []) {
  const intro = [];
  const sections = [];
  let current = null;

  for (const block of body ?? []) {
    if (block?._type === "block" && block.style === "h2") {
      if (current) sections.push(current);
      current = [block];
    } else if (current) {
      current.push(block);
    } else {
      intro.push(block);
    }
  }

  if (current) sections.push(current);

  return { intro, sections };
}

const portableTextComponents = {
  types: {
    image: ({ value }) => {
      const imageUrl = value?.asset?.url;

      if (!imageUrl) return null;

      return (
        <figure className={styles.articleInlineImage}>
          <img
            src={optimisedImageUrl(imageUrl, 1200)}
            alt={value.alt || "Article image"}
            loading="lazy"
            decoding="async"
            width={1200}
            height={800}
          />

          {(value.caption || value.alt) && (
            <figcaption>{value.caption || value.alt}</figcaption>
          )}
        </figure>
      );
    },
  },

  block: {
    // Article header owns the single <h1>; demote body h1 blocks.
    h1: ({ children, value }) => (
      <h2
        id={`section-${value._key}`}
        className={styles.articleH2}
      >
        {children}
      </h2>
    ),
    h2: ({ children, value }) => (
      <h2
        id={`section-${value._key}`}
        className={styles.articleH2}
      >
        {children}
      </h2>
    ),

    h3: ({ children, value }) => (
      <h3
        id={`section-${value._key}`}
        className={styles.articleH3}
      >
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className={styles.articleQuote}>
        {children}
      </blockquote>
    ),
  },

  list: {
    bullet: ({ children }) => (
      <ul className={styles.articleList}>{children}</ul>
    ),
    number: ({ children }) => (
      <ol className={styles.articleList}>{children}</ol>
    ),
  },

  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
    number: ({ children }) => <li>{children}</li>,
  },

  marks: {
    link: ({ children, value }) => {
      const href = value?.href || "#";
      const external = /^https?:\/\//i.test(href);

      return (
        <a
          href={href}
          className={styles.articleLink}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
  },
};

export default function ArticleView({
  article,
  path,
  eyebrow,
  breadcrumbs,
  schemaBreadcrumbs,
  sidebar,
  ratingSlug,
}) {
  const imageUrl = article.mainImage?.asset?.url;
  const faqs = (article.faqs || []).filter(
    (faq) => faq?.question?.trim() && faq?.answer?.trim()
  );
  const tableOfContents = getTableOfContents(article.body, faqs.length > 0);
  const { intro, sections } = splitBodyIntoSections(article.body);

  return (
    <main className={styles.articlePage}>
      <ReadingProgress />
      <JsonLd
        data={[
          breadcrumbList(schemaBreadcrumbs),
          articleSchema({
            headline: article.title,
            description: article.seoDescription || article.excerpt,
            path,
            imageUrl,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt || article.publishedAt,
          }),
          faqPage(faqs),
        ]}
      />

      <Breadcrumbs items={breadcrumbs} />
      <div className={styles.articleContainer}>
        <header className={styles.articleHeader}>
          <span className={styles.articleEyebrow}>{eyebrow}</span>

          <h1 className={styles.articleTitle}>{article.title}</h1>

          {article.excerpt && (
            <p className={styles.articleExcerpt}>{article.excerpt}</p>
          )}

          <div className={styles.articleMeta}>
            <span>By TrackAllInOne Editorial Team</span>
            <span>Reviewed by <Link href="/about#editorial">Rahat Hussain</Link></span>

            {article.publishedAt && (
              <span>Published {formatArticleDate(article.publishedAt)}</span>
            )}

            {article.updatedAt && (
              <span>Updated {formatArticleDate(article.updatedAt)}</span>
            )}
          </div>
        </header>

        {imageUrl && (
          <figure className={styles.articleFeatured}>
            <img
              src={optimisedImageUrl(imageUrl, 1200)}
              alt={article.mainImage?.alt || article.title}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              width={1200}
              height={800}
            />
            {article.mainImage?.caption && (
              <figcaption>{article.mainImage.caption}</figcaption>
            )}
          </figure>
        )}

        <div className={styles.articleLayout}>
          <div className={styles.articleBody}>
            {intro.length > 0 && (
              <div className={styles.articleIntro}>
                <PortableText
                  value={intro}
                  components={portableTextComponents}
                />
              </div>
            )}

            {sections.map((sectionBlocks) => (
              <section
                key={sectionBlocks[0]._key}
                className={styles.articleSection}
              >
                <PortableText
                  value={sectionBlocks}
                  components={portableTextComponents}
                />
              </section>
            ))}

            {faqs.length > 0 && (
              <section className={styles.articleSection}>
                <h2 id="faqs" className={styles.articleH2}>
                  Frequently asked questions
                </h2>
                <div className={styles.guideFaqList}>
                  {faqs.map((faq, index) => (
                    <details
                      key={faq._key || index}
                      className={styles.guideFaq}
                    >
                      <summary>
                        <span>{faq.question}</span>
                        <span className={styles.guideFaqIcon}>+</span>
                      </summary>
                      <div className={styles.guideFaqAnswer}>
                        <p>{faq.answer}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className={styles.articleSidebar}>
            <ArticleTableOfContents items={tableOfContents} />

            <div className={styles.sidebarMore}>
              <span className={styles.sidebarEyebrow}>
                KEEP EXPLORING
              </span>

              <h2>{sidebar.heading}</h2>

              <p>{sidebar.text}</p>

              <Link
                href={sidebar.buttonHref}
                className={styles.sidebarButton}
              >
                {sidebar.buttonLabel}
              </Link>

              <Link
                href="/guides"
                className={styles.sidebarTextLink}
              >
                Browse all tracking guides
              </Link>
            </div>
          </aside>
        </div>
        <ArticleRating articleSlug={ratingSlug} />
        <div className={styles.articleBottomNav}>
          <Link
            href={sidebar.buttonHref}
            className={styles.readLink}
          >
            ← {sidebar.buttonLabel.replace(/ →$/, "")}
          </Link>

          <Link href="/guides" className={styles.readLink}>
            All tracking guides →
          </Link>
        </div>
      </div>
    </main>
  );
}
