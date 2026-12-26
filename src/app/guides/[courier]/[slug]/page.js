import { notFound } from "next/navigation";
import { client } from "../../../../sanity/lib/client";
import couriers from "../../../../data/couriers";
import ArticleView from "@/components/ArticleView";
import { buildPageMetadata, stripTitleSuffix } from "@/lib/metadata";

export const revalidate = 86400;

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

async function getArticle(courierId, slug) {
  return client.fetch(ARTICLE_QUERY, { courierId, slug }, { next: { revalidate: 86400 } });
}

export async function generateMetadata({ params }) {
  const { courier: courierId, slug } = await params;
  const courier = couriers.find((item) => item.id === courierId);

  if (!courier) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const article = await getArticle(courierId, slug);

  if (!article) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = stripTitleSuffix(
    article.seoTitle || `${article.title} | TrackAllInOne`
  );
  const description =
    article.seoDescription ||
    article.excerpt ||
    `Read this ${courier.name} guide on TrackAllInOne.`;

  return buildPageMetadata({
    title,
    description,
    path: `/guides/${courierId}/${article.slug}`,
    type: "article",
    image: article.mainImage?.asset?.url,
    imageAlt: article.mainImage?.alt || article.title,
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt || article.publishedAt,
  });
}

export default async function ArticlePage({ params }) {
  const { courier: courierId, slug } = await params;
  const courier = couriers.find((item) => item.id === courierId);

  if (!courier) notFound();

  const article = await getArticle(courierId, slug);

  if (!article) notFound();

  return (
    <ArticleView
      article={article}
      path={`/guides/${courier.id}/${article.slug}`}
      eyebrow={`${courier.name} TRACKING GUIDE`}
      breadcrumbs={[
        { label: "Guides", href: "/guides" },
        { label: courier.name, href: `/guides/${courier.id}` },
        { label: article.title },
      ]}
      schemaBreadcrumbs={[
        { name: "Guides", path: "/guides" },
        { name: courier.name, path: `/guides/${courier.id}` },
        {
          name: article.title,
          path: `/guides/${courier.id}/${article.slug}`,
        },
      ]}
      sidebar={{
        heading: `More ${courier.name} information`,
        text: `Explore more tracking guides and helpful information about ${courier.name}.`,
        buttonHref: `/guides/${courier.id}`,
        buttonLabel: `More ${courier.name} guides \u2192`,
      }}
      ratingSlug={`${courierId}/${article.slug}`}
    />
  );
}
