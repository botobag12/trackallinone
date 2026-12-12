// Shared mapping between TrackAllInOne's 22 featured courier IDs
// (src/data/couriers.js) and universal-parcel-scraper catalog IDs.
//
// This map previously existed as four separate copies (track route,
// carriers route, courier route, homepage). They must agree: the
// courier_settings table is keyed by website ID, so catalog IDs are
// translated through the reverse map before lookup, and analytics
// attribution uses the same translation.
//
// The value for each featured courier is its DEFAULT catalog ID.
// DPD, DHL and GLS are families of country/division adapters in the
// catalog, so the track route resolves the specific variant from the
// tracking number (see resolveDhlCarrierId below and the DPD/GLS
// resolution in src/app/api/track/route.js):
// - DPD: catalog "dpd" is DPD Switzerland only; forcing every manual
//   DPD lookup to dpd-uk misrouted non-UK numbers.
// - DHL: catalog "dhl" is DHL Paket (Germany, dhl.de) only; it
//   answers "indeterminate" for other divisions. International
//   Express waybills belong to dhl-express, GM numbers to
//   dhl-ecommerce.
// - GLS: there is no generic "gls" catalog entry, only country
//   variants, so featured GLS previously returned "carrier not
//   supported". gls-de runs the GLS group recipient service.
export const CARRIER_MAP = {
  tcs: "tcs-pakistan",
  leopards: "leopards-courier",
  blueex: "blueex",
  mp: "m-and-p",
  "pakistan-post": "pakistan-post",
  trax: "slgtrax",

  usps: "usps",
  fedex: "fedex",
  ups: "ups",

  dhl: "dhl-express",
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

  gls: "gls-de",
  dpd: "dpd-uk",
};

// Catalog variants that belong to a featured courier family. Used for
// analytics attribution (a dpd-de attempt counts under featured DPD,
// matching the request row) and for admin settings (disabling DPD
// disables its variants in search, and vice versa for counting).
export const DPD_CARRIER_IDS = [
  "dpd",
  "dpd-at",
  "dpd-be",
  "dpd-de",
  "dpd-fr",
  "dpd-ie",
  "dpd-nl",
  "dpd-pl",
  "dpd-pt",
  "dpd-ro",
  "dpd-uk",
  "dpd-za",
];

export const DHL_CARRIER_IDS = [
  "dhl",
  "dhl-express",
  "dhl-ecommerce",
  "dhl-ecommerce-es",
  "dhl-ecommerce-nl",
  "dhl-ecommerce-pl",
  "dhl-ecommerce-uk",
];

export const GLS_CARRIER_IDS = [
  "gls-at",
  "gls-ch",
  "gls-de",
  "gls-es",
  "gls-fr",
  "gls-it",
  "gls-pl",
];

const FAMILY_BY_CARRIER_ID = new Map([
  ...DPD_CARRIER_IDS.map((id) => [id, "dpd"]),
  ...DHL_CARRIER_IDS.map((id) => [id, "dhl"]),
  ...GLS_CARRIER_IDS.map((id) => [id, "gls"]),
]);

// Reverse mapping for detected/catalog carrier IDs.
export const REVERSE_CARRIER_MAP = {
  ...Object.fromEntries(
    Object.entries(CARRIER_MAP).map(([websiteId, scraperId]) => [
      scraperId,
      websiteId,
    ])
  ),
  ...Object.fromEntries(FAMILY_BY_CARRIER_ID),
};

export function isFeaturedCarrierId(carrierId) {
  return Object.prototype.hasOwnProperty.call(CARRIER_MAP, carrierId);
}

// Website (featured) courier ID for a catalog carrier ID, or null
// when the catalog carrier is not one of the featured 22 families.
export function getWebsiteCarrierId(scraperCarrierId) {
  if (!scraperCarrierId) return null;

  return REVERSE_CARRIER_MAP[scraperCarrierId] || null;
}

function cleanTrackingNumber(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/[\s.-]/g, "");
}

// DHL Express waybills are 10 digits with a mod-7 check digit
// (first nine digits mod 7 equals the tenth), matching the
// library's own isValidDhlExpressWaybill check.
export function isValidDhlExpressWaybill(value) {
  const number = cleanTrackingNumber(value);

  return (
    /^\d{10}$/.test(number) &&
    Number(number.slice(0, 9)) % 7 === Number(number[9])
  );
}

/**
 * Resolve which DHL division adapter a featured-DHL lookup should
 * use, from the tracking number format. `detection` is the optional
 * offline detection result ({ carrier, candidates }) from the
 * scraper library, used only as a tie-breaker.
 *
 * - GM-prefixed numbers are DHL eCommerce.
 * - JD01 piece identifiers and valid 10-digit waybills are
 *   DHL Express (international).
 * - 12-digit numbers, 0034-prefixed 20-digit numbers, JJD/JD piece
 *   IDs and S10 numbers are DHL Paket (Germany).
 * - Anything else falls back to detection, then DHL Express, which
 *   matches the featured DHL page's international positioning.
 */
export function resolveDhlCarrierId(trackingNumber, detection = null) {
  const number = cleanTrackingNumber(trackingNumber);

  if (/^GM\d/.test(number)) {
    return "dhl-ecommerce";
  }

  if (/^J?JD01\d{16}$/.test(number)) {
    return "dhl-express";
  }

  if (isValidDhlExpressWaybill(number)) {
    return "dhl-express";
  }

  if (
    /^\d{12}$/.test(number) ||
    /^0034\d{16}$/.test(number) ||
    /^J?JD\d+$/.test(number) ||
    /^[A-Z]{2}\d{9}[A-Z]{2}$/.test(number)
  ) {
    return "dhl";
  }

  const detected = [detection?.carrier, ...(detection?.candidates || [])]
    .filter((id) => DHL_CARRIER_IDS.includes(id));

  if (detected.length > 0) {
    return detected[0];
  }

  return CARRIER_MAP.dhl;
}
