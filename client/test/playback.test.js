import { test } from "node:test";
import assert from "node:assert/strict";
import { hasEnded, isPlaying } from "../src/home/playback.js";

// What Spotify's player really reports for a 30-second preview.
const starting = { isPaused: false, isBuffering: true, position: 0, duration: 0 };
const playing = { isPaused: false, isBuffering: false, position: 12000, duration: 29713 };
const atTheEnd = { ...playing, position: 29713 };

test("a song counts as playing only while it moves", () => {
  assert.equal(isPlaying(playing), true);
  assert.equal(isPlaying({ ...playing, isPaused: true }), false);
  assert.equal(isPlaying(atTheEnd), false);
  assert.equal(isPlaying(starting), false);
});

test("a song has ended at its last moment, and not before", () => {
  assert.equal(hasEnded(atTheEnd), true);
  assert.equal(hasEnded(playing), false);
});

test("a player that's still starting up hasn't ended", () => {
  assert.equal(hasEnded(starting), false);
  assert.equal(hasEnded({ ...starting, isBuffering: false }), false);
});

test("an album that's loading its next song hasn't ended", () => {
  assert.equal(hasEnded({ ...atTheEnd, isBuffering: true }), false);
});

test("pausing at the very end doesn't count as an ending", () => {
  assert.equal(hasEnded({ ...atTheEnd, isPaused: true }), false);
});
