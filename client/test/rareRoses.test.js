import { test } from "node:test";
import assert from "node:assert/strict";
import { RED_ROSE, growRose } from "../src/wedding/rareRoses.js";

test("about 1 rose in 200 is gold and worth 50, 1 in 50 is blue and worth 10, and the rest are red", (t) => {
  let roll;
  t.mock.method(Math, "random", () => roll);
  const worth = (value) => {
    roll = value;
    return growRose().worth;
  };
  assert.deepEqual([0, 0.0049].map(worth), [50, 50]);
  assert.deepEqual([0.0051, 0.0199].map(worth), [10, 10]);
  assert.deepEqual([0.0201, 0.9999].map(worth), [1, 1]);
  assert.equal(growRose(), RED_ROSE);
});
