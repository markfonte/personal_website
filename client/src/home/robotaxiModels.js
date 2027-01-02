import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CubicInterpolant,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js";
import { BLOCK, CROSSWALK, PITCH, places } from "./robotaxiGame.js";

export const SIDEWALK = 0.12;
export const QUARTER = Math.PI / 2;
// The places are drawn for a block of 3.6.
const SCALE = BLOCK / 3.6;
// From the middle of the city to where the streets and the grass end.
const STREETS = PITCH + 0.35;
export const EDGE = STREETS + 0.65;

const MAIZE = "#ffcb05";
const GRASS = "#8fca7c";
const DARK = "#2b3440";
const STEEL = "#d5dce2";
const LIGHT_GREEN = "#7cc07a";
const GOLD = "#d0b27c";
const LIGHT_GOLD = "#e2cda3";
const BLACK = "#171b20";

// A box with rounded corners and soft edges, standing on the ground.
function slab(width, height, depth, radius = 0.1, edge = 0.03) {
  const [x, z] = [width / 2 - radius, depth / 2 - radius];
  const outline = new Shape()
    .absarc(x, z, radius, 0, QUARTER)
    .absarc(-x, z, radius, QUARTER, 2 * QUARTER)
    .absarc(-x, -z, radius, 2 * QUARTER, 3 * QUARTER)
    .absarc(x, -z, radius, 3 * QUARTER, 4 * QUARTER);
  return new ExtrudeGeometry(outline, {
    depth: height - 2 * edge,
    bevelSize: edge,
    bevelOffset: -edge,
    bevelThickness: edge,
    bevelSegments: 2,
    curveSegments: Math.ceil(3 + 8 * radius),
  })
    .rotateX(-QUARTER)
    .translate(0, edge, 0);
}

const box = (width, height, depth) => new BoxGeometry(width, height, depth).translate(0, height / 2, 0);
const rod = (radius, length) => new CylinderGeometry(radius, radius, length, 20);
const ballOf = (radius) => new SphereGeometry(radius, 14, 10);

// Colors a shape, turns it and puts it in place. Painted shapes can be joined into one, which is much quicker to draw.
function paint(geometry, color, x = 0, y = 0, z = 0, turn = 0) {
  const shape = geometry.index ? geometry.toNonIndexed() : geometry;
  shape.deleteAttribute("uv");
  const { r, g, b } = new Color(color);
  const { count } = shape.getAttribute("position");
  shape.setAttribute("color", new Float32BufferAttribute(Array(count).fill([r, g, b]).flat(), 3));
  return shape.rotateY(turn).translate(x, y, z);
}

// Paints something that lights up at night.
function light(...args) {
  const shape = paint(...args);
  shape.userData.lightsUp = true;
  return shape;
}

const tree = (x, z, size, color = "#5fae6b") => [
  paint(rod(0.05 * size, 0.5 * size), "#8a6246", x, 0.25 * size, z),
  paint(new IcosahedronGeometry(0.36 * size, 2).scale(1, 1.15, 1), color, x, 0.78 * size, z),
];

// Every place is drawn around its own middle, facing the front.
function gym() {
  const plate = (radius, x) => paint(rod(radius, 0.15).rotateZ(QUARTER), DARK, x, 2.02, -0.15);
  return [
    paint(slab(2.6, 1.3, 1.9), "#e8674f", 0, 0, -0.15),
    paint(slab(2.72, 0.12, 2.02), "#b9452f", 0, 1.3, -0.15),
    light(slab(2.2, 0.5, 0.06, 0.02, 0.01), "#a8d4e8", 0, 0.58, 0.79),
    paint(slab(0.5, 0.85, 0.08, 0.02, 0.01), "#7c2d20", 0, 0, 0.81),
    paint(rod(0.05, 2.8).rotateZ(QUARTER), STEEL, 0, 2.02, -0.15),
    ...[-1, 1].flatMap((side) => [
      plate(0.52, side * 0.88),
      plate(0.4, side * 1.04),
      paint(slab(0.1, 0.62, 0.3, 0.02, 0.01), "#8a94a0", side * 0.5, 1.4, -0.15),
    ]),
    ...tree(-1.4, 1.25, 0.8),
    ...tree(1.4, 1.25, 0.8, LIGHT_GREEN),
  ];
}

const HOOP = { y: 0.98, z: -0.99 };

