import { test } from "node:test";
import assert from "node:assert/strict";
import { isUpcoming, privateEvents } from "../src/wedding/schedule.js";

const event = { title: "Dinner", date: "2030-06-01", private: true };

test("an event is upcoming until its day is over", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2030-05-31T12:00") });
  assert.equal(isUpcoming(event), true);
  t.mock.timers.setTime(new Date("2030-06-01T23:59").getTime());
  assert.equal(isUpcoming(event), true);
  t.mock.timers.setTime(new Date("2030-06-02T00:00").getTime());
  assert.equal(isUpcoming(event), false);
});

test("only guests who were sent a private event count as invited to one", () => {
  assert.deepEqual(privateEvents({ schedule: [event, { title: "Party" }] }), [event]);
  // The admin page has no content, and the schedule can be missing.
  for (const content of [undefined, null, {}, { schedule: [] }, { schedule: [{ title: "Party" }] }]) {
    assert.deepEqual(privateEvents(content), []);
  }
});
