import test from "node:test";
import assert from "node:assert/strict";

import couriers from "../src/data/couriers.js";
import {
  CARRIER_MAP,
  REVERSE_CARRIER_MAP,
  getWebsiteCarrierId,
  isFeaturedCarrierId,
  isValidDhlExpressWaybill,
  resolveDhlCarrierId,
} from "../src/lib/tracking/carrier-map.js";
import { TRACKING_PROVIDERS } from "../src/lib/tracking/scraper.js";
import { validateCarrierFields } from "../src/lib/tracking/validation.js";

test("Every featured courier has a carrier map entry", () => {
  assert.equal(couriers.length, 22);

  for (const courier of couriers) {
    assert.ok(
      CARRIER_MAP[courier.id],
      `${courier.id} should map to a catalog carrier`
    );
    assert.equal(isFeaturedCarrierId(courier.id), true);
  }
});

test("GLS maps to a real catalog variant instead of unsupported gls", () => {
  assert.equal(CARRIER_MAP.gls, "gls-de");
  assert.equal(getWebsiteCarrierId("gls-de"), "gls");
  assert.equal(getWebsiteCarrierId("gls-fr"), "gls");
});

test("DPD and DHL variants attribute back to the featured courier", () => {
  assert.equal(getWebsiteCarrierId("dpd"), "dpd");
  assert.equal(getWebsiteCarrierId("dpd-de"), "dpd");
  assert.equal(getWebsiteCarrierId("dpd-uk"), "dpd");
  assert.equal(getWebsiteCarrierId("dhl"), "dhl");
  assert.equal(getWebsiteCarrierId("dhl-express"), "dhl");
  assert.equal(getWebsiteCarrierId("dhl-ecommerce"), "dhl");
  assert.equal(REVERSE_CARRIER_MAP["tcs-pakistan"], "tcs");
  assert.equal(getWebsiteCarrierId("some-other-carrier"), null);
});

test("Dead providers are removed, Ship24 first", () => {
  assert.deepEqual(TRACKING_PROVIDERS, ["Ship24", "UPU"]);
});

test("DHL Express waybill check digit", () => {
  // 123456789 mod 7 = 1, so ...891 is a valid waybill shape.
  assert.equal(isValidDhlExpressWaybill("1234567891"), true);
  assert.equal(isValidDhlExpressWaybill("1234567890"), false);
  assert.equal(isValidDhlExpressWaybill("123456789"), false);
});

test("DHL resolution by number format", () => {
  assert.equal(
    resolveDhlCarrierId("GM123456789012345678"),
    "dhl-ecommerce"
  );
  assert.equal(
    resolveDhlCarrierId("JD011234567890123456"),
    "dhl-express"
  );
  assert.equal(resolveDhlCarrierId("1234567891"), "dhl-express");
  // 12-digit and 0034-prefixed numbers are DHL Paket (Germany).
  assert.equal(resolveDhlCarrierId("123456789012"), "dhl");
  assert.equal(
    resolveDhlCarrierId("00340434292123456789"),
    "dhl"
  );
  assert.equal(
    resolveDhlCarrierId("JJD1234567890123456"),
    "dhl"
  );
  // Unknown formats fall back to detection, then Express.
  assert.equal(
    resolveDhlCarrierId("9261291234567890123456", {
      carrier: "unknown",
      candidates: ["dhl-ecommerce"],
    }),
    "dhl-ecommerce"
  );
  assert.equal(resolveDhlCarrierId("ABC123"), "dhl-express");
});

test("Featured selections do not hard-fail on variant requirements", () => {
  const glsGermany = {
    id: "gls-de",
    name: "GLS Germany",
    capabilities: {
      tracking: {
        requirements: [
          {
            field: "postcode",
            required: true,
            label: "Delivery postcode",
            pattern: "^[0-9]{5}$",
          },
        ],
      },
    },
  };

  // Catalog pick: strict, as before.
  assert.equal(validateCarrierFields(glsGermany, {}).valid, false);

  // Featured GLS pick: missing postcode does not block tracking,
  // but a supplied invalid postcode is still rejected.
  assert.equal(
    validateCarrierFields(glsGermany, {}, { optionalRequirements: true })
      .valid,
    true
  );
  assert.equal(
    validateCarrierFields(
      glsGermany,
      { postcode: "ABC" },
      { optionalRequirements: true }
    ).valid,
    false
  );
  assert.equal(
    validateCarrierFields(
      glsGermany,
      { postcode: "10115" },
      { optionalRequirements: true }
    ).valid,
    true
  );
});
