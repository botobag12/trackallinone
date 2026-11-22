
import test from "node:test";
import assert from "node:assert/strict";

import {
  validateTrackingNumber,
  validateCarrierFields,
} from "../src/lib/tracking/validation.js";

test("Accepts a valid tracking number", () => {
  const result = validateTrackingNumber("123456789");

  assert.equal(result.valid, true);
  assert.equal(result.value, "123456789");
});

test("Trims whitespace from tracking numbers", () => {
  const result = validateTrackingNumber(" 123456789 ");

  assert.equal(result.valid, true);
  assert.equal(result.value, "123456789");
});

test("Rejects an empty tracking number", () => {
  const result = validateTrackingNumber(" ");

  assert.equal(result.valid, false);
  assert.equal(result.status, 400);
});

test("Rejects tracking numbers longer than 100 characters", () => {
  const result = validateTrackingNumber("1".repeat(101));

  assert.equal(result.valid, false);
  assert.match(result.message, /too long/i);
});

test("Rejects non-string tracking numbers", () => {
  const result = validateTrackingNumber(123456789);

  assert.equal(result.valid, false);
});

test("Accepts a carrier without additional requirements", () => {
  const result = validateCarrierFields({
    id: "tcs-pakistan",
    name: "TCS",
    capabilities: {
      tracking: {
        requirements: [],
      },
    },
  });

  assert.equal(result.valid, true);
});

test("Rejects a missing required postcode", () => {
  const carrier = {
    id: "gls-de",
    name: "GLS Germany",
    capabilities: {
      tracking: {
        requirements: [
          {
            field: "postcode",
            required: true,
            label: "Delivery postcode",
          },
        ],
      },
    },
  };

  const result = validateCarrierFields(carrier, {});

  assert.equal(result.valid, false);
  assert.equal(result.status, 400);
  assert.equal(result.requiredField.field, "postcode");
});

test("Accepts a valid required postcode", () => {
  const carrier = {
    id: "gls-de",
    name: "GLS Germany",
    capabilities: {
      tracking: {
        requirements: [
          {
            field: "postcode",
            required: true,
            pattern: "^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ \\-][A-Za-z0-9]+)*$",
          },
        ],
      },
    },
  };

  const result = validateCarrierFields(carrier, {
    postcode: "10115",
  });

  assert.equal(result.valid, true);
});

test("Rejects an invalid postcode", () => {
  const carrier = {
    id: "gls-de",
    name: "GLS Germany",
    capabilities: {
      tracking: {
        requirements: [
          {
            field: "postcode",
            required: true,
            pattern: "^[0-9]{5}$",
            label: "Delivery postcode",
          },
        ],
      },
    },
  };

  const result = validateCarrierFields(carrier, {
    postcode: "ABCDE",
  });

  assert.equal(result.valid, false);
  assert.match(result.message, /valid delivery postcode/i);
});

test("Accepts a carrier with no selected carrier", () => {
  const result = validateCarrierFields(null, {});

  assert.equal(result.valid, true);
});
