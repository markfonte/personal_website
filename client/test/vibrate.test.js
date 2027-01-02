import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { tick, tickAtNotches, vibrate } from "../src/shared/util/vibrate.js";

const TICK = [15, 45];
let played;
let now = 0;

beforeEach((t) => {
  played = [];
  navigator.vibrate = (pattern) => played.push(pattern);
  navigator.userActivation = { hasBeenActive: true };
  // Later than anything an earlier test played.
  now += 10000;
  t.mock.timers.enable({ apis: ["Date"], now });
});

test("nothing vibrates until someone has tapped the page", () => {
  navigator.userActivation.hasBeenActive = false;
  vibrate([100]);
  tick();
  assert.deepEqual(played, []);
  navigator.userActivation.hasBeenActive = true;
  tick();
  assert.deepEqual(played, [TICK]);
});

test("a tick waits for the end of a longer vibration, which can itself start at any time", (t) => {
  const stars = [40, 90, 40];
  tick();
  vibrate(stars);
  t.mock.timers.tick(169);
  tick();
  assert.deepEqual(played, [TICK, stars]);
  t.mock.timers.tick(1);
  tick();
  assert.deepEqual(played, [TICK, stars, TICK]);
});

test("ticks never come so fast that they blur into a buzz", (t) => {
  for (let ms = 0; ms < 600; ms += 10) {
    tick();
    t.mock.timers.tick(10);
  }
  assert.equal(played.length, 10);
});

test("something that turns clicks once at every notch, in both directions", (t) => {
  const turn = (from, to) => {
    const step = Math.sign(to - from);
    for (let angle = from; angle !== to; angle += step) {
      tickAtNotches(angle, angle + step, 15);
      t.mock.timers.tick(100);
    }
    return played.splice(0).length;
  };
  assert.equal(turn(0, 360), 24);
  assert.equal(turn(360, 0), 24);
  assert.equal(turn(210, 217), 0);
});
