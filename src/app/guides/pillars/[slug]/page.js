import Link from "next/link";
import { notFound } from "next/navigation";
import couriers from "@/data/couriers";
import ArticleView from "@/components/ArticleView";
import styles from "@/app/guides/guides.module.css";
import { getPillarGuide, getPillarSlugs } from "@/lib/pillar-guides";
import { getPillarCategory, pillarPath } from "@/lib/pillar-categories";
import { articlePath } from "@/lib/article-url";
import { stripTitleSuffix } from "@/lib/metadata";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getPillarSlugs();
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const pillar = await getPillarGuide(slug);

  if (!pillar) {
    return {
      title: "Guide Not Found",
      robots: { index: false, follow: false },
    };
  }

  const category = getPillarCategory(pillar.categoryType);
  const canonical = `https://www.trackallinone.com${pillarPath(pillar)}`;
  const title = stripTitleSuffix(
    pillar.seoTitle || `${pillar.title} | TrackAllInOne`
  );
  const description =
    pillar.seoDescription ||
    pillar.excerpt ||
    `In-depth ${category?.title || "courier"} pillar guide on TrackAllInOne.`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: pillar.noIndex !== true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      publishedTime: pillar.publishedAt,
      modifiedTime: pillar.updatedAt || pillar.publishedAt,
      ...(pillar.mainImage?.asset?.url && {
        images: [
          {
            url: pillar.mainImage.asset.url,
            alt: pillar.mainImage.alt || pillar.title,
          },
        ],
      }),
    },
  };
}

export default async function PillarGuidePage({ params }) {
  const { slug } = await params;
  const pillar = await getPillarGuide(slug);

  if (!pillar) notFound();

  const category = getPillarCategory(pillar.categoryType);
  const categoryTitle = category?.title || "Courier Category";
  const path = pillarPath(pillar);

  const relatedCouriers = (pillar.relatedCouriers || [])
    .map((id) => couriers.find((courier) => courier.id === id))
    .filter(Boolean);
  const relatedArticles = (pillar.relatedArticles || []).filter(
    (article) => article?.slug && article?.courierId
  );
  const relatedCountries = (pillar.relatedCountries || []).filter(
    (country) => country?.slug
  );
  const officialSources = (pillar.officialSources || []).filter(
    (source) => source?.title && source?.url
  );

  const hasRelated =
    relatedCouriers.length > 0 ||
    relatedArticles.length > 0 ||
    relatedCountries.length > 0 ||
    officialSources.length > 0;

  return (
    <>
      <ArticleView
        article={pillar}
        path={path}
        eyebrow={`${categoryTitle.toUpperCase()} PILLAR GUIDE`}
        breadcrumbs={[
          { label: "Guides", href: "/guides" },
          {
            label: "Courier Category Pillars",
            href: "/guides#courier-category-pillars",
          },
          { label: pillar.title },
        ]}
        schemaBreadcrumbs={[
          { name: "Guides", path: "/guides" },
          { name: categoryTitle, path: "/guides#courier-category-pillars" },
          { name: pillar.title, path },
        ]}
        sidebar={{
          heading: "Explore courier categories",
          text: "Read the other courier category pillar guides and general courier guides on TrackAllInOne.",
          buttonHref: "/guides#courier-category-pillars",
          buttonLabel: "All category pillars →",
        }}
        ratingSlug={`pillars/${pillar.slug}`}
      />

      {hasRelated && (
        <div className={styles.pillarRelated}>
          <div className={styles.pillarRelatedGrid}>
            {relatedCouriers.length > 0 && (
              <section className={styles.pillarRelatedCard}>
                <h2>Related couriers</h2>
                <ul>
                  {relatedCouriers.map((courier) => (
                    <li key={courier.id}>
                      <Link href={`/guides/${courier.id}`}>
                        {courier.name} tracking guide
                      </Link>{" "}
                      <span>
                        ·{" "}
                        <Link href={`/couriers/${courier.id}`}>profile</Link>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {relatedArticles.length > 0 && (
              <section className={styles.pillarRelatedCard}>
                <h2>Related articles</h2>
                <ul>
                  {relatedArticles.map((article) => (
                    <li key={article._id}>
                      <Link href={articlePath(article)}>
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {relatedCountries.length > 0 && (
              <section className={styles.pillarRelatedCard}>
                <h2>Related country guides</h2>
                <ul>
                  {relatedCountries.map((country) => (
                    <li key={country._id}>
                      <Link href={`/guides/countries/${country.slug}`}>
                        Courier services in {country.countryName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {officialSources.length > 0 && (
              <section className={styles.pillarRelatedCard}>
                <h2>Official sources</h2>
                <ul>
                  {officialSources.map((source) => (
                    <li key={source._key || source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {source.title}
                      </a>
                      {source.publisher && <span> · {source.publisher}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </>
  );
}
