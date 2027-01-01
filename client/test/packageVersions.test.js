import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { withVersion } from "../src/home/packageVersions.js";

test("every version on the Tech Stack card comes from a package the site uses", () => {
  const card = fs.readFileSync(new URL("../src/home/TechStackCard.jsx", import.meta.url), "utf8");
  const items = [...card.matchAll(/withVersion\("([^"]+)", "([^"]+)"\)/g)];

  assert.equal(items.length, card.match(/withVersion\(/g).length);
  for (const [, name, packageName] of items) {
    assert.match(withVersion(name, packageName), new RegExp(`^${name} \\d+$`));
  }
});