function court() {
  const line = (width, depth, x, z) => paint(box(width, 0.012, depth), "#ffffff", x, 0.05, z);
  const curve = (radius, arc, z, turn) =>
    paint(new TorusGeometry(radius, 0.018, 4, 28, arc).rotateX(QUARTER), "#ffffff", 0, 0.05, z, turn);
  return [
    paint(slab(3.3, 0.03, 3.3, 0.3, 0.01), GRASS),
    paint(slab(1.9, 0.05, 2.7, 0.08, 0.01), "#2e5d9f"),
    line(1.7, 0.03, 0, 0),
    curve(0.26, 4 * QUARTER, 0, 0),
    ...[-1, 1].flatMap((side) => [
      line(0.03, 2.48, side * 0.85, 0),
      line(1.7, 0.03, 0, side * 1.23),
      paint(box(0.52, 0.01, 0.44), MAIZE, 0, 0.05, side),
      curve(0.66, 2 * QUARTER, side * 1.2, (1 + side) * QUARTER),
      paint(rod(0.035, 1.15), "#4a5460", 0, 0.57, side * 1.25),
      paint(slab(0.62, 0.42, 0.04, 0.015, 0.01), "#ffffff", 0, 0.88, side * 1.16),
      paint(new TorusGeometry(0.13, 0.022, 6, 18).rotateX(QUARTER), "#f26a2e", 0, HOOP.y, side * HOOP.z),
      paint(slab(0.24, 0.16, 0.75, 0.04, 0.02), "#c08a5a", 1.3, 0.03, side * 0.85),
      ...tree(-1.3, side * 1.3, 0.8, side > 0 ? LIGHT_GREEN : undefined),
    ]),
  ];
}

// Follows a shot, the fall through the hoop and the bounces back. `time` goes from 0 to 1.
export function shotAt(time) {
  const start = { y: 0.42, z: 0.3 };
  if (time < 0.4) {
    const part = time / 0.4;
    return {
      y: start.y + (HOOP.y - start.y) * part + 3.2 * part * (1 - part),
      z: start.z + (HOOP.z - start.z) * part,
    };
  }
  if (time < 0.5) {
    return { y: HOOP.y - (HOOP.y - 0.15) * ((time - 0.4) / 0.1) ** 2, z: HOOP.z };
  }
  const part = (time - 0.5) / 0.5;
  return { y: 0.15 + 0.27 * Math.abs(Math.sin(part * 2.5 * Math.PI)), z: HOOP.z + (start.z - HOOP.z) * part };
}

function library() {
  const books = [
    ["#c8453b", 2.6, 2.05, 0.04],
    ["#2a9d8f", 2.4, 1.85, -0.14],
    ["#f0b03f", 2.45, 1.75, 0.1],
    ["#3d5fb0", 2.1, 1.6, -0.2],
  ];
  return [
    ...books.flatMap(([cover, width, depth, turn], i) => {
      const y = i * 0.58;
      return [
        paint(slab(width, 0.08, depth, 0.05), cover, 0, y, -0.1, turn),
        paint(slab(width, 0.08, depth, 0.05), cover, 0, y + 0.5, -0.1, turn),
        paint(slab(0.1, 0.56, depth, 0.04).translate(0.05 - width / 2, 0, 0), cover, 0, y + 0.01, -0.1, turn),
        light(slab(width - 0.16, 0.44, depth - 0.14, 0.03).translate(0.02, 0, 0), "#fff3d9", 0, y + 0.07, -0.1, turn),
      ];
    }),
    paint(slab(0.4, 0.44, 0.1, 0.02, 0.01), "#7a4a2c", 0.2, 0.07, 0.84),
    ...tree(-1.4, 1.3, 0.75, LIGHT_GREEN),
    ...tree(1.45, -1.3, 0.9),
  ];
}

// Two paths cross in the middle, and the clock tower stands at the end of one.
function campus() {
  const tower = [-0.98, -0.98];
  const onFace = (geometry, x, y, side) => [geometry.translate(x, 0, 0.49), DARK, tower[0], y, tower[1], side * QUARTER];
  return [
    paint(slab(3.3, 0.03, 3.3, 0.3, 0.01), GRASS),
    ...[-1, 1].map((side) => paint(box(4, 0.02, 0.34), "#efe2c6", 0, 0.025, 0, (side * QUARTER) / 2)),
    paint(rod(0.36, 0.04), MAIZE, 0, 0.045, 0),
    paint(slab(0.9, 3, 0.9, 0.06), "#ead9bb", tower[0], 0, tower[1]),
    paint(slab(1.02, 0.12, 1.02, 0.06), "#cdb892", tower[0], 3, tower[1]),
    light(slab(0.66, 0.42, 0.66, 0.04), "#fff3d9", tower[0], 3.1, tower[1]),
    paint(new ConeGeometry(0.72, 0.7, 4).rotateY(QUARTER / 2), "#3f7f78", tower[0], 3.85, tower[1]),
    ...[0, 1, 2, 3].flatMap((side) => [
      light(rod(0.28, 0.05).rotateX(QUARTER).translate(0, 0, 0.46), "#fffaf0", tower[0], 2.5, tower[1], side * QUARTER),
      paint(...onFace(box(0.035, 0.2, 0.02), 0, 2.5, side)),
      paint(...onFace(box(0.15, 0.035, 0.02), 0.07, 2.48, side)),
    ]),
    ...tree(-0.6, 1.25, 0.85),
    ...tree(0.75, 1.3, 0.75, LIGHT_GREEN),
    ...tree(1.2, -0.75, 0.7, LIGHT_GREEN),
  ];
}

