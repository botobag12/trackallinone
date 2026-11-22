import test from "node:test";
import assert from "node:assert/strict";

import { normalizeTrackingResult } from "../src/lib/tracking/normalize.js";

const mockResponse = {
  carrier: "TCS",
  source: "tcs-pakistan",
  result: {
    canonical_tracking_number: "123456789",
    status: "in_transit",
    current_stage: "In Transit",
    last_status_text: "Shipment is moving",
    last_update: "2026-11-20T10:00:00Z",
    expected_delivery: null,
    destination_country: "PK",
    events: [
      {
        instant: "2026-11-20T10:00:00Z",
        stage: "In Transit",
        location: "Lahore",
        description: "Shipment is moving",
      },
    ],
  },
};

test("Normalizes a successful tracking response", () => {
  const result = normalizeTrackingResult(
    mockResponse,
    "123456789"
  );

  assert.equal(result.success, true);
  assert.equal(result.carrier, "TCS");
  assert.equal(result.trackingNumber, "123456789");
  assert.equal(result.status, "in_transit");
});

test("Normalizes tracking event history", () => {
  const result = normalizeTrackingResult(
    mockResponse,
    "123456789"
  );

  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].location, "Lahore");
  assert.equal(result.events[0].status, "In Transit");
});

test("Handles missing optional fields", () => {
  const response = {
    carrier: "TCS",
    result: {
      status: "unknown",
      events: [],
    },
  };

  const result = normalizeTrackingResult(
    response,
    "123456789"
  );

  assert.equal(result.source, null);
  assert.equal(result.lastUpdate, null);
  assert.equal(result.expectedDelivery, null);
  assert.equal(result.events.length, 0);
});

test("Identifies delivered shipments", () => {
  const response = {
    carrier: "TCS",
    result: {
      status: "delivered",
      events: [],
    },
  };

  const result = normalizeTrackingResult(
    response,
    "123456789"
  );

  assert.equal(result.delivered, true);
});

test("Rejects a missing tracking result", () => {
  assert.throws(
    () => normalizeTrackingResult({}, "123456789"),
    /tracking result is missing/i
  );
});

test("Rejects an invalid response", () => {
  assert.throws(
    () => normalizeTrackingResult(null, "123456789"),
    /invalid tracking response/i
  );
});