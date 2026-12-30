import { test } from "node:test";
import assert from "node:assert/strict";
import { joinLastWords, splitLinks } from "../src/wedding/textLinks.js";

test("links in an answer are split from the text around them", () => {
  assert.deepEqual(splitLinks("The [dinner](/ellie/schedule?open=dinner) and [party](/ellie/schedule) are\n\nfun."), [
    { text: "The " },
    { text: "dinner", url: "/ellie/schedule?open=dinner" },
    { text: " and " },
    { text: "party", url: "/ellie/schedule" },
    { text: " are\n\nfun." },
  ]);
  assert.deepEqual(splitLinks("[RSVP](/ellie/rsvp)"), [{ text: "RSVP", url: "/ellie/rsvp" }]);
});

test("other brackets stay as they are", () => {
  for (const text of ["Free parking (details below).", "[sic] (/maybe)", "[elsewhere](https://example.com)"]) {
    assert.deepEqual(splitLinks(text), [{ text }]);
  }
});

test("a question without an answer yet has no parts", () => {
  assert.deepEqual(splitLinks(undefined), []);
});

test("the last three words of each paragraph stay together", () => {
  assert.equal(joinLastWords("Come to the party!\n\nIt is on Saturday."), "Come to\u00a0the\u00a0party!\n\nIt is\u00a0on\u00a0Saturday.");
  assert.equal(joinLastWords("Hi there"), "Hi there");
});