const models = { gym, court, library, campus };

// Goes from a drawing of a place to its spot in the city.
export const spotOf = ({ x, z }) =>
  new Matrix4().makeScale(SCALE, SCALE, SCALE).setPosition((x * PITCH) / 2, SIDEWALK, (z * PITCH) / 2);

export const lampSpots = places.flatMap(({ x, z }) =>
  [-1, 1].map((side) => {
    const corner = BLOCK / 2 - 0.25;
    return { x: (x * PITCH) / 2 - side * corner, z: (z * PITCH) / 2 + side * corner };
  }),
);

export function cityShapes() {
  const edge = EDGE - 0.33;
  return [
    paint(slab(2 * EDGE, 0.5, 2 * EDGE, 1.5, 0.08), GRASS, 0, -0.55),
    paint(slab(2 * EDGE - 0.3, 0.4, 2 * EDGE - 0.3, 1.4, 0.15), "#b98d63", 0, -0.9),
    paint(slab(2 * STREETS, 0.1, 2 * STREETS, 1, 0.02), "#66717e", 0, -0.1),
    ...[0, 1, 2, 3].flatMap((side) => {
      const turn = side * QUARTER;
      return [
        // Dashes down the middle of the street, and a place to walk across it.
        ...[0, 1, 2, 3].map((i) => paint(box(0.45, 0.012, 0.05).translate(2.15 + i * 0.85, 0, 0), "#f3efe2", 0, 0, 0, turn)),
        ...[-2, -1, 0, 1, 2].map((i) =>
          paint(box(0.42, 0.012, 0.18).translate(CROSSWALK, 0, i * 0.38), "#f3efe2", 0, 0, 0, turn),
        ),
        ...[
          ...tree(-3.4, edge, 0.65),
          ...tree(0.4, edge, 0.55, LIGHT_GREEN),
          ...tree(4.1, edge, 0.7),
        ].map((shape) => shape.rotateY(turn)),
      ];
    }),
    ...places.flatMap((place) => [
      paint(slab(BLOCK, SIDEWALK, BLOCK, 0.45), "#e2e6ea", (place.x * PITCH) / 2, 0, (place.z * PITCH) / 2),
      ...models[place.id]().map((shape) => shape.applyMatrix4(spotOf(place))),
    ]),
    ...lampSpots.flatMap(({ x, z }) => [
      paint(rod(0.03, 1.3), "#4a5460", x, 0.65 + SIDEWALK, z),
      light(ballOf(0.1), "#fff6df", x, 1.34 + SIDEWALK, z),
    ]),
  ];
}

// Facing along x.
export const duckShapes = (color) => [
  paint(ballOf(0.25).scale(1.25, 0.85, 0.95), color, 0, 0.22),
  paint(new ConeGeometry(0.13, 0.3, 10).rotateZ(QUARTER * 0.7), color, -0.27, 0.32),
  paint(ballOf(0.16), color, 0.2, 0.52),
  paint(ballOf(0.08).scale(1.5, 0.45, 1), "#f08a24", 0.38, 0.5),
  ...[-1, 1].map((side) => paint(ballOf(0.03), BLACK, 0.3, 0.57, side * 0.1)),
];

