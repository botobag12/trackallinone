
import { SELECTABLE_CARRIERS } from "universal-parcel-scraper";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { REVERSE_CARRIER_MAP } from "@/lib/tracking/carrier-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Catalog IDs are translated to website courier IDs through the
// shared reverse map (src/lib/tracking/carrier-map.js).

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
