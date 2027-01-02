import { test } from "node:test";
import assert from "node:assert/strict";
import { arrange, boxAround, listSpots, nameSpots, pinSpots, routeSpots } from "../src/wedding/mapSigns.js";

const frame = { x: 0, y: 0, width: 400, height: 400 };
const text = { width: 60, height: 30 };
const pin = (id, x, y) => ({ id, spots: pinSpots({ x, y }, text) });
const circle = (x, y, radius) => Array.from({ length: 48 }, (_, step) => (
  { x: x + radius * Math.sin((step * Math.PI) / 24), y: y - radius * Math.cos((step * Math.PI) / 24) }
));
// A name for a round area.
const name = (id, x, y, radius, extra) => (
  { id, spots: nameSpots({ x, y }, circle(x, y, radius), { width: 100, height: 25 }, frame), ...extra }
);

test("a box goes around an outline's outermost points", () => {
  const outline = [{ x: 40, y: 20 }, { x: 90, y: 60 }, { x: 50, y: 80 }, { x: 10, y: 50 }];
  assert.deepEqual(boxAround(outline), { x: 10, y: 20, width: 80, height: 60 });
  assert.deepEqual(boxAround(outline, 8), { x: 2, y: 12, width: 96, height: 76 });
});

test("a pin with room around it has a short stem and its text on the right", () => {
  const { dinner } = arrange({ signs: [pin("dinner", 200, 200)], fixed: [], frame });
  assert.deepEqual([dinner.lift, dinner.side, dinner.crowded], [12, "right", false]);
});

test("a bigger head moves its text further out", () => {
  const [small, big] = [undefined, 48].map((head) => pinSpots({ x: 200, y: 200 }, text, head)[0].boxes);
  assert.deepEqual([small[0].width, big[0].width], [34, 48]);
  assert.equal(big[1].x - small[1].x, 7);
  // Both stand on the same spot.
  assert.equal(big[0].y + big[0].height, small[0].y + small[0].height);
});

test("text stays inside the map", () => {
  assert.equal(arrange({ signs: [pin("dinner", 380, 200)], fixed: [], frame }).dinner.side, "left");
});

test("signs in the same place make room for each other", () => {
  const signs = [pin("dinner", 200, 200), pin("drinks", 208, 200), name("harbor", 200, 200, 20)];
  const layout = arrange({ signs, fixed: [], frame });
  assert.equal(layout.harbor.crowded, false);
  assert.notDeepEqual([layout.dinner.lift, layout.dinner.side], [layout.drinks.lift, layout.drinks.side]);
});

test("a name goes inside its area, near the top, or against it when it's too small", () => {
  const { big, small } = arrange({ signs: [name("big", 120, 120, 100), name("small", 300, 300, 20)], fixed: [], frame });
  assert.equal(big.offset[0], 0);
  assert.ok(big.offset[1] < -50 && big.offset[1] > -100, `${big.offset}`);
  const [box] = small.boxes;
  const nearest = [
    Math.max(box.x - 300, 300 - box.x - box.width, 0),
    Math.max(box.y - 300, 300 - box.y - box.height, 0),
  ];
  assert.ok(Math.hypot(...nearest) > 18 && Math.hypot(...nearest) < 30, `${nearest}`);
});

test("a name goes inside the part of its area that shows", () => {
  const { harbor } = arrange({ signs: [name("harbor", 430, 200, 150)], fixed: [], frame });
  // The middle of what's left between the circle's edge at 280 and the map's edge at 400.
  assert.ok(Math.abs(430 + harbor.offset[0] - 340) < 1 && !harbor.crowded, `${harbor.offset}`);
  // An area that's completely off the map still has a spot, but it's crowded.
  assert.equal(arrange({ signs: [name("harbor", 900, 200, 150)], fixed: [], frame }).harbor.crowded, true);
});

test("a name's round ends can touch the outline of a narrow area", () => {
  const { harbor } = arrange({ signs: [name("harbor", 200, 200, 46)], fixed: [], frame });
  assert.ok(Math.hypot(...harbor.offset) < 46, `${harbor.offset}`);
});

