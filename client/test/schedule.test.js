import { test } from "node:test";
import assert from "node:assert/strict";
import { countdown, isUpcoming, openingEvent, privateEvents, startText } from "../src/wedding/schedule.js";

const event = { title: "Dinner", date: "2030-06-01", private: true };

test("an event is upcoming until its day is over", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2030-05-31T12:00") });
  assert.equal(isUpcoming(event), true);
  t.mock.timers.setTime(new Date("2030-06-01T23:59").getTime());
  assert.equal(isUpcoming(event), true);
  t.mock.timers.setTime(new Date("2030-06-02T00:00").getTime());
  assert.equal(isUpcoming(event), false);
});

test("an event counts down only in its last week", (t) => {
  t.mock.timers.enable({ apis: ["Date"] });
  const saysOn = (day) => {
    t.mock.timers.setTime(new Date(`${day}T12:00`).getTime());
    return countdown(event.date);
  };
  assert.equal(saysOn("2030-05-24"), "");
  assert.equal(saysOn("2030-05-25"), "In 7 days");
  assert.equal(saysOn("2030-05-31"), "Tomorrow");
  assert.equal(saysOn("2030-06-01"), "Today");
  assert.equal(saysOn("2030-06-02"), "");
});

test("a stop on the timeline says when its event starts, or else its date", () => {
  assert.equal(startText({ date: "2030-06-01", starts: "5 PM" }), "Sat 5\u00a0PM");
  assert.equal(startText({ date: "2030-06-01" }), "Sat, Jun 1");
});

test("the schedule opens on a linked event, or on the next one once the first event's day comes", (t) => {
  const events = [event, { title: "Swim", date: "2030-06-02" }, { id: "party", title: "Party", date: "2030-06-02" }];
  const opensOn = (now) => {
    t.mock.timers.setTime(new Date(now).getTime());
    assert.equal(openingEvent(events, "party"), 2);
    // An event without an id never matches a missing or unknown one.
    assert.equal(openingEvent(events, "brunch"), openingEvent(events, null));
    return openingEvent(events, null);
  };
  t.mock.timers.enable({ apis: ["Date"] });
  // Leaves it to whichever event the guest last looked at.
  assert.equal(opensOn("2030-05-31T23:59"), undefined);
  assert.equal(opensOn("2030-06-01T00:00"), 0);
  assert.equal(opensOn("2030-06-02T09:00"), 1);
  assert.equal(opensOn("2030-06-03T09:00"), 0);
  assert.equal(openingEvent([], null), undefined);
});

test("only guests who were sent a private event count as invited to one", () => {
  assert.deepEqual(privateEvents({ schedule: [event, { title: "Party" }] }), [event]);
  // The admin page has no content, and the schedule can be missing.
  for (const content of [undefined, null, {}, { schedule: [] }, { schedule: [{ title: "Party" }] }]) {
    assert.deepEqual(privateEvents(content), []);
  }
});
