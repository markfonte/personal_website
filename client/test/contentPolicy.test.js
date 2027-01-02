import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const mainPage = read("index.html");
const weddingPage = read("ellie.html");

// A page's content policy, such as { "font-src": ["'self'", "data:"] }.
const policyOf = (page) => {
  const [, policy] = page.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  return Object.fromEntries(
    policy.split(";").map((rule) => {
      const [name, ...sources] = rule.trim().split(/\s+/);
      return [name, sources];
    }),
  );
};

const allows = (sources, address) => {
  const { origin, hostname } = new URL(address);
  return sources.some(
    (source) => source === origin || (source.startsWith("https://*.") && hostname.endsWith(source.slice("https://*".length))),
  );
};

test("the start pages have no inline scripts, which their content policy blocks", () => {
  for (const page of [mainPage, weddingPage]) {
    assert.ok(!policyOf(page)["script-src"].includes("'unsafe-inline'"));
    for (const [tag] of page.matchAll(/<script[^>]*>/g)) {
      assert.match(tag, /\ssrc="/);
    }
  }
});

test("the content policy covers the outside services in the code", () => {
  const find = (file, address) => read(file).match(address)[0];
  const analytics = find("public/analytics.js", /https:[^']+gtag[^']+/);
  const playerScript = find("src/shared/SpotifyPlayer.jsx", /https:[^"]+iframe-api[^"]+/);
  const covers = find("src/home/RecordPlayer.jsx", /https:[^"]+oembed/);
  const badges = find("src/footer/Footer.jsx", /https:\/\/img\.shields\.io/);

  const main = policyOf(mainPage);
  assert.ok(allows(main["script-src"], analytics));
  assert.ok(allows(main["script-src"], playerScript));
  assert.ok(allows(main["connect-src"], covers));
  assert.ok(allows(main["img-src"], badges));
  assert.ok(allows(policyOf(weddingPage)["script-src"], playerScript));
});

test("the wedding pages also work under the main page's policy, which they get on the dev server", () => {
  const main = policyOf(mainPage);
  for (const [name, sources] of Object.entries(policyOf(weddingPage))) {
    assert.deepEqual(sources.filter((source) => !main[name].includes(source)), [], name);
  }
});
