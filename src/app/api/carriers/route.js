
import { SELECTABLE_CARRIERS } from "universal-parcel-scraper";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { REVERSE_CARRIER_MAP } from "@/lib/tracking/carrier-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The settings table is keyed by website courier ID, so catalog
// IDs are translated through the shared reverse map before lookup
// (src/lib/tracking/carrier-map.js).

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

    // Load courier availability settings from Supabase.
    const { data: settings, error } = await supabaseAdmin
      .from("courier_settings")
      .select("courier_id, enabled");

    if (error) {
      throw error;
    }

    const settingsMap = new Map(
      settings.map((item) => [
        item.courier_id,
        item.enabled,
      ])
    );

    // Search only enabled couriers.
    // Couriers without a database setting are enabled by default.
    // Settings are keyed by website courier ID (e.g. tcs), while
    // the catalog uses scraper IDs (e.g. tcs-pakistan), so
    // translate before looking up — the same pattern as
    // /api/courier.
    const carriers = SELECTABLE_CARRIERS
      .filter((carrier) => {
        const websiteId = REVERSE_CARRIER_MAP[carrier.id];
        const isEnabled = !(
          websiteId && settingsMap.get(websiteId) === false
        );

        if (!isEnabled) {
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
