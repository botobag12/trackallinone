import couriers from "@/data/couriers";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Courier management for the admin dashboard. This route was
// missing, so the Courier Performance section fetched an HTML 404
// and failed with a JSON parse error. Authentication mirrors
// /api/admin/analytics exactly (getAdminUser, 401 when absent).
//
// The managed list is the 22 featured couriers; enabled state lives
// in courier_settings keyed by website courier ID, and a courier
// without a settings row is enabled by default — the same rule the
// tracking and carrier-search routes apply.

const FEATURED_COURIERS = couriers.map((courier) => ({
  id: courier.id,
  name: courier.name,
}));

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return Response.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { data: settings, error } = await supabaseAdmin
      .from("courier_settings")
      .select("courier_id, enabled");

    if (error) {
      throw new Error(error.message);
    }

    const settingsMap = new Map(
      (settings || []).map((item) => [item.courier_id, item.enabled])
    );

    return Response.json({
      success: true,
      couriers: FEATURED_COURIERS.map((courier) => ({
        ...courier,
        enabled: settingsMap.get(courier.id) !== false,
      })),
    });
  } catch (error) {
    console.error("Admin couriers error:", {
      message: error?.message,
    });

    return Response.json(
      {
        success: false,
        message: "Unable to load couriers.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return Response.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { success: false, message: "Invalid request." },
        { status: 400 }
      );
    }

    const courierId =
      typeof body?.courierId === "string" ? body.courierId.trim() : "";
    const enabled = body?.enabled;

    if (
      !FEATURED_COURIERS.some((courier) => courier.id === courierId) ||
      typeof enabled !== "boolean"
    ) {
      return Response.json(
        { success: false, message: "Invalid courier update." },
        { status: 400 }
      );
    }

    // Update the existing settings row, inserting one only when
    // the courier has never been toggled. This avoids assuming a
    // unique constraint for an upsert.
    const { data: updated, error: updateError } = await supabaseAdmin
      .from("courier_settings")
      .update({ enabled })
      .eq("courier_id", courierId)
      .select("courier_id, enabled");

    if (updateError) {
      throw new Error(updateError.message);
    }

    if (!updated || updated.length === 0) {
      const { error: insertError } = await supabaseAdmin
        .from("courier_settings")
        .insert({ courier_id: courierId, enabled });

      if (insertError) {
        throw new Error(insertError.message);
      }
    }

    return Response.json({
      success: true,
      courierId,
      enabled,
    });
  } catch (error) {
    console.error("Admin courier update error:", {
      message: error?.message,
    });

    return Response.json(
      {
        success: false,
        message: "Unable to update courier.",
      },
      { status: 500 }
    );
  }
}
