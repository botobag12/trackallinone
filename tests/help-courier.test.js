import test from "node:test";
import assert from "node:assert/strict";

import { resolveHelpCourier } from "../src/lib/tracking/help-courier.js";

const success = (carrier) => ({ success: true, carrier, events: [{}] });

test("help courier: popular-list manual selection", () => {
  assert.equal(
    resolveHelpCourier({
      selectedCourier: { id: "tcs", name: "TCS" },
      trackingResult: success("TCS"),
    })?.id,
    "tcs"
  );
});

test("help courier: catalog-search manual selection ids", () => {
  // These are the ids /api/carriers returns when the user types
  // a search; the old exact-id check never matched them.
  const cases = [
    ["tcs-pakistan", "tcs"],
    ["leopards-courier", "leopards"],
    ["m-and-p", "mp"],
    ["slgtrax", "trax"],
    ["dhl-express", "dhl"],
    ["dhl-ecommerce", "dhl"],
    ["correos-spain", "correos"],
    ["gls-de", "gls"],
    ["gls-fr", "gls"],
    ["dpd-uk", "dpd"],
    ["dpd-de", "dpd"],
  ];

  for (const [catalogId, expected] of cases) {
    assert.equal(
      resolveHelpCourier({
        selectedCourier: { id: catalogId, name: catalogId },
        trackingResult: success(catalogId),
      })?.id,
      expected,
      catalogId
    );
  }
});

test("help courier: automatic detection uses result carrier", () => {
  assert.equal(
    resolveHelpCourier({
      selectedCourier: null,
      trackingResult: success("dhl-express"),
    })?.id,
    "dhl"
  );
  assert.equal(
    resolveHelpCourier({
      selectedCourier: null,
      trackingResult: success("UPS"),
    })?.id,
    "ups"
  );
  assert.equal(
    resolveHelpCourier({
      selectedCourier: null,
      trackingResult: success("GLS Germany"),
    })?.id,
    "gls"
  );
});

test("help courier: no result or unknown courier shows nothing", () => {
  assert.equal(
    resolveHelpCourier({
      selectedCourier: { id: "ups", name: "UPS" },
      trackingResult: null,
    }),
    null
  );
  assert.equal(
    resolveHelpCourier({
      selectedCourier: { id: "ups", name: "UPS" },
      trackingResult: { success: false },
    }),
    null
  );
  assert.equal(
    resolveHelpCourier({
      selectedCourier: { id: "some-local-courier", name: "Some Local Courier" },
      trackingResult: success("some-local-courier"),
    }),
    null
  );
});

test("help courier: every detailed courier has guide + official link data", () => {
  for (const id of ["tcs", "ups", "dhl", "gls", "dpd", "royal-mail"]) {
    const courier = resolveHelpCourier({
      selectedCourier: { id, name: id },
      trackingResult: success(id),
    });
    assert.ok(courier?.officialUrl, id);
  }
});
