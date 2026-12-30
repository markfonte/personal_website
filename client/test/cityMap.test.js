import { test } from "node:test";
import assert from "node:assert/strict";
import { airportRoute, framed, nearby, readCity, surroundings } from "../src/wedding/cityMap.js";

const square = (id, west, south) => ({
  properties: { kind: "area", id },
  geometry: {
    coordinates: [[[west, south], [west + 0.1, south], [west + 0.1, south + 0.1], [west, south + 0.1], [west, south]]],
  },
});
const city = readCity({
  features: [
    square("old-town", 10, 50),
    square("harbor", 10.3, 50),
    { properties: { kind: "terminal", name: "ABC" }, geometry: { coordinates: [10.8, 50.05] } },
    { properties: { kind: "street" }, geometry: { coordinates: [[10, 50], [11, 51]] } },
  ],
});

test("the areas and the airport come from the map file", () => {
  assert.deepEqual(Object.keys(city.areas), ["old-town", "harbor"]);
  assert.deepEqual(city.areas["old-town"].bounds, [[10, 50], [10.1, 50.1]]);
  assert.deepEqual(city.airport, [10.8, 50.05]);
  assert.equal(city.airportName, "ABC");
});

test("nearby finds what's in an area or up to a mile away, even without its exact place", () => {
  const places = [
    { title: "inside", place: [10.05, 50.05] },
    { title: "close", place: [10.11, 50.05] },
    { title: "far", place: [10.2, 50.05] },
    { title: "private address", area: "old-town" },
    { title: "nowhere" },
  ];
  assert.deepEqual(nearby(city, "old-town", places).map(({ title }) => title), ["inside", "close", "private address"]);
  assert.deepEqual(nearby(city, undefined, places), []);
  // While the map loads, and when there is none.
  assert.deepEqual(nearby(undefined, "old-town", places), []);
  assert.deepEqual(nearby(null, "old-town", places), []);
});

test("a place shows in the middle, with more than a mile around it", () => {
  const [west, east, south, north] = surroundings([10.25, 50.05]);
  assert.ok(west[0] < 10.23 && south[1] < 50.03, `${west} ${south}`);
  assert.ok(Math.abs(west[0] + east[0] - 2 * 10.25) < 1e-9 && Math.abs(south[1] + north[1] - 2 * 50.05) < 1e-9);
  assert.deepEqual([west[1], east[1], south[0], north[0]], [50.05, 50.05, 10.25, 10.25]);
});

test("the route runs from the airport to the middle of an area, and arrives at its edge", () => {
  const { path, arrival } = airportRoute(city, city.areas.harbor);
  assert.deepEqual(path[0], city.airport);
  path.at(-1).forEach((value, axis) => assert.ok(Math.abs(value - [10.35, 50.05][axis]) < 1e-9));
  assert.ok(path[arrival][0] <= 10.4 && path[arrival - 1][0] > 10.4);
});

// Where the map draws a place, from its tilt, its turn and how far its camera is.
function onScreen([lng, lat], { center, zoom, pitch, bearing }, width, height) {
  const radians = Math.PI / 180;
  const flat = ([x, y]) => [(x + 180) / 360, (1 - Math.asinh(Math.tan(y * radians)) / Math.PI) / 2];
  const [from, to] = [flat(center), flat([lng, lat])];
  const [east, south] = [0, 1].map((axis) => (to[axis] - from[axis]) * 512 * 2 ** zoom);
  const [cos, sin] = [Math.cos(bearing * radians), Math.sin(bearing * radians)];
  const [across, down] = [east * cos + south * sin, south * cos - east * sin];
  const distance = 1.5 * height;
  const shrink = distance / (distance - down * Math.sin(pitch * radians));
  return [width / 2 + across * shrink, height / 2 + down * Math.cos(pitch * radians) * shrink];
}

test("the camera fits every place inside the margins, however it's turned and tilted", () => {
  const places = [...city.areas["old-town"].outline, ...city.areas.harbor.outline, city.airport];
  const margin = { top: 80, bottom: 40, side: 14 };
  for (const [width, height] of [[340, 420], [860, 480]]) {
    for (const [pitch, bearing] of [[0, 0], [38, 15], [55, -40]]) {
      const camera = framed(places, { pitch, bearing, margin }, width, height);
      const points = places.map((place) => onScreen(place, camera, width, height));
      const [left, top] = [0, 1].map((axis) => Math.min(...points.map((point) => point[axis])));
      const [right, bottom] = [0, 1].map((axis) => Math.max(...points.map((point) => point[axis])));
      const spare = [left - margin.side, top - margin.top, width - margin.side - right, height - margin.bottom - bottom];
      assert.ok(spare.every((space) => space > -1), `${width} ${pitch} ${bearing}: ${spare}`);
      // It touches the margins in at least one direction, so it's about as close as it can be.
      assert.ok(spare[0] + spare[2] < 4 || spare[1] + spare[3] < 4, `${width} ${pitch} ${bearing}: ${spare}`);
    }
  }
});
