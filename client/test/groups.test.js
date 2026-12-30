import { test } from "node:test";
import assert from "node:assert/strict";
import { groupEntries, linkedIndex, listOf } from "../src/wedding/groups.js";

const [cafe, zoo, park] = [{ title: "Cafe", id: "cafe" }, { title: "Zoo" }, { title: "Park", id: "park" }];

test("an entry with only a heading starts a new group, and empty groups are left out", () => {
  const list = [cafe, { heading: "Empty" }, { heading: "Outside", icon: "sun" }, zoo, park];
  assert.deepEqual(groupEntries(list), [
    { heading: undefined, icon: undefined, entries: [cafe] },
    { heading: "Outside", icon: "sun", entries: [zoo, park] },
  ]);
  assert.deepEqual(groupEntries(undefined), []);
});

test("a link opens the entry with its id, and an unknown or missing id opens none", () => {
  const places = [cafe, zoo, park];
  assert.equal(linkedIndex(places, "cafe"), 0);
  assert.equal(linkedIndex(places, "park"), 2);
  for (const id of ["bar", "", null, undefined]) {
    assert.equal(linkedIndex(places, id), undefined);
  }
});

test("a missing list is the same empty one each time", () => {
  assert.equal(listOf([cafe]).length, 1);
  assert.deepEqual(listOf("cafe"), []);
  assert.equal(listOf(undefined), listOf(null));
});
