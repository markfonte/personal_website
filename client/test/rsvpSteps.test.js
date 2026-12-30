import { test } from "node:test";
import assert from "node:assert/strict";
import { askedEvents, hasReplied } from "../src/wedding/rsvpEvents.js";
import { changesIn, draftToOpen, fittingStep, formFor, hasChanges, stepsToWalk } from "../src/wedding/rsvpSteps.js";

const schedule = [
  { title: "Drinks", rsvp: "drinks" },
  { title: "Brunch" },
  { title: "Reception", main: true },
];

function partyWith(...answers) {
  return {
    id: "party",
    songs: [],
    hasNote: false,
    guests: answers.map(([attending, drinks], index) => ({
      id: "guest" + index, name: "Guest " + index, attending, hasDietary: false, events: { drinks },
    })),
  };
}

// A form as it looks after someone changed answers in it.
function edited(party, changes = {}, rest = {}) {
  const form = formFor("Guest 0", party);
  const answers = Object.fromEntries(Object.entries(form.answers).map(([id, answer]) => [id, { ...answer, ...changes[id] }]));
  return { ...form, answers, ...rest };
}

const eventsFor = (party) => askedEvents({ schedule }, party);
const newParty = partyWith([null, null], [null, null]);
const savedParty = partyWith([true, true], [false, false]);

test("the RSVP asks about events with their own answer and the wedding itself, in order", () => {
  assert.deepEqual(eventsFor(newParty).map((event) => event.step), ["event-drinks", "guests"]);
  assert.deepEqual(askedEvents({}, newParty).map((event) => event.title), ["The Wedding"]);
});

test("a party has replied once every guest has answered every event they were asked about", () => {
  const replied = (...answers) => hasReplied({ schedule }, partyWith(...answers));
  assert.equal(replied([null, null], [null, null]), false);
  assert.equal(replied([true, true], [null, null]), false);
  assert.equal(replied([true, true], [true, null]), false);
  assert.equal(replied([true, true], [false, false]), true);
  // Nobody here was asked about the drinks.
  assert.equal(hasReplied({ schedule }, { guests: [{ attending: true, events: {} }] }), true);
});

test("a new RSVP walks through every step, and skips the details when nobody is coming", () => {
  const events = eventsFor(newParty);
  assert.deepEqual(stepsToWalk(edited(newParty), events), ["event-drinks", "guests", "details", "last"]);
  const declined = edited(newParty, { guest0: { attending: false }, guest1: { attending: false } });
  assert.deepEqual(stepsToWalk(declined, events), ["event-drinks", "guests", "last"]);
});

test("a saved RSVP has no steps left, unless someone new is coming or an event was added", () => {
  const events = eventsFor(savedParty);
  assert.deepEqual(stepsToWalk(edited(savedParty), events), []);
  assert.deepEqual(stepsToWalk(edited(savedParty, { guest1: { attending: true } }), events), ["guests", "details", "last"]);
  const eventAdded = partyWith([true, null], [false, null]);
  assert.deepEqual(stepsToWalk(edited(eventAdded), events), ["event-drinks"]);
});

test("a finished RSVP for someone else gives way to the remembered guest's own, and an unfinished one doesn't", () => {
  const guest = { name: "Guest 0", party: savedParty };
  const own = { step: "done", form: edited(savedParty) };
  const other = { step: "done", form: edited({ ...savedParty, id: "other" }) };
  assert.equal(draftToOpen(own, guest), own);
  assert.equal(draftToOpen(other, guest), null);
  assert.equal(draftToOpen({ ...other, step: "summary" }, guest), null);
  const unfinished = { ...other, step: "guests" };
  assert.equal(draftToOpen(unfinished, guest), unfinished);
  assert.equal(draftToOpen(other, null), other);
  assert.equal(draftToOpen(null, guest), null);
});

test("nobody gets past an event that still needs an answer", () => {
  const events = eventsFor(newParty);
  assert.equal(fittingStep(edited(newParty), events, "last"), "event-drinks");
  const halfway = edited(newParty, { guest0: { events: { drinks: true } }, guest1: { events: { drinks: false } } });
  assert.equal(fittingStep(halfway, events, "last"), "guests");
  assert.equal(fittingStep(halfway, events, "event-drinks"), "event-drinks");
  assert.equal(fittingStep(halfway, events, "summary"), "guests");
  assert.equal(fittingStep(edited(newParty), events, undefined), "find");
});

test("canceling or backing out of an update shows the saved RSVP, not a step that could submit the change", () => {
  const events = eventsFor(savedParty);
  const dirty = edited(savedParty, { guest1: { attending: true } });
  assert.equal(fittingStep(dirty, events, "summary"), "summary");
  assert.equal(fittingStep(dirty, events, "done"), "done");
  assert.equal(fittingStep(dirty, events, "guests"), "guests");
  assert.equal(fittingStep(dirty, events, "note"), "last");
  assert.equal(fittingStep(edited(savedParty), events, "last"), "summary");
});

test("only what changed is sent, so newer answers from elsewhere are kept", () => {
  const onlyNote = changesIn(edited(savedParty, {}, { note: "Hi" }), []);
  assert.deepEqual(onlyNote, {
    partyId: "party",
    guests: [{ id: "guest0", dietary: "", events: {} }, { id: "guest1", dietary: "", events: {} }],
    note: "Hi",
  });

  const changes = changesIn(edited(savedParty, {
    guest0: { dietary: "Vegan" },
    guest1: { attending: true, events: { drinks: true } },
  }), ["September"]);
  assert.deepEqual(changes, {
    partyId: "party",
    guests: [
      { id: "guest0", dietary: "Vegan", events: {} },
      { id: "guest1", attending: true, dietary: "", events: { drinks: true } },
    ],
    songs: ["September"],
    note: "",
  });
});

test("a first RSVP sends every answer", () => {
  const form = edited(newParty, {
    guest0: { attending: true, events: { drinks: false } },
    guest1: { attending: false, events: { drinks: false } },
  });
  assert.deepEqual(changesIn(form, []).guests, [
    { id: "guest0", attending: true, dietary: "", events: { drinks: false } },
    { id: "guest1", attending: false, dietary: "", events: { drinks: false } },
  ]);
});

test("Save stays off until something really changes", () => {
  const changed = (changes, rest, songs = []) => hasChanges(changesIn(edited(savedParty, changes, rest), songs));
  assert.equal(changed(), false);
  assert.equal(changed({ guest0: { dietary: " " } }, { note: "  " }), false);
  assert.equal(changed({ guest1: { dietary: "Vegan" } }), false);
  assert.equal(changed({ guest0: { dietary: "Vegan" } }), true);
  assert.equal(changed({ guest0: { attending: false } }), true);
  assert.equal(changed({ guest0: { events: { drinks: false } } }), true);
  assert.equal(changed({}, { note: "Hi" }), true);
  assert.equal(changed({}, {}, ["September"]), true);
});
