import { test } from "node:test";
import assert from "node:assert/strict";
import { isPageScroll } from "../src/home/useTurning.js";

test("a quick swipe up or down scrolls the page", () => {
  assert.equal(isPageScroll(4, -20, 40), true);
  assert.equal(isPageScroll(-10, 30, 100), true);
});

test("a swipe sideways turns what it started on, and so does any move after holding still", () => {
  assert.equal(isPageScroll(20, -5, 40), false);
  assert.equal(isPageScroll(0, -20, 300), false);
});
