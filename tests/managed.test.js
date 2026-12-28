import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  assess,
  dimensions,
  records,
  planLines,
  products,
  tasks,
  requirements,
  entryPoints,
} from "../src/client/managed-model.js";
import { routes, SITE_URL } from "../src/config/routes.js";
const page = (path) => readFileSync("dist" + path + "index.html", "utf8");
const result = (...values) =>
  assess(Object.fromEntries(dimensions.map((key, i) => [key, values[i]])));
test("Support recommendations separate delivery ownership from capacity", () => {
  assert.equal(result(1, 2, 1), null);
  assert.equal(result(1, 2, 1, 1, 8), null);
  assert.deepEqual(result(2, 1, 1, 2, 0), {
    outcome: "managed",
    work: ["incidents", "admin", "improvements", "integration"],
  });
  assert.deepEqual(result(1, 2, 1, 1, 1), { outcome: "staff", work: [] });
  assert.equal(result(2, 2, 1, 2, 2).outcome, "project");
  assert.deepEqual(result(3, 3, 3, 3, 3), {
    outcome: "transition",
    work: ["handover"],
  });
  assert.equal(result(2, 3, 3, 3, 4).outcome, "managed");
  assert.equal(result(1, 3, 1, 0, 4).outcome, "managed");
  assert.equal(result(0, 0, 2, 0, 4).outcome, "project");
  assert.equal(result(0, 0, 0, 0, 4).outcome, "internal");
  assert.equal(result(3, 3, 3, 3, 4).outcome, "uncertain");
});
test("The example distinguishes testing from deployment and never changes the agreed quote", () => {
  assert.deepEqual(records(0).values, [9000, null, 10000]);
  assert.deepEqual(records(3), { test: false, values: [9000, 9000, 10000] });
  assert.deepEqual(records(4), { test: true, values: [9000, 9000, 9000] });
  assert.deepEqual(records(5), { test: false, values: [9000, 9000, 9000] });
});
for (const lang of ["en", "es"]) {
  const copy = JSON.parse(
    readFileSync("src/content/managed-" + lang + ".json", "utf8"),
  );
  const p = copy.plan;
  test("Plan selections and undecided fields are localized " + lang, () => {
    assert.equal(p.platforms.length, products.length);
    assert.equal(p.tasks.length, tasks.length);
    assert.equal(p.fields.length, requirements.length);
    assert.equal(copy.assessment.questions.length, dimensions.length);
    assert.deepEqual(planLines({ products: [], work: [], users: "" }, p), []);
    const rows = planLines(
      { products: ["nue", "revenueCloud"], work: ["incidents"], coverage: "0" },
      p,
    );
    assert.equal(rows.length, 8);
    assert.equal(rows[0][1], "Revenue Cloud, Nue.io");
    assert.equal(rows[1][1], p.tasks[0]);
    assert.equal(rows[3][1], p.unknown);
    assert.equal(rows[4][1], p.fields[2][1][0]);
  });
  test("Managed Services metadata, anchors and navigation " + lang, () => {
    const route = routes.managedServices[lang],
      html = page(route);
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(
      html.includes(`<link rel="canonical" href="${SITE_URL + route}">`),
    );
    assert.ok(html.includes('content="noindex,nofollow"'));
    for (const key of ["en", "es", "x-default"])
      assert.ok(
        html.includes(
          `hreflang="${key}" href="${SITE_URL + routes.managedServices[key === "es" ? "es" : "en"]}"`,
        ),
      );
    assert.equal(html.match(/<h1>/g).length, 1);
    assert.ok(html.includes(`<h1>${copy.hero.title}</h1>`));
    const schema = JSON.parse(
      html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )[1],
    )["@graph"];
    assert.equal(
      schema.find((v) => v["@type"] === "Service").url,
      SITE_URL + route,
    );
    assert.equal(
      schema.find((v) => v["@type"] === "BreadcrumbList").itemListElement
        .length,
      3,
    );
    assert.equal(html.match(/<article id="ms-stage-/g).length, 7);
    assert.equal(html.match(/<details><summary>/g).length, 8);
    assert.doesNotMatch(html, /\bundefined\b|\[object Object\]/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(ids.includes(id), id);
    for (const id of ["assessment", "workflow", "plan", "contact"])
      assert.ok(ids.includes(id));
    for (const path of [
      "/" + lang + "/",
      routes.staffAugmentation[lang],
      routes.services[lang],
    ])
      assert.ok(
        page(path)
          .split("<main")[1]
          .split("</main>")[0]
          .includes(`href="${route}"`),
      );
    for (const key of Object.keys(entryPoints))
      assert.ok(
        page(routes[key][lang]).includes(`href="${route}#support-${key}"`),
      );
  });
}
