import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  SCENARIOS,
  HEALTH,
  STAGES,
  approval,
  amendment,
  configuration,
  crossCheck,
  defaults,
  health,
  lifecycle,
  parseField,
  waterfall,
} from "../src/client/cpq-math.js";
import { money, percent, results } from "../src/client/cpq-view.js";
import { routes, external, href, SITE_URL } from "../src/config/routes.js";

const content = (lang) =>
  JSON.parse(readFileSync(`src/content/cpq-${lang}.json`, "utf8"));
const page = (lang) =>
  readFileSync("dist" + routes.salesforceCpq[lang] + "index.html", "utf8");
const words = (text) => text.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
const shape = (value) =>
  Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
      : typeof value;

// ---- Scenario 1: configuration ---------------------------------------------------
test("default configuration totals $81,200 recurring and $83,700 in the first year", () => {
  const r = configuration(defaults("configuration"));
  assert.deepEqual(
    r.lines.map((l) => [l.key, l.amount]),
    [
      ["licenses", 6000000],
      ["support", 900000],
      ["analytics", 1200000],
      ["storage", 20000],
      ["implementation", 250000],
    ],
  );
  assert.equal(r.recurring, 8120000);
  assert.equal(r.oneTime, 250000);
  assert.equal(r.firstYear, 8370000);
  assert.equal(r.status, "valid");
});

test("validation rule blocks Advanced Analytics on Standard Edition", () => {
  const r = configuration({ ...defaults("configuration"), edition: "standard" });
  assert.equal(r.conflict, true);
  assert.equal(r.status, "blocked");
  const ok = configuration({ ...defaults("configuration"), edition: "standard", analytics: false });
  assert.equal(ok.status, "valid");
});

test("selection rule requires Premium Support from 500 licenses", () => {
  const base = { ...defaults("configuration"), support: "standard" };
  assert.equal(configuration({ ...base, licenses: 499 }).support, "standard");
  const r = configuration({ ...base, licenses: 500 });
  assert.equal(r.support, "premium");
  assert.equal(r.supportRequired, true);
  assert.equal(r.status, "adjusted");
  assert.ok(r.lines.some((l) => l.key === "support"));
});

// ---- Scenario 2: price waterfall ---------------------------------------------------
test("waterfall follows the CPQ stage order and nets $7,310.25", () => {
  assert.deepEqual(STAGES, ["original", "list", "special", "regular", "customer", "partner", "net"]);
  const r = waterfall(defaults("waterfall"));
  assert.deepEqual(
    STAGES.map((s) => r.prices[s]),
    [10000, 10000, 9500, 8550, 8123, 7310, 7310],
  );
  // Unit prices keep full precision; the line is rounded once.
  assert.equal(r.precise.customer, 8122.5);
  assert.equal(r.precise.partner, 7310.25);
  assert.equal(r.netTotal, 731025);
  assert.equal(r.effective, 268975);
  assert.equal(percent(r.effective, "en"), "26.9%");
});

test("waterfall without a contracted price and with a zero list price", () => {
  const r = waterfall({ ...defaults("waterfall"), contracted: null });
  assert.equal(r.prices.special, 10000);
  const zero = waterfall({ ...defaults("waterfall"), list: 0, contracted: null });
  assert.equal(zero.effective, null);
  assert.equal(percent(zero.effective, "en"), "—");
});

// ---- Scenario 3: approvals ---------------------------------------------------------
test("default approval needs a Director at 23.5% effective discount", () => {
  const r = approval(defaults("approval"));
  assert.equal(r.volume, 15);
  assert.equal(r.gross, 6000000);
  assert.equal(r.volumeAmount, 900000);
  assert.equal(r.additionalAmount, 510000);
  assert.equal(r.net, 4590000);
  assert.equal(r.support, 688500);
  assert.equal(r.total, 5278500);
  assert.equal(r.effective, 235000);
  assert.equal(r.level, "director");
});

test("approval thresholds are compared exactly at every boundary", () => {
  const level = (licenses, additional) =>
    approval({ licenses, additional, support: "standard" }).level;
  assert.equal(level(50, 0), "none"); // 10%
  assert.equal(level(10, 10), "none");
  assert.equal(level(10, 10.01), "manager");
  assert.equal(level(10, 20), "manager");
  assert.equal(level(10, 20.01), "director");
  assert.equal(level(10, 30), "director");
  assert.equal(level(10, 30.01), "vp");
  assert.equal(level(49, 10), "none");
  assert.equal(level(50, 10), "manager"); // 19%
  assert.equal(level(99, 0), "none");
  assert.equal(level(100, 0), "manager"); // 15%
});

