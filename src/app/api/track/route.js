import {
  validateTrackingNumber,
  validateCarrierFields,
} from "@/lib/tracking/validation";
import { createHmac, randomUUID } from "node:crypto";
import { SELECTABLE_CARRIERS } from "universal-parcel-scraper";

import { trackShipment } from "@/lib/tracking/scraper";
import { normalizeTrackingResult } from "@/lib/tracking/normalize";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

// Website courier IDs mapped to exact scraper catalog IDs.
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
  "canada-post": "canada-post",
  "australia-post": "australia-post",
  "japan-post": "japan-post",
  "india-post": "india-post",
  "poste-italiane": "poste-italiane",
  correos: "correos-spain",

  dpd: "dpd-uk",
};

// Reverse mapping for detected scraper carrier IDs.
const REVERSE_CARRIER_MAP = Object.fromEntries(
  Object.entries(CARRIER_MAP).map(([websiteId, scraperId]) => [
    scraperId,
    websiteId,
  ])
);

function hasUsefulTrackingData(result) {
  if (!result || result.success !== true) {
    return false;
  }

  const hasStatus =
    result.status &&
    result.status.toLowerCase() !== "unknown";

  const hasEvents =
    Array.isArray(result.events) &&
    result.events.length > 0;

  return Boolean(hasStatus || hasEvents);
}

function isValidUUID(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  );
}

function maskTrackingNumber(number) {
  if (!number) return null;

  const lastFour = number.slice(-4);

  return `${"*".repeat(Math.max(4, number.length - 4))}${lastFour}`;
}

function hashTrackingNumber(number) {
  const secret = process.env.TRACKING_LOG_HASH_SECRET;

  if (!secret) {
    return null;
  }

  return createHmac("sha256", secret)
    .update(number)
    .digest("hex");
}

function getFailureKind(error) {
  return (
    error?.hint?.kind ||
    error?.kind ||
    error?.attempts?.at?.(-1)?.kind ||
    "transport"
  );
}

function mapErrorCategory(kind) {
  const categories = {
    not_found: "not_found",
    indeterminate: "provider_error",
    challenge: "challenge",
    rate_limited: "rate_limited",
    maintenance: "provider_error",
    schema: "provider_error",
    input_required: "unsupported",
    invalid_input: "invalid_number",
    transport: "network_error",
    budget: "timeout",
    error: "provider_error",
  };

  return categories[kind] || "provider_error";
}

function getWebsiteCarrierId(scraperCarrierId) {
  if (!scraperCarrierId) return null;

  return REVERSE_CARRIER_MAP[scraperCarrierId] || null;
}
function getAnalyticsCourierId(carrierValue, requestedCarrierId) {
  // Prefer the actual carrier reported by the scraper.
  if (typeof carrierValue === "string" && carrierValue.trim()) {
    const value = carrierValue.trim();

    // Convert native scraper IDs to website IDs when mapped.
    // Otherwise preserve the native scraper ID.
    return getWebsiteCarrierId(value) || value;
  }

  // If the scraper doesn't report a carrier, use the
  // explicitly selected carrier as a fallback.
  return requestedCarrierId || null;
}

function getDetectedCarrierId(carrierValue) {
  if (!carrierValue) return null;

  const value = String(carrierValue).trim();

  if (REVERSE_CARRIER_MAP[value]) {
    return REVERSE_CARRIER_MAP[value];
  }

  const match = SELECTABLE_CARRIERS.find(
    (item) =>
      item.id?.toLowerCase() === value.toLowerCase() ||
      item.name?.toLowerCase() === value.toLowerCase()
  );

  return match
    ? getWebsiteCarrierId(match.id)
    : null;
}

