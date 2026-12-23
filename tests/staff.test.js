import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import {
  profiles,
  order,
  sample,
  recommendRole,
} from "../src/client/staff-model.js";
import { teamTotals } from "../src/client/services-model.js";
import { routes, SITE_URL } from "../src/config/routes.js";
const page = (path) => readFileSync("dist" + path + "index.html", "utf8");
test("Role Finder recognizes each kind of work, including three pricing platforms", () => {
  const examples = [
    [0, 7, 0],
    [1, 7, 2],
    [2, 7, 3],
    [2, 0, 7],
    [2, 1, 8],
    [2, 2, 9],
    [3, 7, 1],
    [4, 7, 4],
    [5, 7, 5],
    [6, 7, 6],
  ];
  for (const [task, tech, role] of examples) {
    const r = recommendRole([task, tech, 2, 2, []]);
    assert.deepEqual(r.roles, [role]);
    assert.equal(r.level, 3);
  }
});
test("Role Finder distinguishes gaps, unresolved ties, unknown and incomplete answers", () => {
  assert.equal(recommendRole([0]), null);
  assert.deepEqual(recommendRole([7, 7, 5, 3, []]).roles, []);
  assert.deepEqual(recommendRole([2, 0, 2, 3, [7]]).roles, [3, 7]);
  assert.equal(recommendRole([2, 0, 2, 3, [7]]).level, 0);
  assert.deepEqual(recommendRole([3, 3, 2, 1, [1]]).roles, [3, 1]);
});
test("Staff sample counts six people, five FTE and preserves a pending allocation", () => {
  assert.equal(new Set(order).size, profiles.length);
  const team = sample.map((count, i) => ({
    count,
    dedication: [0, 4].includes(i) ? "50" : "100",
  }));
  assert.deepEqual(teamTotals(team), { people: 6, fte: 5, pending: 0 });
  team[2].dedication = "tbd";
  assert.equal(teamTotals(team).fte, null);
});
for (const lang of ["en", "es"])
  test(
    "Static Staff Augmentation page, metadata, ten profiles and links " + lang,
    () => {
      const url = routes.staffAugmentation[lang],
        html = page(url);
      assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
      assert.equal(html.match(/<h1>/g).length, 1);
      assert.ok(html.includes(`rel="canonical" href="${SITE_URL + url}"`));
      for (const key of ["en", "es", "x-default"])
        assert.ok(
          html.includes(
            `hreflang="${key}" href="${SITE_URL}${routes.staffAugmentation[key] || routes.staffAugmentation.en}"`,
          ),
        );
      const graph = JSON.parse(
        html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
      )["@graph"];
      assert.deepEqual(
        graph.map((x) => x["@type"]),
        ["Organization", "WebSite", "WebPage", "Service", "BreadcrumbList"],
      );
      assert.equal(graph.at(-1).itemListElement.length, 3);
      assert.equal(graph[3].url, SITE_URL + url);
      assert.equal(html.match(/class="sa-sheet"/g).length, 10);
      assert.ok(html.includes("mailto:info@firstchairservices.com"));
      assert.doesNotMatch(html, /JobPosting|undefined|\[object Object\]/);
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length);
      for (const [, link] of html.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
        const [path, id] = link.split("#");
        const file = "dist" + path + (path.endsWith("/") ? "index.html" : "");
        if (path) assert.ok(existsSync(file), link);
        if (id)
          assert.ok((path ? page(path) : html).includes(`id="${id}"`), link);
      }
      for (const key of [
        "services",
        "revenueCloud",
        "nue",
        "salesforceCpq",
        "cpqMigration",
        "quoteToCash",
      ]) {
        const ref = page(routes[key][lang])
          .split("<main")[1]
          .split("</main>")[0];
        assert.ok(ref.includes('href="' + url), key);
      }
    },
  );
