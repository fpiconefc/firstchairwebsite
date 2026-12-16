import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { subscription, usage } from "../src/client/revenue-math.js";
import { routes, external, SITE_URL } from "../src/config/routes.js";

test("the first invoice charges setup once, and payments only settle that invoice", () => {
  const original = subscription(25, 10, 1, false, false);
  assert.deepEqual(
    original.schedule.map((row) => row.amount),
    [3600, 2700, 2700, 2700],
  );
  assert.equal(original.total, 11700);
  assert.equal(original.balance, 3600);
  const changed = subscription(25, 10, 1, true, true);
  assert.equal(changed.added, 2160);
  assert.equal(changed.renewal, 15120);
  assert.equal(changed.balance, 0);
  assert.equal(changed.total, 13860);
  assert.deepEqual(
    changed.schedule.map((row) => row.amount),
    [3600, 2700, 3780, 3780],
  );
  assert.deepEqual(subscription(25, 10, 0, true, false).schedule, [
    { month: 1, amount: 11700 },
    { month: 7, amount: 2160 },
  ]);
});

test("all available discounts, quantities and billing cycles reconcile to the cent", () => {
  for (let seats = 10; seats <= 100; seats += 5)
    for (let discount = 0; discount <= 25; discount++)
      for (const cycle of [0, 1, 2])
        for (const amend of [true, false]) {
          const s = subscription(seats, discount, cycle, amend, false);
          const cents = s.schedule.reduce(
            (a, v) => a + Math.round(v.amount * 100),
            0,
          );
          assert.equal(
            cents,
            90000 + (seats * 12 + (amend ? 60 : 0)) * 40 * (100 - discount),
          );
          assert.equal(cents, Math.round(s.total * 100));
          assert.equal(s.schedule[0].amount, s.first);
        }
});
test("usage charges apply only above the monthly allowance", () => {
  for (const calls of [0, 99999, 100000]) assert.equal(usage(calls).total, 500);
  assert.equal(usage(100001).total, 500.01);
  assert.equal(usage(145000).total, 950);
});

for (const lang of ["en", "es"])
  test(`Revenue Cloud renders and links correctly (${lang})`, () => {
    const route = routes.revenueCloud;
    assert.ok(route.published);
    const html = readFileSync("dist" + route[lang] + "index.html", "utf8");
    assert.equal(html.match(/<h1>/g).length, 1);
    assert.ok(
      html.includes(`rel="canonical" href="${SITE_URL}${route[lang]}"`),
    );
    for (const key of ["en", "es", "x-default"])
      assert.ok(
        html.includes(
          `hreflang="${key}" href="${SITE_URL}${route[key] || route.en}"`,
        ),
      );
    assert.match(html, /noindex,nofollow/);
    assert.doesNotMatch(html, /undefined|href="#"|href="null"/);
    assert.ok(
      html.includes(`data-watch href="${external.youtube || "#walkthrough"}"`),
    );
    const graph = JSON.parse(
      html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )[1],
    )["@graph"];
    assert.deepEqual(
      graph.map((o) => o["@type"]),
      ["Organization", "Service", "BreadcrumbList", "FAQPage"],
    );
    assert.equal(graph[3].mainEntity.length, 12);
    for (const q of graph[3].mainEntity)
      assert.ok(
        html.includes(
          `<summary>${q.name}</summary><p>${q.acceptedAnswer.text}</p>`,
        ),
      );
    for (const [, link] of html.matchAll(/(?:src|href)="([/#][^"]*)"/g)) {
      const [path, id] = link.split("#");
      const file = "dist" + path + (path.endsWith("/") ? "index.html" : "");
      if (path) assert.ok(existsSync(file), file);
      if (id)
        assert.ok(
          (path ? readFileSync(file, "utf8") : html).includes(`id="${id}"`),
          link,
        );
    }
  });
