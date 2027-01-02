import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (folder) =>
  fs
    .readdirSync(new URL(`../src/${folder}`, import.meta.url), { withFileTypes: true })
    .filter((file) => file.isFile() && /\.jsx?$/.test(file.name))
    .map((file) => fs.readFileSync(new URL(`../src/${folder}/${file.name}`, import.meta.url), "utf8"))
    .join("\n");

test("every link to a part of the main page goes to something that exists", () => {
  const source = [".", "home", "work", "footer"].map(read).join("\n");
  const links = [...source.matchAll(/["']\/#(\w+)["']|section="#(\w+)"/g)].map(([, link, section]) => link ?? section);

  for (const name of ["work_card", "contact_card", "tesla_card", "justlight_card", "amazon_card", "michigan_card"]) {
    assert.ok(links.includes(name), name);
  }
  const missing = links.filter((link) => !source.includes(`id="${link}"`) && !source.includes(`id: "${link.replace("news_", "")}"`));
  assert.deepEqual(missing, []);
});

test("no link goes to one of the old Home, Work or Contact pages", () => {
  const source = [".", "home", "work", "footer", "shared"].map(read).join("\n");
  assert.deepEqual(source.match(/["'`]\/(home|work|contact)\b[^"'`]*["'`]/g) ?? [], []);
});
