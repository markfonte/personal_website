import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { callCar, curb, newGame, places, play } from "../src/home/robotaxiGame.js";
import { carShapes, cityShapes } from "../src/home/robotaxiModels.js";
import { aimCamera, makeCamera } from "../src/home/robotaxiScene.js";

const PHONE_CARD = 1.16;
const COMPUTER_CARD = 1.4;
const SIDEWAYS = 2.6;
const TALL = 1;

const cornersOf = (shapes) => {
  const corners = shapes.flatMap((shape) => {
    const position = shape.getAttribute("position");
    return Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i));
  });
  // Neighboring triangles share most of them.
  return [...new Map(corners.map((corner) => [corner.toArray().map((at) => at.toFixed(1)).join(), corner])).values()];
};
const city = cornersOf(cityShapes());

// How far from the middle of the frame anything gets while the city turns. The frame ends at 1.
function reach(points, aspect) {
  const camera = makeCamera();
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  const spot = new Vector3();
  const farthest = { across: 0, up: 0 };
  for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 36) {
    aimCamera(camera, angle);
    camera.updateMatrixWorld();
    for (const point of points) {
      spot.copy(point).project(camera);
      farthest.across = Math.max(farthest.across, Math.abs(spot.x));
      farthest.up = Math.max(farthest.up, Math.abs(spot.y));
    }
  }
  return farthest;
}

// Everywhere the car and the people go during a long game.
function played() {
  const car = cornersOf(carShapes()).filter(({ x, z }) => Math.hypot(x, z) > 0.9);
  const spots = new Map();
  const game = newGame({ cruising: true, onChange: () => {} });
  for (let time = 0; time < 1200; time += 0.05) {
    callCar(game, game.riders[Math.floor(time) % 3]);
    play(game, 0.05);
    const { x, z, angle } = game.car;
    spots.set([x, z, angle % (2 * Math.PI)].map((at) => at.toFixed(1)).join(), { x, z, angle });
  }
  const people = [...game.riders.map(({ lane }) => lane), ...places.map(({ lane }) => lane)].map((lane) => curb(lane));
  return [
    ...[...spots.values()].flatMap(({ x, z, angle }) =>
      car.map((corner) => corner.clone().applyAxisAngle(new Vector3(0, 1, 0), -angle).add(new Vector3(x, 0, z))),
    ),
    ...people.map(({ x, z }) => new Vector3(x, 1.6, z)),
  ];
}

test("the whole city is in view from every side", () => {
  for (const aspect of [PHONE_CARD, COMPUTER_CARD, SIDEWAYS]) {
    const { across, up } = reach(city, aspect);
    assert.ok(across < 1 && up < 1, `at ${aspect}, it gets to ${across} and ${up}`);
  }
});

test("on a phone it fills the card", () => {
  assert.ok(reach(city, PHONE_CARD).across > 0.96);
});

test("a tall screen only cuts off the corners of the lawn", () => {
  const lawn = reach(city, TALL);
  assert.ok(lawn.across > 1 && lawn.up < 1, `the lawn gets to ${lawn.across} and ${lawn.up}`);
  const { across, up } = reach(played(), TALL);
  assert.ok(across < 1 && up < 1, `the game gets to ${across} and ${up}`);
});
