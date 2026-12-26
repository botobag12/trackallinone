import Link from "next/link";
import styles from "./guides.module.css";
import { mergePillarCategories, pillarPath } from "@/lib/pillar-categories";
import { articlePath } from "@/lib/article-url";
import { formatArticleDate } from "@/components/ArticleView";
import { optimisedImageUrl } from "@/lib/image-url";

/**
 * Courier Category Pillars + General Courier Guides sections,
 * rendered after the existing Guides content and before the footer.
 *
 * All eight category cards always show. A card links only when its
 * pillar article is published; until then it is an honest
 * "guide in preparation" card with no dead link. General guides
 * are the published posts not tied to one courier.
 */
export default function GuidesPillarSections({ pillars, generalGuides }) {
  const categories = mergePillarCategories(pillars);

  return (
    <div className={styles.pillarSections}>
      <section
        className={styles.pillarSection}
        id="courier-category-pillars"
        aria-labelledby="courier-category-pillars-heading"
      >
        <div className={styles.pillarSectionHeading}>
          <span className={styles.landingEyebrow}>
            COURIER CATEGORY PILLARS
          </span>
          <h2 id="courier-category-pillars-heading">
            Understand how each courier category works
          </h2>
          <p>
            In-depth pillar guides covering the full mechanism of each
            courier category: how shipments move, where tracking scans
            come from, what affects cost and time, and how to solve
            common delivery problems.
          </p>
        </div>

        <div className={styles.pillarGrid}>
          {categories.map((category) => {
            const pillar = category.pillar;
            const imageUrl = pillar?.mainImage?.asset?.url;

            const card = (
              <>
                {imageUrl ? (
                  <span className={styles.pillarCardImageWrap}>
                    <img
                      src={optimisedImageUrl(imageUrl, 640)}
                      alt={pillar.mainImage.alt || category.title}
                      className={styles.pillarCardImage}
                      loading="lazy"
                      decoding="async"
                      width={640}
                      height={400}
                    />
                  </span>
                ) : (
                  <span
                    className={styles.pillarCardPlaceholder}
                    aria-hidden="true"
                  >
                    <span className={styles.pillarCardNumber}>
                      {category.number}
                    </span>
                  </span>
                )}

                <span className={styles.pillarCardBody}>
                  <span className={styles.pillarCardMeta}>
                    <span className={styles.categoryTag}>
                      {category.title}
                    </span>
                    {pillar?.supportingCount > 0 && (
                      <span className={styles.articleDate}>
                        {pillar.supportingCount}{" "}
                        {pillar.supportingCount === 1
                          ? "supporting guide"
                          : "supporting guides"}
                      </span>
                    )}
                  </span>

                  <span className={styles.pillarCardTitle}>
                    {pillar ? pillar.title : category.title}
                  </span>

                  <span className={styles.pillarCardText}>
                    {pillar?.excerpt || category.description}
                  </span>

                  <span className={styles.pillarCardTags}>
                    {category.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </span>

                  <span
                    className={
                      pillar
                        ? styles.pillarCardLink
                        : styles.pillarCardPending
                    }
                  >
                    {pillar
                      ? "Read pillar guide →"
                      : "Pillar guide in preparation"}
                  </span>
                </span>
              </>
            );

            return pillar ? (
              <Link
                key={category.value}
                href={pillarPath(pillar)}
                className={styles.pillarCard}
                aria-label={`Read the ${category.title} pillar guide: ${pillar.title}`}
              >
                {card}
              </Link>
            ) : (
              <article key={category.value} className={styles.pillarCard}>
                {card}
              </article>
            );
          })}
        </div>
      </section>

      <section
        className={styles.pillarSection}
        id="general-courier-guides"
        aria-labelledby="general-courier-guides-heading"
      >
        <div className={styles.pillarSectionHeading}>
          <span className={styles.landingEyebrow}>
            GENERAL COURIER GUIDES
          </span>
          <h2 id="general-courier-guides-heading">
            Guides for every parcel, whichever courier you use
          </h2>
          <p>
            Practical articles that are not tied to one courier:
            tracking statuses, delivery problems, packaging, costs and
            choosing the right service.
          </p>
        </div>

        {generalGuides?.length > 0 ? (
          <div className={styles.pillarGrid}>
            {generalGuides.map((article) => {
              const imageUrl = article.mainImage?.asset?.url;
              return (
                <Link
                  key={article._id}
                  href={articlePath(article)}
                  className={styles.pillarCard}
                  aria-label={`Read ${article.title}`}
                >
                  {imageUrl ? (
                    <span className={styles.pillarCardImageWrap}>
                      <img
                        src={optimisedImageUrl(imageUrl, 640)}
                        alt={article.mainImage.alt || article.title}
                        className={styles.pillarCardImage}
                        loading="lazy"
                      />
                    </span>
                  ) : (
                    <span
                      className={styles.pillarCardPlaceholder}
                      aria-hidden="true"
                    >
                      <span className={styles.pillarCardNumber}>Guide</span>
                    </span>
                  )}

                  <span className={styles.pillarCardBody}>
                    <span className={styles.pillarCardMeta}>
                      <span className={styles.categoryTag}>
                        General guide
                      </span>
                      {article.publishedAt && (
                        <span className={styles.articleDate}>
                          {formatArticleDate(article.publishedAt)}
                        </span>
                      )}
                    </span>

                    <span className={styles.pillarCardTitle}>
                      {article.title}
                    </span>

                    {article.excerpt && (
                      <span className={styles.pillarCardText}>
                        {article.excerpt}
                      </span>
                    )}

                    <span className={styles.pillarCardLink}>
                      Read guide →
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className={styles.pillarEmpty}>
            General courier guides will appear here as they are
            published. In the meantime, browse the courier and country
            guides above.
          </p>
        )}
      </section>
    </div>
  );
}