// ---- Scenario 4: amendments --------------------------------------------------------
test("amendment co-terminates and renewal includes every license", () => {
  const r = amendment(defaults("amendment"));
  assert.equal(r.original, 6000000);
  assert.equal(r.amendment, 750000);
  assert.equal(r.updated, 6750000);
  assert.equal(r.renewal, 7500000);
  assert.equal(r.amendmentMonth, 6);
  assert.deepEqual(crossCheck("amendment", { ...defaults("amendment"), remaining: 13 }), {
    remaining: "remaining",
  });
  assert.deepEqual(crossCheck("amendment", defaults("amendment")), {});
});

test("contract lifecycle adds up month by month", () => {
  const events = lifecycle();
  assert.deepEqual(
    events.slice(0, 4).map((e) => [e.amount, e.contract]),
    [
      [6000000, 6000000],
      [1125000, 7125000],
      [750000, 7875000],
      [150000, 8025000],
    ],
  );
  assert.equal(events[4].renewal, 9600000);
  assert.deepEqual(events[4].owned, { licenses: 135, analytics: 125 });
});

test("invalid values are rejected with a reason", () => {
  assert.equal(parseField("waterfall", "quantity", "").error, "required");
  assert.equal(parseField("waterfall", "quantity", "1,000").error, "number");
  assert.equal(parseField("waterfall", "quantity", "-1").error, "number");
  assert.equal(parseField("waterfall", "quantity", "0").error, "min");
  assert.equal(parseField("waterfall", "volume", "100.01").error, "max");
  assert.equal(parseField("waterfall", "quantity", "1.5").error, "integer");
  assert.equal(parseField("waterfall", "volume", "1.234").error, "decimals");
  assert.equal(parseField("waterfall", "contracted", "").value, null);
  assert.equal(parseField("configuration", "edition", "gold").error, "option");
  assert.equal(parseField("waterfall", "volume", "12.5").value, 12.5);
});

test("every scenario renders in both languages without placeholders", () => {
  assert.equal(money(731025, "en"), "$7,310.25");
  assert.match(money(440000, "es"), /^US\$\s?4\.400,00$/);
  for (const lang of ["en", "es"])
    for (const scenario of SCENARIOS) {
      const view = results(scenario, defaults(scenario), content(lang).simulator, lang);
      assert.doesNotMatch(view.html + view.summary, /undefined|NaN|\{\w+\}/, `${scenario} ${lang}`);
    }
});

// ---- Health check --------------------------------------------------------------------
test("health check ranks recommendations by score, then question order", () => {
  assert.equal(health([0, 1, null, 0, 0, 0]).complete, false);
  const r = health([2, 1, 0, 2, 1, 0]);
  assert.equal(r.complete, true);
  assert.deepEqual(r.recommendations, ["pricing", "approvals", "performance"]);
  assert.equal(r.categories.pricing, "priority");
  assert.equal(r.categories.performance, "attention");
  assert.equal(r.categories.configuration, "healthy");
  const healthy = health([0, 0, 0, 0, 0, 0]);
  assert.equal(healthy.preventive, true);
  assert.deepEqual(healthy.recommendations, ["regression", "maintenance"]);
  // At most three recommendations.
  assert.equal(health([1, 1, 1, 1, 1, 1]).recommendations.length, 3);
  assert.equal(HEALTH.length, 6);
});

// ---- Content and page -----------------------------------------------------------------
test("English and Spanish content share the same structure", () => {
  assert.deepEqual(shape(content("en")), shape(content("es")));
});

