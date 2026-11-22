
import test from "node:test";
import assert from "node:assert/strict";

import { detectShipmentCarrier } from "../src/lib/tracking/scraper.js";

test("UPS tracking number is detected correctly", () => {
  const result = detectShipmentCarrier("1Z999AA10123456784");

  assert.equal(result.carrier, "ups");
  assert.equal(result.confidence, "high");
});

test("USPS tracking number includes USPS as a candidate", () => {
  const result = detectShipmentCarrier(
    "9400111899223856928499"
  );

  assert.ok(result.candidates.includes("usps"));
});

test("FedEx tracking number includes FedEx as a candidate", () => {
  const result = detectShipmentCarrier("123456789012");

  assert.ok(result.candidates.includes("fedex"));
});

test("Detection returns a structured result", () => {
  const result = detectShipmentCarrier("SF1234567890123");

  assert.equal(typeof result, "object");
  assert.ok(Array.isArray(result.candidates));
  assert.equal(typeof result.confidence, "string");
  assert.equal(typeof result.trackingNumber, "string");
});

test("Empty tracking number is rejected", () => {
  assert.throws(
    () => detectShipmentCarrier(""),
    /tracking input is required/i
  );
});
