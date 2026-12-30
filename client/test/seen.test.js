import { test } from "node:test";
import assert from "node:assert/strict";
import { lastSeen } from "../src/wedding/seen.js";

test("what a guest last looked at is read back from the cookie the API set", () => {
  globalThis.document = { cookie: "wedding_seen_places-1=Zoo; wedding_seen_faqs=RSVP%20%26%20more" };
  assert.equal(lastSeen("faqs"), "RSVP & more");
  assert.equal(lastSeen("places-1"), "Zoo");
  assert.equal(lastSeen("places-0"), "");
  assert.equal(lastSeen("schedule"), "");
});
