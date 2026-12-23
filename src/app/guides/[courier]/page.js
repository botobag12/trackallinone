import { notFound } from "next/navigation";
import Link from "next/link";
import { PortableText } from "next-sanity";

import { client } from "@/sanity/lib/client";
import couriers from "@/data/couriers";
import styles from "../guides.module.css";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { breadcrumbList, faqPage } from "@/lib/structured-data";
import ArticleTableOfContents from "./[slug]/ArticleTableOfContents";
import ArticleView from "@/components/ArticleView";
import ReadingProgress from "@/components/ReadingProgress";
import { stripTitleSuffix } from "@/lib/metadata";

export const revalidate = 86400;

const COURIER_GUIDE_QUERY = `*[
  _type == "courierGuide" &&
  courierId == $courierId &&
  defined(publishedAt) &&
  publishedAt <= now()
][0] {
  _id,
  courierId,
  pageTitle,
  introduction,
  heroDescription,

  "trackingNumberInfo": trackingNumberInfo[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{ url }
    }
  },

  trackingNumberExamples,

  "howToTrack": howToTrack[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{ url }
    }
  },

  "whenToTrack": whenToTrack[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{ url }
    }
  },

  trackingStatuses,
  deliveryStages,

  "integrationOverview": integrationOverview[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{ url }
    }
  },

  integrationMethods,

  "chargesOverview": chargesOverview[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{ url }
    }
  },

  chargeFactors,
  commonIssues,
  faqs,
  seoTitle,
  seoDescription,
  lastVerifiedAt,
  publishedAt
}`;

const ARTICLES_QUERY = `*[
  _type == "post" &&
  courierId == $courierId &&
  defined(slug.current) &&
  defined(publishedAt) &&
  publishedAt <= now()
] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  mainImage {
    alt,
    asset->{
      url
    }
  }
}`;

async function getCourierGuide(courierId) {
  return client.fetch(COURIER_GUIDE_QUERY, { courierId }, { next: { revalidate: 86400 } });
}

async function getCourierArticles(courierId) {
  return client.fetch(ARTICLES_QUERY, { courierId }, { next: { revalidate: 86400 } });
}

function formatDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