// Store analytics without interrupting the tracking operation.
async function saveTrackingAnalytics({
  requestId,
  trackingNumber,
  requestedCarrierId,
  detectedCarrierId,
  finalCourierId,
  finalProvider,
  attemptType,
  success,
  responseTime,
  failureReason,
  steps = [],
  lookups = [],
  fallbackError = null,
}) {
  try {
    const requestRow = {
      id: requestId,
      final_success: success,
      final_method: attemptType,
      final_courier_id: finalCourierId || null,
      total_duration_ms: Math.round(responseTime || 0),
      failure_reason: success
        ? null
        : String(failureReason || "Tracking unsuccessful").slice(0, 500),

      tracking_number_masked: maskTrackingNumber(trackingNumber),
      tracking_number_hash: hashTrackingNumber(trackingNumber),
      requested_carrier_id: requestedCarrierId || null,
      detected_carrier_id: detectedCarrierId || null,
      final_provider: finalProvider || null,
    };

    const { error: requestError } = await supabaseAdmin
      .from("tracking_requests")
      .upsert(requestRow, {
        onConflict: "id",
      });

    if (requestError) {
      console.error("Analytics request save failed:", {
        message: requestError.message,
      });

      return;
    }

    const attemptRows = [];

    // Save each internal scraper step.
    for (const record of steps) {
      const stepSuccess = record.outcome === "ok";
      const category = stepSuccess
        ? null
        : mapErrorCategory(record.outcome);

      attemptRows.push({
        request_id: requestId,
        attempt_type: attemptType,
attempt_stage: "scraper_step",
        courier_id: getAnalyticsCourierId(
  record.carrier,
  requestedCarrierId
),
        success: stepSuccess,
        response_time_ms: Math.round(record.durationMs || 0),
        failure_reason: stepSuccess
          ? null
          : String(record.outcome || "error").slice(0, 500),
        provider_name: record.step || null,
        error_category: category,
        error_name: record.errorType || null,
      });
    }

    // Save the final lookup record.
    for (const record of lookups) {
      const lookupSuccess =
        success && record.outcome === "ok";

      const category = lookupSuccess
        ? null
        : !success && record.outcome === "ok"
          ? "no_history"
          : mapErrorCategory(record.outcome);

      attemptRows.push({
        request_id: requestId,
        attempt_type: attemptType,
attempt_stage: "lookup",
courier_id: getAnalyticsCourierId(
  record.carrier,
  requestedCarrierId
),
        success: lookupSuccess,
        response_time_ms: Math.round(record.durationMs || 0),
        failure_reason: lookupSuccess
          ? null
          : String(
              category || record.outcome || "tracking_unsuccessful"
            ).slice(0, 500),
        provider_name: record.finalStep || null,
        error_category: category,
        error_name: record.errorType || null,
      });
    }

    // Save a fallback failure record if the package threw
    // an exception without providing telemetry.
    if (
      fallbackError &&
      attemptRows.length === 0
    ) {
      const kind = getFailureKind(fallbackError);

      attemptRows.push({
        request_id: requestId,
        attempt_type: attemptType,
attempt_stage: "scraper_error",
        courier_id: getAnalyticsCourierId(
  fallbackError?.attempts?.at(-1)?.carrier,
  requestedCarrierId
),
        success: false,
        response_time_ms: Math.round(responseTime || 0),
        failure_reason: kind,
        provider_name: null,
        error_category: mapErrorCategory(kind),
        error_name: fallbackError.name || "Error",
      });
    }

    if (attemptRows.length > 0) {
      const { error: attemptsError } = await supabaseAdmin
        .from("tracking_attempts")
        .insert(attemptRows);

      if (attemptsError) {
        console.error("Analytics attempts save failed:", {
          message: attemptsError.message,
        });
      }
    }
  } catch (error) {
    console.error("Analytics storage unavailable:", {
      message: error?.message,
    });
  }
}