for (const lang of ["en", "es"])
  test(`Salesforce CPQ page renders, links and describes itself correctly (${lang})`, () => {
    const route = routes.salesforceCpq;
    const q = content(lang);
    assert.ok(route.published);
    assert.equal(route.en, "/en/solutions/salesforce-cpq/");
    assert.equal(route.es, "/es/soluciones/salesforce-cpq/");
    const html = page(lang);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.equal(html.match(/<h1[ >]/g).length, 1);
    assert.ok(html.includes(`<title>${q.meta.title.replace("&", "&amp;")}</title>`));
    assert.ok(q.meta.title.length <= 60, "title length");
    assert.ok(q.meta.description.length >= 120 && q.meta.description.length <= 160);
    assert.ok(html.includes(`rel="canonical" href="${SITE_URL}${route[lang]}"`));
    for (const key of ["en", "es", "x-default"])
      assert.ok(
        html.includes(`hreflang="${key}" href="${SITE_URL}${route[key] || route.en}"`),
        key,
      );
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
    assert.match(html, /og:title/);
    assert.doesNotMatch(html, /undefined|href="#"|href="null"|NaN/);
    // Templates live only in the copy the browser uses; the markup is filled in.
    assert.doesNotMatch(html.replace(/<script[\s\S]*?<\/script>/g, ""), /\{\w+\}/);

    // Product status: official source, no invented dates or forced migration.
    assert.ok(html.includes('href="https://www.salesforce.com/sales/cpq/end-of-life/"'));
    assert.ok(html.includes('<time datetime="2026-12-17">'));
    assert.doesNotMatch(
      html,
      /end of support on|must migrate|deben migrar|tienen que migrar|retired on|Certified (Salesforce )?Partner|Summit Partner/i,
    );
    assert.ok(words(q.status.answer) >= 45 && words(q.status.answer) <= 80, "status answer");

    // View Demo: own video when configured, otherwise the simulator.
    assert.equal(external.cpqYoutube, null);
    assert.ok(html.includes(`data-watch href="${external.cpqYoutube || "#simulator"}"`));
    // Official Salesforce logo only; no invented CPQ logo.
    assert.ok(html.match(/src="\/images\/partners\/salesforce\.svg"/g).length >= 4);
    assert.ok(existsSync("public/images/partners/salesforce.svg"));

    // Sections in the required order.
    const order = ["home", "status", "challenges", "simulator", "capabilities", "health-check", "lifecycle", "integrations", "comparison", "services", "questions", "contact"];
    const positions = order.map((id) => html.indexOf(`id="${id}"`));
    assert.ok(positions.every((p) => p > 0), JSON.stringify(positions));
    assert.deepEqual([...positions].sort((a, b) => a - b), positions);

    // Simulator: four scenarios, Price Waterfall first selected.
    assert.equal(html.match(/data-tab="/g).length, 4);
    assert.match(html, /id="cq-tab-waterfall"[^>]*aria-selected="true"/);
    assert.match(html, /id="cq-panel-configuration"[^>]*hidden/);
    assert.ok(!/id="cq-panel-waterfall"[^>]*hidden/.test(html));
    assert.equal(html.match(/data-cap-panel="/g).length, 6);
    assert.equal(html.match(/data-question="/g).length, 6);
    assert.equal(html.match(/data-life-panel="/g).length, 5);
    assert.equal(html.match(/data-system="/g).length, 6);
    assert.equal(html.match(/data-service="[a-z]+" data-talk="services"/g).length, 6);
    for (const item of q.capabilities.items)
      for (const key of ["problem", "how", "firstchair", "example"])
        assert.ok(html.includes(item[key]), `${item.title} ${key}`);

    // FAQ: 12 questions in three groups, 45–120 words each.
    assert.equal(q.faq.groups.length, 3);
    assert.equal(q.faq.items.length, 12);
    for (const [question, answer, url] of q.faq.items) {
      assert.ok(words(answer) >= 45 && words(answer) <= 120, question);
      if (url) assert.match(url, /^(#[a-z-]+|https:\/\/www\.salesforce\.com\/)/);
    }

    // Structured data mirrors visible content.
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
    )["@graph"];
    assert.deepEqual(
      graph.map((o) => o["@type"]),
      ["Organization", "WebSite", "WebPage", "Service", "BreadcrumbList", "FAQPage"],
    );
    assert.equal(graph[0]["@id"], SITE_URL + "/#organization");
    assert.equal(graph[1]["@id"], SITE_URL + "/#website");
    assert.equal(graph[2].url, SITE_URL + route[lang]);
    assert.equal(graph[3].provider["@id"], graph[0]["@id"]);
    assert.equal(graph[4].itemListElement.length, 2);
    assert.equal(graph[5].mainEntity.length, 12);
    for (const item of graph[5].mainEntity)
      assert.ok(
        html.includes(`<summary>${item.name}</summary><p>${item.acceptedAnswer.text}`),
        item.name,
      );
    assert.doesNotMatch(JSON.stringify(graph), /"(aggregateRating|review|award)"/);

    // Contact: mailto only, no endpoint; a placeholder plus nine services.
    assert.match(html, /<form[^>]*action="mailto:info@firstchairservices\.com"/);
    assert.doesNotMatch(html, /fetch\(|https:\/\/[^"]*\/api\//);
    assert.equal(
      html.match(/<select[^>]*id="cq-service"[\s\S]*?<\/select>/)[0].match(/<option[ >]/g).length,
      10,
    );

    // Explore links: Revenue Cloud and Nue pages, CPQ Migration still on the Home modal.
    assert.ok(html.includes(`href="${href("revenueCloud", lang)}" data-explore="0" data-track="cpq_revenue_cloud_click"`));
    assert.ok(html.includes(`href="${href("nue", lang)}" data-explore="1" data-track="cpq_nue_click"`));
    assert.ok(html.includes(`href="/${lang}/#cpq-migration" data-explore="3" data-track="cpq_migration_click"`));

    for (const [, link] of html.matchAll(/(?:src|href)="([/#][^"]*)"/g)) {
      const [path, id] = link.split("#");
      const file = "dist" + path + (path.endsWith("/") ? "index.html" : "");
      if (path) assert.ok(existsSync(file), file);
      if (id)
        assert.ok((path ? readFileSync(file, "utf8") : html).includes(`id="${id}"`), link);
    }
  });

test("every Salesforce CPQ link opens the localized page; CPQ Migration keeps its modal", () => {
  assert.equal(routes.cpqMigration.published, false);
  for (const lang of ["en", "es"]) {
    const pages = [
      "dist/" + lang + "/index.html",
      "dist" + routes.revenueCloud[lang] + "index.html",
      "dist" + routes.nue[lang] + "index.html",
      "dist" + routes.careers[lang] + "index.html",
      "dist" + routes.salesforceCpq[lang] + "index.html",
    ];
    for (const file of pages) {
      const html = readFileSync(file, "utf8");
      const links = [...html.matchAll(/href="([^"]+)" data-explore="2"/g)];
      assert.ok(links.length >= 1, file);
      assert.ok(links.every(([, url]) => url === href("salesforceCpq", lang)), file);
    }
    const home = readFileSync("dist/" + lang + "/index.html", "utf8");
    assert.doesNotMatch(home, /data-scenario="2"/);
    assert.match(home, /data-scenario="3"/);
  }
});

test("Spanish decimals support local keyboards without guessing thousands separators", () => {
  for (const [scenario, key] of [["waterfall","list"], ["approval","additional"], ["amendment","price"]]) {
    for (const value of ["10,5", "10.5"])
      assert.equal(parseField(scenario, key, value, "es").value, 10.5);
    for (const invalid of ["1,000", "1,0.5", "1,2,3"])
      assert.ok(parseField(scenario, key, invalid, "es").error);
    assert.ok(parseField(scenario, key, "10,5", "en").error);
  }
  assert.ok(parseField("waterfall", "quantity", "1,5", "es").error);
});

test("combined approval discount never rounds across the 30% threshold", () => {
  const quote = { ...defaults("approval"), licenses: 100, additional: 17.65 };
  assert.equal(approval(quote).level, "vp");
  for (const lang of ["en", "es"]) {
    const view = results("approval", quote, content(lang).simulator, lang);
    const pct = lang === "en" ? "30.0025" : "30,0025";
    assert.ok(view.summary.includes(pct));
    assert.ok(view.html.includes(pct));
  }
});

test("an expired contract has no in-term amendment marker or extra month", () => {
  for (const lang of ["en", "es"]) {
    for (const months of [1,12,24,60]) {
      const quote = { ...defaults("amendment"), months, remaining: 0 };
      const {html} = results("amendment", quote, content(lang).simulator, lang);
      assert.equal(amendment(quote).amendment, 0);
      assert.doesNotMatch(html, /data-event="change"|cq-span-added/);
      assert.ok(html.includes(content(lang).simulator.amendment.atRenewal));
      assert.ok(!html.includes((lang === "en" ? "Month " : "Mes ") + (months + 1) + "<"));
    }
  }
});

test("product terminology is sourced and both related pages link to CPQ in the main content", () => {
  for (const lang of ["en", "es"]) {
    assert.match(page(lang), /Agentforce Revenue Management/);
    assert.match(page(lang), /release-notes\.rn_revenue\.htm/);
    for (const route of [routes.nue, routes.revenueCloud]) {
      const body = readFileSync("dist" + route[lang] + "index.html","utf8").split("<main")[1].split("</main>")[0];
      assert.ok(body.includes(`href="${routes.salesforceCpq[lang]}" data-explore="2"`));
    }
  }
});
