import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("every Recent News date names a real day, because its calendar shows it", () => {
  const articles = fs.readFileSync(new URL("../src/home/newsArticles.jsx", import.meta.url), "utf8");
  const dates = [...articles.matchAll(/\n {4}date: "([^"]+)"/g)].map((match) => match[1]);

  assert.equal(dates.length, articles.match(/\n {4}id: "/g).length);
  for (const date of dates) {
    assert.equal(new Date(date).toLocaleDateString("en-US", { dateStyle: "long" }), date);
  }
});
