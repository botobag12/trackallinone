import Footer from "@/components/Footer";
import HomeClient from "./HomeClient";
import LatestGuides from "@/components/LatestGuides";
import BrowseByCourier from "@/components/BrowseByCourier";
import PopularGuides from "@/components/PopularGuides";
import { client } from "@/sanity/lib/client";
import { SELECTABLE_CARRIERS } from "universal-parcel-scraper";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { REVERSE_CARRIER_MAP } from "@/lib/tracking/carrier-map";
import { TRACKING_COURIER_COUNT } from "@/lib/site-stats";

// How many couriers tracking covers. The scraper package lists
// 785 selectable carriers and none is currently disabled in the
// site's Supabase courier_settings table, so the live count is
// 785. That is also the fallback below if the live count cannot
// be fetched, so the tile shows the figure rather than
// disappearing.
const TRACKING_COURIER_COUNT_FALLBACK = TRACKING_COURIER_COUNT;

// The settings table is keyed by website courier ID, so catalog
// IDs are translated through the shared reverse map before lookup
// (src/lib/tracking/carrier-map.js).

// Daily ISR (cost discipline): homepage statistics are re-fetched
// at most once a day, matching the Sanity fetch cache below.
export const revalidate = 86400;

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
  // The courier count is the tracking catalog: carriers enabled
  // for tracking (same enabled filter as the /api/carriers
  // endpoint — a carrier without a Supabase setting is enabled
  // by default). Guide and article counts come from published
  // Sanity docs that are live right now (publishedAt <= now()).
  // If a count cannot be fetched, it stays null (guides,
  // articles) and the homepage omits that statistic instead of
  // guessing; the courier count falls back to 785.
  const stats = {
    couriers: TRACKING_COURIER_COUNT_FALLBACK,
    guides: null,
    articles: null,
  };

  try {
    // Bounded so a slow Supabase never holds up the homepage
    // render (or the build-time prerender) for long; on failure
    // the 785 fallback below stands.
    const { data: settings } = await supabaseAdmin
      .from("courier_settings")
      .select("courier_id, enabled")
      .abortSignal(AbortSignal.timeout(5000));

    if (Array.isArray(settings)) {
      const settingsMap = new Map(
        settings.map((item) => [item.courier_id, item.enabled])
      );
      // Settings are keyed by website courier ID (e.g. tcs), while
      // the catalog uses scraper IDs (e.g. tcs-pakistan), so
      // translate before looking up — the same pattern as
      // /api/courier. A carrier without a setting is enabled by
      // default.
      stats.couriers = SELECTABLE_CARRIERS.filter((carrier) => {
        const websiteId = REVERSE_CARRIER_MAP[carrier.id];
        return !(websiteId && settingsMap.get(websiteId) === false);
      }).length;
    }
  } catch {
    // Keep the fallback 785.
  }

  try {
    const counts = await client.fetch(
      COUNTS_QUERY,
      {},
      { next: { revalidate: 86400 } }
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
