import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceToShow } from "../src/shared/util/scroll.js";

const SCREEN = 700;

test("something already in view doesn't scroll", () => {
  assert.equal(distanceToShow(0, 700, SCREEN), 0);
  assert.equal(distanceToShow(100, 300, SCREEN), 0);
});

test("something below scrolls up until its end shows, and something above until its start shows", () => {
  assert.equal(distanceToShow(650, 900, SCREEN), 200);
  assert.equal(distanceToShow(-300, -50, SCREEN), -300);
});

test("something taller than the screen stops at the edge that's reached first", () => {
  assert.equal(distanceToShow(100, 1000, SCREEN), 100);
  assert.equal(distanceToShow(-900, 600, SCREEN), -100);
  assert.equal(distanceToShow(-100, 800, SCREEN), 0);
});
