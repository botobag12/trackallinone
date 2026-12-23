import couriers from "../../data/couriers.js";
import { getWebsiteCarrierId } from "./carrier-map.js";

// Resolve which of the 22 detailed couriers (if any) the
// "official courier help" box under a tracking result should
// point to.
//
// Why this exists: the previous check compared the dropdown
// selection id directly with the featured courier ids in
// src/data/couriers.js. That only matched when the user picked
// from the "Popular couriers" quick list. It silently failed
// when the user searched the full catalog (catalog ids such as
// "tcs-pakistan", "dhl-express" or "gls-de"), and it never
// matched automatic detection at all, because no courier was
// selected. The result itself carries the carrier that
// answered, so resolve from the selection first, then from the
// result, translating catalog ids through the shared carrier
// map and falling back to an exact/prefix name match.

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

// Extra spellings the catalog/result may use for a featured
// courier, beyond its id and display name.
const NAME_ALIASES = {
  tcs: ["tcs pakistan", "tcs express"],
  leopards: ["leopards courier"],
  blueex: ["blue ex"],
  mp: ["m and p", "m and p courier", "mulphilog"],
  trax: ["slgtrax", "slg trax"],
  dhl: ["dhl express", "dhl ecommerce", "dhl e commerce", "dhl paket"],
  correos: ["correos spain"],
  gls: ["gls germany", "gls deutschland"],
  dpd: ["dpd uk", "dpd germany", "dpd deutschland"],
};

function courierById(id) {
  return couriers.find((courier) => courier.id === id) || null;
}

function matchCourierValue(value) {
  if (!value) return null;

  const raw = String(value).trim();
  if (!raw) return null;

  // Featured id picked from the quick list (e.g. "tcs").
  const byFeaturedId = courierById(raw.toLowerCase());
  if (byFeaturedId) return byFeaturedId;

  // Catalog id picked from search or reported by the result
  // (e.g. "tcs-pakistan", "dhl-express", "dpd-de").
  const websiteId = getWebsiteCarrierId(raw.toLowerCase());
  if (websiteId) return courierById(websiteId);

  // Display name from the dropdown or the result carrier field
  // (e.g. "TCS", "DHL Express", "GLS Germany").
  const normalized = normalize(raw);
  if (!normalized) return null;

  for (const courier of couriers) {
    const names = [
      normalize(courier.id),
      normalize(courier.name),
      ...(NAME_ALIASES[courier.id] || []),
    ];

    if (names.includes(normalized)) return courier;
  }

  // Family prefix, e.g. "DPD France" or "DHL Parcel UK".
  // Longest name first so "Pakistan Post" wins over shorter
  // names, and only for names of 3+ characters to avoid
  // accidental matches.
  const byLongestName = [...couriers].sort(
    (a, b) => normalize(b.name).length - normalize(a.name).length
  );

  for (const courier of byLongestName) {
    const name = normalize(courier.name);
    if (name.length >= 3 && normalized.startsWith(`${name} `)) {
      return courier;
    }
  }

  return null;
}

function resultCarrierValues(result) {
  const shipment =
    result?.data?.shipment ??
    result?.data?.tracking ??
    result?.shipment ??
    result?.tracking ??
    result?.data ??
    result;

  const values = [
    result?.carrier,
    result?.courier,
    result?.carrierName,
    result?.courierName,
    shipment?.carrier,
    shipment?.courier,
    shipment?.carrierName,
    shipment?.courierName,
    shipment?.carrier_name,
    shipment?.courier_name,
  ];

  // The last attempt names the carrier that actually answered.
  const attempts = Array.isArray(result?.attempts)
    ? result.attempts
    : [];
  values.push(attempts.at(-1)?.carrier);

  return values.flatMap((value) => {
    if (!value) return [];
    if (typeof value === "object") {
      return [value.id, value.name, value.title].filter(Boolean);
    }
    return [value];
  });
}

/**
 * Detailed courier for the help box, or null when no result is
 * showing or the courier is not one of the 22 detailed ones.
 * The manually selected courier wins; otherwise the carrier
 * reported by the successful result (automatic detection) is
 * used. No successful result means no help details.
 */
export function resolveHelpCourier({ selectedCourier, trackingResult } = {}) {
  if (!trackingResult || trackingResult.success !== true) {
    return null;
  }

  const candidates = [
    selectedCourier?.id,
    selectedCourier?.name,
    ...resultCarrierValues(trackingResult),
  ];

  for (const candidate of candidates) {
    const courier = matchCourierValue(candidate);
    if (courier) return courier;
  }

  return null;
}
