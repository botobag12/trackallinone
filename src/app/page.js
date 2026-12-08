import Footer from "@/components/Footer";
import HomeClient from "./HomeClient";
import LatestGuides from "@/components/LatestGuides";
import BrowseByCourier from "@/components/BrowseByCourier";
import PopularGuides from "@/components/PopularGuides";
import couriers from "@/data/couriers";
import { client } from "@/sanity/lib/client";

// Keep the homepage statistics fresh: counts are re-fetched
// at most once a minute (they change as scheduled posts go live).
export const revalidate = 60;

const COUNTS_QUERY = `{
  "guides": count(*[
    _type == "courierGuide" &&
    defined(publishedAt) &&
    publishedAt <= now()
  ]),
  "articles": count(*[
    _type == "post" &&
    defined(publishedAt) &&
    publishedAt <= now()
  ])
}`;

export default async function HomePage() {
  // Verified statistics, fetched from the real data sources.
  // The courier count comes from the site's own courier list;
  // guide and article counts come from published Sanity docs
  // that are live right now (publishedAt <= now()).
  // If a count cannot be fetched, it stays null and the
  // homepage omits that statistic instead of guessing.
  const stats = {
    couriers: couriers.length,
    guides: null,
    articles: null,
  };

  try {
    const counts = await client.fetch(
      COUNTS_QUERY,
      {},
      { next: { revalidate: 60 } }
    );

    if (typeof counts?.guides === "number") stats.guides = counts.guides;
    if (typeof counts?.articles === "number") stats.articles = counts.articles;
  } catch {
    // Leave guides/articles as null; the stats cards are omitted.
  }

  return (
    <HomeClient
      latestGuides={<LatestGuides />}
      browseByCourier={<BrowseByCourier />}
      popularGuides={<PopularGuides />}
      stats={stats}
      footer={<Footer />}
    />
  );
}