export async function POST(request) {
  try {
    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        {
          success: false,
          message: "Invalid request. Please try again.",
        },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json(
        {
          success: false,
          message: "Invalid request. Please try again.",
        },
        { status: 400 }
      );
    }

   const trackingValidation = validateTrackingNumber(
  body.trackingNumber
);

if (!trackingValidation.valid) {
  return Response.json(
    {
      success: false,
      message: trackingValidation.message,
    },
    { status: trackingValidation.status }
  );
}

const trackingNumber = trackingValidation.value;

const carrierId =
  typeof body.carrier === "string"
    ? body.carrier.trim()
    : "";

    const requestId = isValidUUID(body.analyticsRequestId)
      ? body.analyticsRequestId
      : randomUUID();

    const attemptType = carrierId ? "manual" : "automatic";
    console.log("INCOMING TRACK REQUEST:", {
  attemptType,
  carrierId: carrierId || null,
});
    const startTime = Date.now();

   
let selectedCarrier = null;
let scraperCarrierId = null;
let websiteCarrierId = null;

if (carrierId) {
  // Accept native scraper IDs.
  // Also retain compatibility with older website IDs.
  scraperCarrierId = CARRIER_MAP[carrierId] || carrierId;

  selectedCarrier = SELECTABLE_CARRIERS.find(
    (item) =>
      item.id === scraperCarrierId &&
      item.capabilities?.selectable === true
  );

  if (!selectedCarrier) {
    return Response.json(
      {
        success: false,
        message: "The selected carrier is not supported.",
      },
      { status: 400 }
    );
  }

  // Convert to a website ID only when this carrier
  // belongs to our featured courier list.
  websiteCarrierId = getWebsiteCarrierId(scraperCarrierId);

  // Only featured couriers have website admin settings.
  if (websiteCarrierId) {
    const {
      data: courierSetting,
      error: courierSettingError,
    } = await supabaseAdmin
      .from("courier_settings")
      .select("enabled")
      .eq("courier_id", websiteCarrierId)
      .maybeSingle();

    if (courierSettingError) {
      console.error("Courier availability check failed:", {
        message: courierSettingError.message,
      });

      return Response.json(
        {
          success: false,
          message:
            "Unable to verify courier availability. Please try again.",
        },
        { status: 500 }
      );
    }

    if (courierSetting && !courierSetting.enabled) {
      return Response.json(
        {
          success: false,
          message: "This courier is currently unavailable.",
        },
        { status: 400 }
      );
    }
  }
}

const carrierFields =
  body.carrierFields &&
  typeof body.carrierFields === "object" &&
  !Array.isArray(body.carrierFields)
    ? body.carrierFields
    : {};

const carrierValidation = validateCarrierFields(
  selectedCarrier,
  carrierFields
);

if (!carrierValidation.valid) {
  return Response.json(
    {
      success: false,
      message: carrierValidation.message,
      ...(carrierValidation.requiredField
        ? { requiredField: carrierValidation.requiredField }
        : {}),
    },
    { status: carrierValidation.status }
  );
}


    // Request-specific telemetry keeps concurrent users separate.
    const telemetry = {
      steps: [],
      lookups: [],
    };

   const recorder = {
  step(record) {
    telemetry.steps.push(record);
  },

  lookup(record) {
    telemetry.lookups.push(record);
  },
};

    try {
      const trackingResponse = await trackShipment(
  trackingNumber,
  scraperCarrierId,
  {
    recorder,
    postcode:
      typeof carrierFields.postcode === "string"
        ? carrierFields.postcode.trim()
        : "",
  }
);

      const responseTime = Date.now() - startTime;

      const normalizedResult = normalizeTrackingResult(
        trackingResponse,
        trackingNumber
      );

      const success = hasUsefulTrackingData(normalizedResult);

      const detectedCarrierId = getDetectedCarrierId(
        trackingResponse.carrier
      );

      const finalCourierId =
        carrierId || detectedCarrierId;

      const finalProvider =
        trackingResponse.source ||
        telemetry.lookups.at(-1)?.finalStep ||
        null;

      if (success) {
        await saveTrackingAnalytics({
          requestId,
          trackingNumber,
          requestedCarrierId: carrierId || null,
          detectedCarrierId,
          finalCourierId,
          finalProvider,
          attemptType,
          success: true,
          responseTime,
          steps: telemetry.steps,
          lookups: telemetry.lookups,
        });

        return Response.json({
          ...normalizedResult,
          analyticsRequestId: requestId,
        });
      }

      const failureMessage = carrierId
        ? `No tracking history was found for ${selectedCarrier.name}. Please check the tracking number.`
        : "Automatic carrier detection could not retrieve tracking information. Please select your carrier and try again.";

      await saveTrackingAnalytics({
        requestId,
        trackingNumber,
        requestedCarrierId: carrierId || null,
        detectedCarrierId,
        finalCourierId,
        finalProvider,
        attemptType,
        success: false,
        responseTime,
        failureReason: "no_history",
        steps: telemetry.steps,
        lookups: telemetry.lookups,
      });

      return Response.json(
        {
          success: false,
          needsCarrierSelection: !carrierId,
          carrierAttempted: Boolean(carrierId),
          analyticsRequestId: requestId,
          message: failureMessage,
        },
        { status: 422 }
      );
    } catch (error) {
      const responseTime = Date.now() - startTime;
      const failureKind = getFailureKind(error);
      const failureCategory = mapErrorCategory(failureKind);

     console.error("Tracking attempt failed:", {
  name: error?.name,
  message:
    typeof error?.message === "string"
      ? error.message.replaceAll(trackingNumber, "[REDACTED]")
      : null,
  kind: error?.kind || null,
  hint: error?.hint
    ? {
        kind: error.hint.kind || null,
        message:
          typeof error.hint.message === "string"
            ? error.hint.message.replaceAll(
                trackingNumber,
                "[REDACTED]"
              )
            : null,
      }
    : null,
  attempts: Array.isArray(error?.attempts)
    ? error.attempts.map((attempt) => ({
        carrier: attempt.carrier || null,
        kind: attempt.kind || null,
        step: attempt.step || null,
        source: attempt.source || null,
        message:
          typeof attempt.message === "string"
            ? attempt.message.replaceAll(
                trackingNumber,
                "[REDACTED]"
              )
            : null,
      }))
    : [],
  category: failureCategory,
  carrier: scraperCarrierId || "automatic",
  telemetrySteps: telemetry.steps.length,
  telemetryLookups: telemetry.lookups.length,
});

      const failureMessage = carrierId
        ? `Unable to retrieve tracking information from ${selectedCarrier.name}. Please check the number or try another carrier.`
        : "Automatic tracking was unsuccessful. Please select your carrier and try again.";

      const detectedCarrierId = getWebsiteCarrierId(
        error?.attempts?.at?.(-1)?.carrier
      );

      await saveTrackingAnalytics({
        requestId,
        trackingNumber,
        requestedCarrierId: carrierId || null,
        detectedCarrierId,
        finalCourierId: carrierId || detectedCarrierId,
        finalProvider: telemetry.lookups.at(-1)?.finalStep || null,
        attemptType,
        success: false,
        responseTime,
        failureReason: failureCategory,
        steps: telemetry.steps,
        lookups: telemetry.lookups,
        fallbackError: error,
      });

      return Response.json(
        {
          success: false,
          needsCarrierSelection: !carrierId,
          carrierAttempted: Boolean(carrierId),
          analyticsRequestId: requestId,
          message: failureMessage,
        },
        { status: 422 }
      );
    }
  } catch (error) {
    console.error("Tracking API error:", {
      name: error?.name,
      message: error?.message,
    });

    return Response.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again.",
      },
      { status: 500 }
    );
  }
}