// A smooth skin stretched over arches, from front to back. Each arch is [x, half its width, bottom, top], and can be cut
// down to a part of itself, which goes from 0 at the bottom right over the top to 1 at the bottom left.
function skin(arches, grow = 0) {
  const between = new CubicInterpolant(
    arches.map((_, i) => i / (arches.length - 1)),
    arches.flatMap(([x, half, bottom, top, from = 0, to = 1]) => [x, half + grow, bottom, top + grow, from, to]),
    6,
  );
  // A bit squarer than a circle.
  const bend = (value) => Math.sign(value) * Math.abs(value) ** 0.62;
  return new ParametricGeometry(
    (around, along, point) => {
      const [x, half, bottom, top, from, to] = between.evaluate(along);
      const angle = (from + (to - from) * around) * 2 * QUARTER;
      point.set(x, bottom + (top - bottom) * bend(Math.sin(angle)), half * bend(Math.cos(angle)));
    },
    24,
    6 * (arches.length - 1),
  );
}

const cut = (arches, from, to) => arches.map((arch) => [...arch, from, to]);

// A Cybercab, facing along x.
const BODY = [
  [1.15, 0, 0.25, 0.39],
  [1.13, 0.3, 0.25, 0.43],
  [1.04, 0.47, 0.24, 0.5],
  [0.84, 0.53, 0.22, 0.57],
  [0.45, 0.535, 0.2, 0.62],
  [0, 0.53, 0.2, 0.63],
  [-0.45, 0.535, 0.2, 0.65],
  [-0.85, 0.54, 0.22, 0.655],
  [-1.08, 0.51, 0.28, 0.635],
  [-1.14, 0.46, 0.3, 0.6],
  [-1.15, 0, 0.3, 0.58],
];
const CABIN = [
  [0.64, 0.38, 0.5, 0.57],
  [0.45, 0.42, 0.5, 0.69],
  [0.24, 0.435, 0.5, 0.81],
  [0.02, 0.44, 0.5, 0.895],
  [-0.2, 0.44, 0.5, 0.915],
  [-0.45, 0.44, 0.5, 0.87],
  [-0.7, 0.445, 0.5, 0.785],
  [-0.92, 0.45, 0.5, 0.695],
  [-1.12, 0.4, 0.45, 0.58],
];
const shorter = ([x, ...arch]) => [x * 0.84 + 0.02, ...arch];
const DOOR = BODY.slice(4, 7).map(shorter);
const WINDOW = CABIN.slice(1, 6).map(shorter);

export function carShapes() {
  const roof = [0.23, 0.23, 0.19, 0.07, 0, 0].map((edge, i) => [...CABIN[i + 3], edge, 1 - edge]);
  const floor = CABIN.map(([x, half, bottom, top]) => [x, half, bottom, Math.min(top, 0.67)]);
  return [
    paint(slab(2.16, 0.24, 0.98, 0.36, 0.03), BLACK, 0, 0.07),
    paint(skin(BODY), GOLD),
    paint(skin(floor, -0.01), BLACK),
    paint(skin(roof, 0.014), GOLD),
    light(new TorusGeometry(0.5, 0.02, 8, 32, 2 * QUARTER).rotateX(QUARTER).rotateY(QUARTER).scale(0.5, 1, 1), "#ffffff", 0.895, 0.43),
    paint(rod(0.024, 0.84).rotateX(QUARTER), "#ff3b21", -1.14, 0.53),
    // The front pillars, and the openings behind the doors.
    ...[[0.23, 0.275], [0.725, 0.77]].map((edges) => paint(skin(cut(CABIN.slice(0, 4), ...edges), 0.014), GOLD)),
    ...[[0.03, 0.32], [0.68, 0.97]].map((edges) => paint(skin(cut(DOOR, ...edges), 0.004), BLACK)),
    ...[-1, 1].flatMap((side) =>
      [-0.75, 0.72].flatMap((x) => [
        paint(rod(0.25, 0.1).rotateX(QUARTER), BLACK, x, 0.25, side * 0.5),
        paint(rod(0.205, 0.1).rotateX(QUARTER), LIGHT_GOLD, x, 0.25, side * 0.507),
        paint(rod(0.125, 0.1).rotateX(QUARTER), GOLD, x, 0.25, side * 0.511),
      ]),
    ),
  ];
}

// The right door is gold outside and black inside. It's drawn around its hinge, and so is its window.
export const HINGE = { x: 0.4, y: 0.6, z: 0.45 };
const fromHinge = (shape) => shape.translate(-HINGE.x, -HINGE.y, -HINGE.z);
export const doorShapes = () =>
  [
    paint(skin(cut(DOOR, 0.02, 0.33), 0.012), GOLD),
    paint(skin(cut(DOOR, 0.33, 0.02), 0.008), BLACK),
  ].map(fromHinge);
export const doorWindow = () => fromHinge(skin(cut(WINDOW, 0, 0.23), 0.01));
export const carWindows = () => skin(CABIN);