const richTextComponents = {
  types: {
    image: ({ value }) => {
      const imageUrl = value?.asset?.url;

      if (!imageUrl) return null;

      return (
        <figure className={styles.guideRichImage}>
          <img
            src={imageUrl}
            alt={value.alt || "Guide illustration"}
            loading="lazy"
          />
          {value.alt && <figcaption>{value.alt}</figcaption>}
        </figure>
      );
    },
  },

  block: {
    h2: ({ children }) => (
      <h3 className={styles.guideRichHeading}>{children}</h3>
    ),
    h3: ({ children }) => (
      <h4 className={styles.guideRichSubheading}>{children}</h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className={styles.guideRichQuote}>
        {children}
      </blockquote>
    ),
  },

  list: {
    bullet: ({ children }) => (
      <ul className={styles.guideRichList}>{children}</ul>
    ),
    number: ({ children }) => (
      <ol className={styles.guideRichList}>{children}</ol>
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
          className={styles.guideRichLink}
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

function RichContent({ value }) {
  if (!value?.length) return null;

  return (
    <div className={styles.guideRichContent}>
      <PortableText value={value} components={richTextComponents} />
    </div>
  );
}

function GuideIcon({ children }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function PackageIcon() {
  return (
    <GuideIcon>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </GuideIcon>
  );
}

function SearchIcon() {
  return (
    <GuideIcon>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.5-4.5" />
    </GuideIcon>
  );
}

function PinIcon() {
  return (
    <GuideIcon>
      <path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </GuideIcon>
  );
}

function ClockIcon() {
  return (
    <GuideIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </GuideIcon>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className={styles.guideSectionHeading}>
      {eyebrow && (
        <span className={styles.guideEyebrow}>{eyebrow}</span>
      )}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

/* General guide posts (courierId "general") live directly under
   /guides/<slug> — e.g. /guides/how-to-track-a-package and the
   status-meaning guides. This route's segment is a courier ID for
   courier hubs; when it is not a courier, fall through to a
   general post with that slug. */
const GENERAL_POST_QUERY = `*[
  _type == "post" &&
  courierId == "general" &&
  slug.current == $slug &&
  defined(publishedAt) &&
  publishedAt <= now()
][0] {
  _id,
  title,
  "slug": slug.current,
  courierId,
  excerpt,
  mainImage {
    asset->{ url },
    alt
  },
  publishedAt,
  updatedAt,
  seoTitle,
  seoDescription,
  faqs[] { _key, question, answer },
  body[]{
    ...,
    _type == "image" => {
      ...,
      "asset": asset->{
        url
      }
    }
  },
  author->{ name },
  categories[]->{ title, "slug": slug.current }
}`;

async function getGeneralPost(slug) {
  return client.fetch(GENERAL_POST_QUERY, { slug }, { next: { revalidate: 86400 } });
}

export async function generateMetadata({ params }) {
  const { courier: courierId } = await params;
  const courier = couriers.find((item) => item.id === courierId);

  if (!courier) {
    const article = await getGeneralPost(courierId);

    if (!article) {
      return {
        title: "Guide Not Found",
        robots: { index: false, follow: true },
      };
    }

    const canonical =
      `https://www.trackallinone.com/guides/${article.slug}`;
    const title = stripTitleSuffix(
      article.seoTitle || `${article.title} | TrackAllInOne`
    );
    const description =
      article.seoDescription ||
      article.excerpt ||
      "Read this tracking guide on TrackAllInOne.";

    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        type: "article",
        publishedTime: article.publishedAt,
        modifiedTime: article.updatedAt || article.publishedAt,
        ...(article.mainImage?.asset?.url && {
          images: [
            {
              url: article.mainImage.asset.url,
              alt: article.mainImage.alt || article.title,
            },
          ],
        }),
      },
    };
  }

  const guide = await getCourierGuide(courierId);
  const canonical =
    `https://www.trackallinone.com/guides/${courierId}`;

  const title = stripTitleSuffix(
    guide?.seoTitle ||
      `${courier.name} Tracking Guide | TrackAllInOne`
  );

  const description =
    guide?.seoDescription ||
    `Learn how to track ${courier.name} shipments, understand delivery statuses, and resolve common tracking problems.`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: Boolean(guide),
      follow: true,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

export default async function CourierGuidePage({ params }) {
  const { courier: courierId } = await params;
  const courier = couriers.find((item) => item.id === courierId);

  if (!courier) {
    const article = await getGeneralPost(courierId);

    if (!article) notFound();

    return (
      <ArticleView
        article={article}
        path={`/guides/${article.slug}`}
        eyebrow="TRACKING GUIDE"
        breadcrumbs={[
          { label: "Guides", href: "/guides" },
          { label: article.title },
        ]}
        schemaBreadcrumbs={[
          { name: "Guides", path: "/guides" },
          { name: article.title, path: `/guides/${article.slug}` },
        ]}
        sidebar={{
          heading: "More tracking help",
          text: "Explore courier tracking guides, status meanings and delivery help for 785 supported couriers.",
          buttonHref: "/guides",
          buttonLabel: "Browse tracking guides →",
        }}
        ratingSlug={`general/${article.slug}`}
      />
    );
  }

  const [guide, articles] = await Promise.all([
    getCourierGuide(courierId),
    getCourierArticles(courierId),
  ]);

  const hasContent = Boolean(guide);

  const tocItems = guide
    ? [
        ...(guide.trackingNumberInfo?.length ||
        guide.trackingNumberExamples?.length
          ? [
              {
                id: "tracking-number",
                text: "Your tracking number",
                level: 2,
              },
            ]
          : []),
        ...(guide.howToTrack?.length || guide.whenToTrack?.length
          ? [
              {
                id: "how-to-track",
                text: `How to track ${courier.name} shipments`,
                level: 2,
              },
            ]
          : []),
        ...(guide.trackingStatuses?.length > 0
          ? [
              {
                id: "tracking-statuses",
                text: "Shipment statuses explained",
                level: 2,
              },
            ]
          : []),
        ...(guide.deliveryStages?.length > 0
          ? [
              {
                id: "delivery-lifecycle",
                text: "The shipment delivery lifecycle",
                level: 2,
              },
            ]
          : []),
        ...(guide.integrationOverview?.length ||
        guide.integrationMethods?.length
          ? [
              {
                id: "business-integration",
                text: `${courier.name} business integration`,
                level: 2,
              },
            ]
          : []),
        ...(guide.chargesOverview?.length || guide.chargeFactors?.length
          ? [
              {
                id: "shipping-charges",
                text: `${courier.name} shipping charges`,
                level: 2,
              },
            ]
          : []),
        ...(guide.commonIssues?.length > 0
          ? [
              {
                id: "tracking-problems",
                text: "Common tracking problems",
                level: 2,
              },
            ]
          : []),
        ...(guide.faqs?.length > 0
          ? [
              {
                id: "faqs",
                text: `${courier.name} tracking FAQs`,
                level: 2,
              },
            ]
          : []),
      ]
    : [];

  return (
    <main className={styles.page}>
      <ReadingProgress />
      <JsonLd
        data={[
          breadcrumbList([
            { name: "Guides", path: "/guides" },
            { name: courier.name, path: `/guides/${courier.id}` },
          ]),
          faqPage(guide?.faqs),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: "Guides", href: "/guides" },
          { label: courier.name },
        ]}
      />

      {/* HERO */}
      <section className={styles.guideHero}>
        <div className={styles.guideHeroContent}>
          <span className={styles.guideEyebrow}>
            COURIER TRACKING GUIDE
          </span>

          <h1>
            {guide?.pageTitle ||
              `${courier.name} Tracking Guide`}
          </h1>

          <p>
            {guide?.heroDescription ||
              `Find helpful information about ${courier.name} shipment tracking, delivery updates, and common tracking questions.`}
          </p>

          <div className={styles.guideHeroActions}>
            <Link href="/" className={styles.guidePrimaryButton}>
              Track a Shipment <span aria-hidden="true">→</span>
            </Link>

            <a
              href="#how-to-track"
              className={styles.guideSecondaryButton}
            >
              How tracking works
            </a>
          </div>
        </div>

        <div className={styles.guideHeroVisual} aria-hidden="true">
          <div className={styles.guideHeroIcon}><PackageIcon /></div>
          <div className={styles.guideHeroVisualLabel}>
            <span className={styles.guideLiveDot} />
            Shipment tracking guide
          </div>
          <div className={styles.guideHeroVisualLine} />
          <div className={styles.guideHeroVisualSteps}>
            <span>Booked</span>
            <span>In transit</span>
            <span>Delivered</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      {guide?.introduction && (
        <section className={styles.guideIntro}>
          <div className={styles.guideIntroIcon}>ⓘ</div>
          <div>
            <span className={styles.guideEyebrow}>OVERVIEW</span>
            <p>{guide.introduction}</p>
          </div>
        </section>
      )}

      {!hasContent && (
        <section className={styles.guideNotice}>
          <h2>Detailed tracking guide coming soon</h2>
          <p>
            We're preparing detailed {courier.name} tracking
            information. You can still explore the published
            articles below.
          </p>
        </section>
      )}

      {hasContent && (
        <>
          {/* QUICK NAVIGATION */}
          <nav
            className={styles.guideQuickNav}
            aria-label="On this page"
          >
            <span>Explore this guide</span>
            <a href="#tracking-number">Tracking number</a>
            <a href="#how-to-track">How to track</a>
            <a href="#tracking-statuses">Statuses</a>
            <a href="#delivery-lifecycle">Delivery stages</a>
            <a href="#tracking-problems">Problems</a>
            <a href="#faqs">FAQs</a>
          </nav>

          <div className={styles.guideLayout}>
            <div className={styles.guideMain}>

          {/* TRACKING NUMBER */}
          {(guide.trackingNumberInfo?.length ||
            guide.trackingNumberExamples?.length) && (
            <section
              id="tracking-number"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="START HERE"
                title="Your tracking number"
                description={`Understand the shipment reference used to follow your ${courier.name} delivery.`}
              />

              <div className={styles.guideInfoGrid}>
                {guide.trackingNumberInfo?.length > 0 && (
                  <div className={styles.guideCard}>
                    <div className={styles.guideCardIcon}><SearchIcon /></div>
                    <h3>Where to find it</h3>
                    <RichContent value={guide.trackingNumberInfo} />
                  </div>
                )}

                {guide.trackingNumberExamples?.length > 0 && (
                  <div className={styles.guideCard}>
                    <div className={styles.guideCardIcon}>#</div>
                    <h3>Tracking number formats</h3>
                    <div className={styles.guideExamples}>
                      {guide.trackingNumberExamples.map((item, index) => (
                        <div
                          className={styles.guideExample}
                          key={`${item.label}-${index}`}
                        >
                          <div>
                            <strong>{item.label}</strong>
                            {item.description && (
                              <p>{item.description}</p>
                            )}
                          </div>
                          <code>{item.example}</code>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* HOW TO TRACK */}
          {(guide.howToTrack?.length ||
            guide.whenToTrack?.length) && (
            <section
              id="how-to-track"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="SHIPMENT TRACKING"
                title={`How to track ${courier.name} shipments`}
                description="Follow the tracking instructions and understand when shipment updates are usually available."
              />

              <div className={styles.guideInfoGrid}>
                {guide.howToTrack?.length > 0 && (
                  <div className={styles.guideCard}>
                    <div className={styles.guideCardIcon}><PinIcon /></div>
                    <h3>How to track</h3>
                    <RichContent value={guide.howToTrack} />
                  </div>
                )}

                {guide.whenToTrack?.length > 0 && (
                  <div className={styles.guideCard}>
                    <div className={styles.guideCardIcon}><ClockIcon /></div>
                    <h3>When should you track?</h3>
                    <RichContent value={guide.whenToTrack} />
                  </div>
                )}
              </div>

              <Link href="/" className={styles.guideInlineCta}>
                Open TrackAllInOne tracking <span>→</span>
              </Link>
            </section>
          )}

          {/* TRACKING STATUSES */}
          {guide.trackingStatuses?.length > 0 && (
            <section
              id="tracking-statuses"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="TRACKING UPDATES"
                title="Shipment statuses explained"
                description={`Learn what common ${courier.name} tracking updates mean and what you can do next.`}
              />

              <div className={styles.guideStatusGrid}>
                {guide.trackingStatuses.map((item, index) => (
                  <article
                    className={styles.guideStatusCard}
                    key={`${item.status}-${index}`}
                  >
                    <div className={styles.guideStatusTop}>
                      <span className={styles.guideStatusNumber}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{item.status}</h3>
                    </div>
                    <p>{item.meaning}</p>
                    {item.nextStep && (
                      <div className={styles.guideNextStep}>
                        <strong>What to do next</strong>
                        <p>{item.nextStep}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* DELIVERY LIFECYCLE */}
          {guide.deliveryStages?.length > 0 && (
            <section
              id="delivery-lifecycle"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="DELIVERY JOURNEY"
                title="The shipment delivery lifecycle"
                description="A typical sequence of events from booking to final delivery. Actual stages can vary by service."
              />

              <div className={styles.guideTimeline}>
                {guide.deliveryStages.map((item, index) => (
                  <article
                    className={styles.guideTimelineItem}
                    key={`${item.stage}-${index}`}
                  >
                    <div className={styles.guideTimelineMarker}>
                      {index + 1}
                    </div>
                    <div className={styles.guideTimelineContent}>
                      <span>STAGE {String(index + 1).padStart(2, "0")}</span>
                      <h3>{item.stage}</h3>
                      <p>{item.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* BUSINESS INTEGRATION */}
          {(guide.integrationOverview?.length ||
            guide.integrationMethods?.length) && (
            <section
              id="business-integration"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="FOR BUSINESSES"
                title={`${courier.name} business integration`}
                description="Explore the integration options available to businesses that send shipments."
              />

              {guide.integrationOverview?.length > 0 && (
                <div className={styles.guideWideCard}>
                  <RichContent value={guide.integrationOverview} />
                </div>
              )}

              {guide.integrationMethods?.length > 0 && (
                <div className={styles.guideInfoGrid}>
                  {guide.integrationMethods.map((item, index) => (
                    <article
                      className={styles.guideCard}
                      key={`${item.method}-${index}`}
                    >
                      <div className={styles.guideCardIcon}>↗</div>
                      <h3>{item.method}</h3>
                      {item.description && <p>{item.description}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SHIPPING CHARGES */}
          {(guide.chargesOverview?.length ||
            guide.chargeFactors?.length) && (
            <section
              id="shipping-charges"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="SHIPPING COSTS"
                title={`${courier.name} shipping charges`}
                description="Understand the factors that can influence the cost of sending a shipment."
              />

              {guide.chargesOverview?.length > 0 && (
                <div className={styles.guideWideCard}>
                  <RichContent value={guide.chargesOverview} />
                </div>
              )}

              {guide.chargeFactors?.length > 0 && (
                <div className={styles.guideInfoGrid}>
                  {guide.chargeFactors.map((item, index) => (
                    <article
                      className={styles.guideCard}
                      key={`${item.factor}-${index}`}
                    >
                      <div className={styles.guideCardIcon}>₹</div>
                      <h3>{item.factor}</h3>
                      {item.description && <p>{item.description}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* COMMON TRACKING PROBLEMS */}
          {guide.commonIssues?.length > 0 && (
            <section
              id="tracking-problems"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="TROUBLESHOOTING"
                title="Common tracking problems"
                description="Here are common reasons tracking information may be missing, delayed, or unclear."
              />

              <div className={styles.guideIssueGrid}>
                {guide.commonIssues.map((item, index) => (
                  <article
                    className={styles.guideIssueCard}
                    key={`${item.issue}-${index}`}
                  >
                    <div className={styles.guideIssueIcon}>?</div>
                    <h3>{item.issue}</h3>

                    {item.reason && (
                      <div>
                        <strong>Possible reason</strong>
                        <p>{item.reason}</p>
                      </div>
                    )}

                    {item.solution && (
                      <div className={styles.guideIssueSolution}>
                        <strong>What you can do</strong>
                        <p>{item.solution}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* FAQS */}
          {guide.faqs?.length > 0 && (
            <section
              id="faqs"
              className={styles.guideSection}
            >
              <SectionHeading
                eyebrow="NEED TO KNOW"
                title={`${courier.name} tracking FAQs`}
                description="Answers to frequently asked questions about tracking and delivery."
              />

              <div className={styles.guideFaqList}>
                {guide.faqs.map((item, index) => (
                  <details
                    className={styles.guideFaq}
                    key={`${item.question}-${index}`}
                  >
                    <summary>
                      <span>{item.question}</span>
                      <span className={styles.guideFaqIcon}>+</span>
                    </summary>
                    <div className={styles.guideFaqAnswer}>
                      <p>{item.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {guide.lastVerifiedAt && (
            <p className={styles.guideVerified}>
              Information last reviewed: {formatDate(guide.lastVerifiedAt)}
            </p>
          )}
            </div>

            <aside className={styles.guideTocSidebar}>
              <ArticleTableOfContents items={tocItems} />
            </aside>
          </div>
        </>
      )}

      {/* PUBLISHED ARTICLES */}
      <section className={styles.content}>
        <div className={styles.sectionHeading}>
          <span className={styles.sectionEyebrow}>
            MORE RESOURCES
          </span>
          <h2>{courier.name} tracking articles</h2>
          <p>
            Read more detailed articles and helpful information
            about {courier.name}.
          </p>
        </div>

        {articles.length > 0 ? (
          <div className={styles.grid}>
            {articles.map((article) => {
              const imageUrl = article.mainImage?.asset?.url;

              return (
                <article
                  className={styles.articleCard}
                  key={article._id}
                >
                  <Link
                    href={`/guides/${courier.id}/${article.slug}`}
                    className={styles.thumbnailWrap}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={article.mainImage?.alt || article.title}
                        className={styles.thumbnail}
                        loading="lazy"
                      />
                    ) : (
                      <div className={styles.thumbnailPlaceholder}>
                        {courier.name}
                      </div>
                    )}
                  </Link>

                  <div className={styles.articleCardBody}>
                    <div className={styles.cardMeta}>
                      <span className={styles.categoryTag}>
                        Tracking Guide
                      </span>
                      <span className={styles.articleDate}>
                        {formatDate(article.publishedAt)}
                      </span>
                    </div>

                    <h3 className={styles.articleTitle}>
                      <Link
                        href={`/guides/${courier.id}/${article.slug}`}
                      >
                        {article.title}
                      </Link>
                    </h3>

                    {article.excerpt && (
                      <p className={styles.articleExcerpt}>
                        {article.excerpt}
                      </p>
                    )}

                    <div className={styles.articleCardFooter}>
                      <Link
                        href={`/guides/${courier.id}/${article.slug}`}
                        className={styles.readLink}
                      >
                        Read article →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p>
              There are no published {courier.name} articles yet.
            </p>
          </div>
        )}
      </section>

      <div className={styles.guideBottomNav}>
        <Link href="/guides" className={styles.readLink}>
          ← Browse all tracking guides
        </Link>
        <Link href={`/couriers/${courier.id}`} className={styles.readLink}>
          {courier.name} company profile →
        </Link>
      </div>
    </main>
  );
}
