import { test } from "node:test";
import assert from "node:assert/strict";
import { isSpotifySong, plainSong } from "../src/wedding/songLinks.js";

const link = "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC";

test("a pasted Spotify link becomes the song's plain link", () => {
  assert.equal(plainSong(link), link);
  assert.equal(plainSong(link + "?si=abc123"), link);
  assert.equal(plainSong(link.replace("track", "intl-de/track") + "?si=abc123"), link);
  assert.equal(isSpotifySong(plainSong(link + "?si=abc123")), true);
});

test("anything that isn't a link to a Spotify song stays as it was typed", () => {
  for (const text of ["September by Earth, Wind & Fire", link + "X", link.replace("track", "album"), "see " + link]) {
    assert.equal(plainSong(text), text);
  }
});
