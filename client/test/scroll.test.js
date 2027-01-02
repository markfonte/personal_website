import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceToShow, followScroll, isOnScreen } from "../src/shared/util/scroll.js";

const SCREEN = 700;
const END = 2000;
const movesUp = (...stops) => stops.reduce((last, y) => followScroll(last, y, END), { y: 0, movesUp: 0 }).movesUp;

test("moves up are counted until the page goes down again", () => {
  assert.equal(movesUp(300, 900), 0);
  assert.equal(movesUp(900, 700), 1);
  assert.equal(movesUp(900, 700, 500), 2);
  assert.equal(movesUp(900, 700, 500, 600), 0);
});

test("slow moves add up, but a finger's jitter doesn't count", () => {
  assert.equal(movesUp(900, 894, 888, 882, 876), 2);
  assert.equal(movesUp(900, 894, 899, 893, 898), 0);
  assert.equal(movesUp(900, 700, 500, 506, 501, 507), 2);
});

test("bouncing back from past the end of the page doesn't count", () => {
  assert.equal(movesUp(1900, 2080, 2060, 2040, 2020, END), 0);
  assert.equal(movesUp(1900, 2080, END, 1950, 1900), 2);
});

test("something is on the screen as long as a part of it shows", () => {
  globalThis.window = { innerHeight: SCREEN };
  const isShown = (top, bottom) => isOnScreen({ getBoundingClientRect: () => ({ top, bottom }) });
  assert.equal(isShown(-50, 1), true);
  assert.equal(isShown(699, 900), true);
  assert.equal(isShown(-50, 0), false);
  assert.equal(isShown(700, 900), false);
});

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
