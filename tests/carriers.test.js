
import test from "node:test";
import assert from "node:assert/strict";

import { SELECTABLE_CARRIERS } from "universal-parcel-scraper";

test("Carrier catalog is available", () => {
  assert.ok(Array.isArray(SELECTABLE_CARRIERS));
  assert.ok(SELECTABLE_CARRIERS.length > 0);
});

test("Selectable carriers have unique IDs", () => {
  const carriers = SELECTABLE_CARRIERS.filter(
    (carrier) => carrier.capabilities?.selectable === true
  );

  const ids = carriers.map((carrier) => carrier.id);

  assert.ok(carriers.length > 0);
  assert.equal(new Set(ids).size, ids.length);
});

test("TCS Pakistan exists and is selectable", () => {
  const tcs = SELECTABLE_CARRIERS.find(
    (carrier) => carrier.id === "tcs-pakistan"
  );

  assert.ok(tcs, "TCS Pakistan should exist in the catalog");
  assert.equal(tcs.capabilities?.selectable, true);
});

test("Selectable carriers have valid metadata", () => {
  const carriers = SELECTABLE_CARRIERS.filter(
    (carrier) => carrier.capabilities?.selectable === true
  );

  for (const carrier of carriers) {
    assert.equal(typeof carrier.id, "string");
    assert.ok(carrier.id.length > 0);

    assert.equal(typeof carrier.name, "string");
    assert.ok(carrier.name.length > 0);

    assert.ok(Array.isArray(carrier.aliases));
    assert.ok(Array.isArray(carrier.countries));
    assert.ok(
      Array.isArray(carrier.capabilities?.tracking?.requirements)
    );
  }
});
