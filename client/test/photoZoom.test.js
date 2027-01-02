import { test } from "node:test";
import assert from "node:assert/strict";
import { WHOLE, follow, withinEdges } from "../src/shared/photoZoom.js";

const screen = { width: 400, height: 600 };
const wide = { width: 400, height: 300 };

test("what's under the fingers stays under them while they zoom and move", () => {
  const from = { x: 50, y: -30, spread: 100 };
  const to = { x: 70, y: -10, spread: 200 };
  const view = follow({ zoom: 1.5, x: 10, y: 20 }, from, to);
  assert.equal(view.zoom, 3);
  // The same spot of the photo, before and after.
  assert.deepEqual([(50 - 10) / 1.5, (-30 - 20) / 1.5], [(70 - view.x) / 3, (-10 - view.y) / 3]);
});

test("one finger moves a zoomed photo without zooming it", () => {
  const view = follow({ zoom: 2, x: 5, y: 5 }, { x: 0, y: 0, spread: 1 }, { x: 30, y: -40, spread: 1 });
  assert.deepEqual(view, { zoom: 2, x: 35, y: -35 });
});

test("a photo never gets smaller than the whole one, or too big to make out", () => {
  const zoomFor = (spread) => follow(WHOLE, { x: 0, y: 0, spread: 100 }, { x: 0, y: 0, spread }).zoom;
  assert.deepEqual([zoomFor(20), zoomFor(150), zoomFor(5000)], [1, 1.5, 4]);
});

test("a zoomed photo stops at its edges, and stays centered where it's smaller than the screen", () => {
  // At twice the size it's 800 by 600, so it only has room to move sideways.
  assert.deepEqual(withinEdges({ zoom: 2, x: 500, y: 90 }, wide, screen), { zoom: 2, x: 200, y: 0 });
  assert.deepEqual(withinEdges({ zoom: 4, x: -50, y: -900 }, wide, screen), { zoom: 4, x: -50, y: -300 });
  assert.deepEqual(withinEdges({ zoom: 1, x: 40, y: 40 }, wide, screen), WHOLE);
});