test("a name keeps off the other areas", () => {
  const above = { x: 100, y: 80, width: 200, height: 100 };
  assert.ok(arrange({ signs: [name("harbor", 200, 200, 20, { avoid: [above] })], fixed: [], frame }).harbor.offset[1] > 0);
});

test("a name that only fits on another area is crowded", () => {
  const nameWith = (avoid) => arrange({ signs: [name("harbor", 200, 200, 20, { avoid })], fixed: [], frame }).harbor;
  assert.equal(nameWith([frame]).crowded, true);
  assert.equal(nameWith([]).crowded, false);
});

test("an optional sign works around the others, and is crowded when nothing is free", () => {
  const spots = [{ cost: 0, boxes: [{ x: 210, y: 120, width: 60, height: 30 }] }, { cost: 500, boxes: [{ ...frame, height: 20 }] }];
  const layoutWith = (rank, fixed) => arrange({ signs: [{ id: "time", spots, rank }, pin("dinner", 200, 164)], fixed, frame });
  assert.notDeepEqual([layoutWith(0, []).dinner.lift, layoutWith(0, []).dinner.side], [12, "right"]);
  const { time, dinner } = layoutWith(1, []);
  assert.deepEqual([dinner.lift, dinner.side], [12, "right"]);
  assert.deepEqual([time.cost, time.crowded], [500, false]);
  assert.equal(layoutWith(1, [frame]).time.crowded, true);
});

test("the more important of two optional signs keeps a spot that both want", () => {
  const spots = [{ cost: 0, boxes: [{ x: 100, y: 100, width: 60, height: 30 }] }];
  for (const [first, second] of [[1, 2], [2, 1]]) {
    const { a, b } = arrange({ signs: [{ id: "a", spots, rank: first }, { id: "b", spots, rank: second }], fixed: [], frame });
    assert.deepEqual([a.crowded, b.crowded], [first === 2, second === 2]);
  }
});

test("a sign that's left out doesn't block the others", () => {
  const spot = (x, width) => ({ cost: 0, boxes: [{ x, y: 100, width, height: 30 }] });
  const signs = [{ id: "hidden", spots: [spot(100, 100)], rank: 1 }, { id: "shown", spots: [spot(160, 60)], rank: 1 }];
  const layout = arrange({ signs, fixed: [{ x: 90, y: 100, width: 40, height: 30 }], frame });
  assert.deepEqual([layout.hidden.crowded, layout.shown.crowded], [true, false]);
});

test("a travel time sits on its line just outside the area, or inside when there's no room", () => {
  const points = Array.from({ length: 11 }, (_, step) => ({ x: 390 - step * 30, y: 200 }));
  const time = (fixed) => {
    const spots = routeSpots(points, 6, { width: 40, height: 20 });
    const { index, offset } = arrange({ signs: [{ id: "time", spots }], fixed, frame }).time;
    return { index, down: offset[1] };
  };
  assert.deepEqual(time([]), { index: 5, down: 0 });
  assert.deepEqual(time([{ x: 215, y: 0, width: 185, height: 400 }]), { index: 7, down: 0 });
  // It moves off the line when the whole line is taken.
  assert.deepEqual(time([{ x: 0, y: 200, width: 400, height: 5 }]), { index: 5, down: -16 });
});

test("a list moves off what's in the middle of its area, but stays inside it", () => {
  const offset = (radius, fixed) => {
    const spots = listSpots({ x: 200, y: 200 }, circle(200, 200, radius), { width: 80, height: 40 });
    return arrange({ signs: [{ id: "house", spots }], fixed, frame }).house.offset;
  };
  const heart = { x: 190, y: 175, width: 20, height: 20 };
  assert.deepEqual(offset(100, []), [0, 0]);
  assert.deepEqual(offset(100, [heart]), [0, 20]);
  assert.deepEqual(offset(52, [heart]), [0, 0]);
  // An area smaller than the list can't hold it, but it covers as much of the area as it can.
  assert.deepEqual(offset(10, []), [0, 0]);
  assert.deepEqual(offset(30, [{ x: 180, y: 180, width: 40, height: 15 }]), [0, 0]);
});
