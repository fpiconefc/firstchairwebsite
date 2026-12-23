import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { routes, SITE_URL, solutionRoutes } from "../src/config/routes.js";
import {
  estimate,
  estimateView,
  defaults,
  deal,
  prioritize,
  limits,
  readValue,
} from "../src/client/qtc-model.js";

test("A missing discount propagates from ERP to billing", () => {
  assert.equal(deal.net, 21600);
  assert.equal(deal.list - deal.net, 2400);
});
test("QTC separates manual hours, annual cost and the value of freed time", () => {
  assert.deepEqual(estimate(defaults), {
    metrics: [350, 4200, 210000, 2520],
    value: 126000,
    left: 1680,
    percent: 60,
  });
  assert.equal(estimate([500, 30, 400, 15, 50, 0]).left, 4200);
  assert.equal(
    estimateView(estimate([1, "0,5", 0, 0, "50.5", 100]), "en").value,
    "$5.05",
  );
  assert.equal(estimate([0, 0, 0, 0, 0, 100]).value, 0);
  for (const [i, [, max]] of limits.entries()) {
    assert.equal(readValue(max, i), max);
    for (const value of [-1, max + 1, "", "1e3", "10,000", NaN])
      assert.equal(estimate(defaults.with(i, value)), null);
  }
  assert.equal(estimate([1, 2]), null);
  assert.equal(estimate(defaults.with(0, "1.5")), null);
});
test("Priorities favor manual work then partial automation in process order", () => {
  assert.deepEqual(prioritize([1, 2, 0, 0, 2, 1, 2, 1]), [2, 3, 0]);
  assert.deepEqual(prioritize(Array(8).fill(2)), []);
  assert.equal(prioritize([1]), null);
  assert.equal(prioritize(Array(8)), null);
  assert.equal(prioritize(Array(8).fill(3)), null);
});
const page = (path) => readFileSync("dist" + path + "index.html", "utf8");
for (const lang of ["en", "es"])
  test("QTC service metadata, links and interactive sections " + lang, () => {
    const route = routes.quoteToCash,
      html = page(route[lang]);
    assert.ok(
      html.includes(`rel="canonical" href="${SITE_URL}${route[lang]}"`),
    );
    assert.ok(html.includes('name="robots" content="noindex,nofollow"'));
    assert.equal(html.match(/<h1>/g).length, 1);
    assert.equal(html.match(/<fieldset/g).length, 8);
    assert.equal(html.match(/id="qt-workflow-/g).length, 2);
    assert.equal(html.match(/id="qt-input-/g).length, 6);
    assert.ok(html.includes(`class="qtc-menu" href="${route[lang]}"`));
    assert.ok(html.split("<footer")[1].includes(`href="${route[lang]}"`));
    for (const name of solutionRoutes)
      assert.ok(
        html.includes(`href="${routes[name][lang]}" data-route="${name}"`),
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
      routes.cpqMigration[lang],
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
