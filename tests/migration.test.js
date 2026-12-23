import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { routes, SITE_URL } from "../src/config/routes.js";
import {
  assess,
  compare,
  fields,
  scenarios,
} from "../src/client/migration-model.js";
const v = Object.fromEntries(
  Object.entries(fields).map(([key, [, , value]]) => [key, value]),
);
test("renewals preserve negotiated terms and reveal a dropped discount", () => {
  const correct = compare(0, v, 0);
  assert.deepEqual(correct.expected, [12000000, 10200000, 10710000]);
  assert.equal(correct.delta, 0);
  assert.equal(compare(0, v, 1).delta, 1890000);
  assert.equal(compare(0, v, 2).delta, -510000);
});
test("amendments charge only the remaining term on additional licenses", () => {
  assert.deepEqual(compare(1, v, 0).expected, [20, 6, 480000]);
  assert.equal(compare(1, v, 1).delta, 480000);
  assert.equal(compare(1, v, 2).delta, 6000000);
  assert.equal(compare(1, { ...v, added: 1, price: 1, months: 1 }, 0).base, 8);
});
test("scheduled increases compound each year and differences use all three years", () => {
  assert.deepEqual(compare(2, v, 0).expected, [12000000, 12600000, 13230000]);
  assert.equal(compare(2, v, 1).delta, -1830000);
  assert.equal(compare(2, v, 2).delta, -630000);
});
test("all three examples reject out-of-range and noninteger values", () => {
  scenarios.forEach((keys, i) => {
    for (const k of keys) {
      const [lo, hi] = fields[k];
      for (const n of [lo - 1, hi + 1, NaN, 1.5])
        assert.equal(compare(i, { ...v, [k]: n }, 0), null);
      for (const n of [lo, hi])
        assert.equal(compare(i, { ...v, [k]: n }, 0).delta, 0);
    }
  });
});
test("business need is independent of implementation complexity", () => {
  assert.deepEqual(assess([0, 0, 0, 0, 0, 4, 2]), {
    need: 2,
    complex: 0,
    risks: [],
  });
  assert.deepEqual(assess([2, 3, 2, 3, 2, 0, 0]), {
    need: 0,
    complex: 2,
    risks: [0, 1, 2, 3, 4],
  });
  assert.equal(assess([0, 1, 1, 1, 1, 2, 1]).complex, 1);
  assert.equal(assess([]), null);
  assert.equal(assess([2, 3, 2, 3, 2, 0, 4]), null);
});
const page = (path) => readFileSync("dist" + path + "index.html", "utf8");
for (const lang of ["en", "es"])
  test("migration metadata, navigation and accessible content " + lang, () => {
    const route = routes.cpqMigration,
      html = page(route[lang]);
    assert.equal(html.match(/<h1>/g).length, 1);
    assert.doesNotMatch(html, /undefined|NaN|href="#"/);
    assert.ok(html.includes('content="noindex,nofollow"'));
    assert.ok(
      html.includes(`rel="canonical" href="${SITE_URL}${route[lang]}"`),
    );
    for (const key of ["en", "es", "x-default"])
      assert.ok(
        html.includes(
          `hreflang="${key}" href="${SITE_URL}${route[key] || route.en}"`,
        ),
      );
    const schema = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
    );
    assert.deepEqual(
      schema["@graph"].map((x) => x["@type"]),
      ["Organization", "WebSite", "WebPage", "Service", "BreadcrumbList"],
    );
    assert.equal(html.match(/data-map="/g).length, 11);
    assert.equal(html.match(/<fieldset/g).length, 7);
    assert.equal(html.match(/<details>/g).length, 10);
    for (const [, link] of html.matchAll(/(?:src|href)="([/#][^"]*)"/g)) {
      const [path, id] = link.split("#"),
        file = "dist" + path + (path.endsWith("/") ? "index.html" : "");
      if (path) assert.ok(existsSync(file), file);
      if (id)
        assert.ok(
          (path ? readFileSync(file, "utf8") : html).includes(`id="${id}"`),
          link,
        );
    }
    for (const p of [
      "/" + lang + "/",
      routes.revenueCloud[lang],
      routes.nue[lang],
      routes.salesforceCpq[lang],
    ]) {
      assert.ok(
        page(p)
          .split("<main")[1]
          .split("</main>")[0]
          .includes(`href="${route[lang]}"`),
        p,
      );
    }
  });
