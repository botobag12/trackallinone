
import { SELECTABLE_CARRIERS } from "universal-parcel-scraper";

import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Website courier IDs mapped to native scraper IDs.
const CARRIER_MAP = {
  tcs: "tcs-pakistan",
  leopards: "leopards-courier",
  blueex: "blueex",
  mp: "m-and-p",
  "pakistan-post": "pakistan-post",
  trax: "slgtrax",

  usps: "usps",
  fedex: "fedex",
  ups: "ups",

  dhl: "dhl",
  aramex: "aramex",
  "sf-express": "sf-express",

  "royal-mail": "royal-mail",
  evri: "evri",
  dpd: "dpd-uk",
  "canada-post": "canada-post",
  "australia-post": "australia-post",
  "japan-post": "japan-post",
  "india-post": "india-post",
  "poste-italiane": "poste-italiane",
  correos: "correos-spain",
};

const REVERSE_CARRIER_MAP = Object.fromEntries(
  Object.entries(CARRIER_MAP).map(([websiteId, scraperId]) => [
    scraperId,
    websiteId,
  ])
);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const query = (searchParams.get("q") || "")
      .trim()
      .toLowerCase();

    if (!query) {
      return Response.json({
        success: true,
        carriers: [],
      });
    }

    const { data: settings, error } = await supabaseAdmin
      .from("courier_settings")
      .select("courier_id, enabled");

    if (error) {
      throw error;
    }

    const settingsMap = new Map(
      (settings || []).map((item) => [
        item.courier_id,
        item.enabled,
      ])
    );

    const carriers = SELECTABLE_CARRIERS
      .filter((carrier) => {
        if (carrier.capabilities?.selectable !== true) {
          return false;
        }

        const websiteId = REVERSE_CARRIER_MAP[carrier.id];

        // Featured website couriers respect their admin settings.
        // Other catalog carriers are enabled by default.
        if (
          websiteId &&
          settingsMap.get(websiteId) === false
        ) {
          return false;
        }

        const searchableText = [
          carrier.id,
          carrier.name,
          ...(carrier.aliases || []),
          ...(carrier.countries || []),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      })
      .slice(0, 30)
      .map((carrier) => ({
        id: carrier.id,
        name: carrier.name,
        aliases: carrier.aliases || [],
        countries: carrier.countries || [],
        trackingMode:
          carrier.capabilities?.tracking?.mode || "unknown",
        requirements:
          carrier.capabilities?.tracking?.requirements || [],
      }));

    return Response.json({
      success: true,
      carriers,
    });
  } catch (error) {
    console.error("Carrier search error:", {
      message: error?.message,
    });

    return Response.json(
      {
        success: false,
        message: "Unable to load carriers.",
      },
      { status: 500 }
    );
  }
}
