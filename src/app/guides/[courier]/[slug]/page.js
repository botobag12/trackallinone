import { notFound } from "next/navigation";
import Link from "next/link";
import { PortableText } from "next-sanity";
import { client } from "../../../../sanity/lib/client";
import couriers from "../../../../data/couriers";
import styles from "../../guides.module.css";
import ArticleTableOfContents from "./ArticleTableOfContents";
import ArticleRating from "@/components/ArticleRating";
import ReadingProgress from "@/components/ReadingProgress";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { article as articleSchema, breadcrumbList } from "@/lib/structured-data";
import { stripTitleSuffix } from "@/lib/metadata";
const ARTICLE_QUERY = `*[
  _type == "post" &&
  courierId == $courierId &&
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

async function getArticle(courierId, slug) {
  return client.fetch(ARTICLE_QUERY, { courierId, slug });
}

function formatDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export async function generateMetadata({ params }) {
  const { courier: courierId, slug } = await params;
  const courier = couriers.find((item) => item.id === courierId);

  if (!courier) {
    return { title: "Article Not Found" };
  }

  const article = await getArticle(courierId, slug);

  if (!article) {
    return { title: "Article Not Found" };
  }

  const canonical =
    `https://www.trackallinone.com/guides/${courierId}/${article.slug}`;

  const title = stripTitleSuffix(
    article.seoTitle || `${article.title} | TrackAllInOne`
  );
  const description =
    article.seoDescription ||
    article.excerpt ||
    `Read this ${courier.name} guide on TrackAllInOne.`;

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
function getPlainText(children = []) {
  return children
    .map((child) => child.text || "")
    .join("")
    .trim();
}

function getTableOfContents(body = []) {
  return body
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
            src={imageUrl}
            alt={value.alt || "Article image"}
            loading="lazy"
          />

          {value.alt && (
            <figcaption>{value.alt}</figcaption>
          )}
        </figure>
      );
    },
  },

  block: {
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

export default async function ArticlePage({ params }) {
  const { courier: courierId, slug } = await params;
  const courier = couriers.find((item) => item.id === courierId);

  if (!courier) notFound();

  const article = await getArticle(courierId, slug);

  if (!article) notFound();

  const imageUrl = article.mainImage?.asset?.url;
  const tableOfContents = getTableOfContents(article.body);
  const { intro, sections } = splitBodyIntoSections(article.body);

  return (
    <main className={styles.articlePage}>
      <ReadingProgress />
      <JsonLd
        data={[
          breadcrumbList([
            { name: "Guides", path: "/guides" },
            { name: courier.name, path: `/guides/${courier.id}` },
            {
              name: article.title,
              path: `/guides/${courier.id}/${article.slug}`,
            },
          ]),
          articleSchema({
            headline: article.title,
            description: article.seoDescription || article.excerpt,
            path: `/guides/${courier.id}/${article.slug}`,
            imageUrl,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt || article.publishedAt,
          }),
        ]}
      />

      <Breadcrumbs
  items={[
    { label: "Guides", href: "/guides" },
    { label: courier.name, href: `/guides/${courier.id}` },
    { label: article.title },
  ]}
/>
      <div className={styles.articleContainer}>
        

        <header className={styles.articleHeader}>
          <span className={styles.articleEyebrow}>
            {courier.name} TRACKING GUIDE
          </span>

          <h1 className={styles.articleTitle}>{article.title}</h1>

          {article.excerpt && (
            <p className={styles.articleExcerpt}>{article.excerpt}</p>
          )}

          <div className={styles.articleMeta}>
            {article.author?.name && (
              <span>By {article.author.name}</span>
            )}

            {article.publishedAt && (
              <span>Published {formatDate(article.publishedAt)}</span>
            )}

            {article.updatedAt && (
              <span>Updated {formatDate(article.updatedAt)}</span>
            )}
          </div>
        </header>

        {imageUrl && (
          <figure className={styles.articleFeatured}>
            <img
              src={imageUrl}
              alt={article.mainImage?.alt || article.title}
            />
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
          </div>

          <aside className={styles.articleSidebar}>
  <ArticleTableOfContents items={tableOfContents} />

  <div className={styles.sidebarMore}>
    <span className={styles.sidebarEyebrow}>
      KEEP EXPLORING
    </span>

    <h2>More {courier.name} information</h2>

    <p>
      Explore more tracking guides and helpful information
      about {courier.name}.
    </p>

    <Link
      href={`/guides/${courier.id}`}
      className={styles.sidebarButton}
    >
      More {courier.name} guides →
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
        <ArticleRating
          articleSlug={`${courierId}/${article.slug}`}
        />
        <div className={styles.articleBottomNav}>
          <Link
            href={`/guides/${courier.id}`}
            className={styles.readLink}
          >
            ← More {courier.name} guides
          </Link>

          <Link href="/guides" className={styles.readLink}>
            All tracking guides →
          </Link>
        </div>
      </div>
    </main>
  );
}