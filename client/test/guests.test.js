import { test } from "node:test";
import assert from "node:assert/strict";
import { answerLabel, dietaryNeeds, isWaiting } from "../src/wedding/guests.js";

test("every kind of answer has its label, even one that was never given", () => {
  assert.deepEqual([true, false, null, undefined].map((answer) => answerLabel(answer)),
    ["Attending", "Not attending", "No answer yet", "No answer yet"]);
});

test("a party is waiting until everyone in it has answered", () => {
  const party = (...answers) => ({ guests: answers.map((attending) => ({ attending })) });
  assert.deepEqual([party(null, null), party(true, null), party(true, false), party(false)].map(isWaiting),
    [true, true, false, false]);
});

test("guests with the same dietary need are listed together, the most common first", () => {
  const guests = [["Ann", "Peanut allergy"], ["Bob", ""], ["Cat", "Vegan"], ["Dee", "Halal"], ["Eve", "vegan"]]
    .map(([name, dietary]) => ({ name, dietary }));
  assert.deepEqual(dietaryNeeds(guests).map((group) => group.map(({ name }) => name)), [["Cat", "Eve"], ["Dee"], ["Ann"]]);
});
