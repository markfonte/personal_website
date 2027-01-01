import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (file) => fs.readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
const readFolder = (folder) =>
  fs.readdirSync(new URL(`../src/${folder}`, import.meta.url)).map((file) => read(`${folder}/${file}`)).join("\n");

test("every link in the Work page's Index goes to a card that exists", () => {
  const index = read("shared/IndexCard.jsx");
  const pages = { "/work": readFolder("work"), "/home": readFolder("home") };
  const links = [
    ...[...index.matchAll(/cardId: "(\w+)",\n.*\n.*\n(?!\s*overrideLink)/g)].map((match) => `/work#${match[1]}_card`),
    ...[...index.matchAll(/overrideLink: "([^"]+)"/g)].map((match) => match[1]),
  ];

  assert.equal(links.length, index.match(/cardId: "/g).length);
  const missing = links.filter((link) => {
    const [page, card] = link.split("#");
    return !pages[page].includes(`id="${card}"`);
  });
  assert.deepEqual(missing, []);
});

test("every link from the Work page to the Home page goes to a card or article that exists", () => {
  const home = readFolder("home");
  const links = [...readFolder("work").matchAll(/"\/home#(\w+)"/g)].map((match) => match[1]);

  assert.ok(links.length > 0);
  const missing = links.filter((link) => !home.includes(`id="${link}"`) && !home.includes(`id: "${link.replace("news_", "")}"`));
  assert.deepEqual(missing, []);
});
