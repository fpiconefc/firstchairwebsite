import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  MODELS,
  ANCHORS,
  QUESTIONS,
  EXAMPLE_TEAM,
  MIN_COMPARE,
  recommend,
  scores,
  toggleModel,
  parseCount,
  teamTotals,
  finderSummary,
  teamSummary,
  mergeBlock,
} from "../src/client/services-model.js";
import { SITE_URL, routes, href, external } from "../src/config/routes.js";

const langs = ["en", "es"];
const site = (lang) => JSON.parse(readFileSync(`src/content/${lang}.json`, "utf8"));
const copy = (lang) =>
  JSON.parse(readFileSync(`src/content/services-${lang}.json`, "utf8"));
const page = (lang) => readFileSync(`dist${routes.services[lang]}index.html`, "utf8");
const names = (lang) =>
  Object.fromEntries(MODELS.map((m) => [m, site(lang).footer.links[m]]));

// Every combination of answers, for properties that must hold everywhere.
const everyAnswer = QUESTIONS.reduce(
  (sets, q) => sets.flatMap((s) => Object.keys(q.options).map((o) => [...s, o])),
  [[]],
);

test("the Finder recommends each of the four models for its own case", () => {
  const cases = {
    implementation: ["new", "solution", "firstchair", "delivery", "project"],
    projectAugmentation: ["active", "deliverable", "shared", "workstream", "project"],
    staffAugmentation: ["active", "capacity", "client", "execution", "period"],
    managedServices: ["live", "support", "firstchair", "operation", "ongoing"],
  };
  for (const [model, answers] of Object.entries(cases)) {
    const r = recommend(answers);
    assert.equal(r.status, "clear", model);
    assert.equal(r.primary, model);
    assert.notEqual(r.alternative, model);
    assert.equal(r.reasons.length, 2, "two reasons from the answers");
    for (const { question, answer } of r.reasons)
      assert.ok(answers.includes(answer) && question, model);
  }
});

test("contradictory answers show both plausible models and a tie-break question", () => {
  // Wants a deliverable but also wants to direct every task.
  const r = recommend(["active", "deliverable", "client", "execution", "period"]);
  assert.equal(r.status, "tie");
  assert.deepEqual(
    [r.primary, r.alternative].sort(),
    ["projectAugmentation", "staffAugmentation"],
  );
  for (const lang of langs) {
    const f = copy(lang).finder;
    // Every possible pair has a tie-break question in both languages.
    for (const a of MODELS)
      for (const b of MODELS)
        if (a !== b) {
          const pair = [a, b].sort((x, y) => MODELS.indexOf(x) - MODELS.indexOf(y)).join("|");
          assert.ok(f.tiebreak[pair], `${lang} ${pair}`);
        }
  }
});

test("too few signals are reported instead of guessed", () => {
  assert.equal(recommend(["unsure", "unsure", "unsure", "workstream", "unsure"]).status, "unsure");
  assert.equal(recommend(["unsure", "solution", "unsure", "unsure", "project"]).status, "unsure");
  // Unanswered questions never produce a result.
  assert.equal(recommend(["new", "solution"]).complete, false);
  assert.equal(recommend(["new", "solution", "firstchair", "delivery", "nope"]).complete, false);
});

test("duration alone never decides, and the first model is not a default", () => {
  const wins = Object.fromEntries(MODELS.map((m) => [m, 0]));
  for (const answers of everyAnswer) {
    const r = recommend(answers);
    if (r.status === "clear") wins[r.primary]++;
    // Changing only the continuity answer never swaps one clear winner for another.
    for (const continuity of Object.keys(QUESTIONS[4].options)) {
      const other = recommend([...answers.slice(0, 4), continuity]);
      if (r.status === "clear" && other.status === "clear")
        assert.equal(other.primary, r.primary, answers.join());
    }
  }
  for (const m of MODELS) assert.ok(wins[m] > 0, m);
  const total = Object.values(wins).reduce((a, b) => a + b, 0);
  assert.ok(wins.implementation < total / 2);
  // Equal scores follow the stated outcome, not the model order.
  const r = recommend(["unsure", "deliverable", "unsure", "unsure", "unsure"]);
  assert.equal(r.primary, "projectAugmentation");
  assert.equal(scores(["unsure", "unsure", "unsure", "unsure", "unsure"]).implementation, 0);
});

test("comparison keeps at least two models", () => {
  assert.equal(MIN_COMPARE, 2);
  const pair = ["projectAugmentation", "staffAugmentation"];
  const refused = toggleModel(pair, "staffAugmentation", false);
  assert.ok(refused.refused);
  assert.deepEqual(refused.selected, pair);
  const added = toggleModel(pair, "implementation", true);
  assert.deepEqual(added.selected, ["implementation", ...pair]);
  const removed = toggleModel(MODELS, "managedServices", false);
  assert.deepEqual(removed.selected, MODELS.slice(0, 3));
  assert.equal(removed.refused, false);
});

test("team math keeps people and FTE separate", () => {
  const full = EXAMPLE_TEAM.map((count) => ({ count, dedication: "100" }));
  assert.deepEqual(teamTotals(full), { people: 8, fte: 8, pending: 0 });
  const halfDevelopers = full.map((r, i) => (i === 2 ? { ...r, dedication: "50" } : r));
  assert.deepEqual(teamTotals(halfDevelopers), { people: 8, fte: 7, pending: 0 });
  const pending = full.map((r, i) => (i === 0 ? { ...r, dedication: "tbd" } : r));
  assert.deepEqual(teamTotals(pending), { people: 8, fte: null, pending: 1 });
  // A profile at zero people does not block the FTE, whatever its dedication.
  const zero = full.map((r, i) => (i === 0 ? { count: 0, dedication: "tbd" } : r));
  assert.equal(teamTotals(zero).fte, 7);
  assert.deepEqual(teamTotals(full.map((r) => ({ ...r, count: 0 }))), { people: 0, fte: 0, pending: 0 });
  assert.deepEqual(parseCount("2"), { value: 2 });
  assert.deepEqual(parseCount(" 0 "), { value: 0 });
  assert.equal(parseCount("").error, "required");
  for (const bad of ["1.5", "-1", "abc", "2e1"]) assert.equal(parseCount(bad).error, "integer", bad);
  assert.equal(parseCount("11").error, "max");
});

test("summaries are readable, never infer a model and merge without duplicates", () => {
  for (const lang of langs) {
    const s = copy(lang);
    const n = names(lang);
    const team = EXAMPLE_TEAM.map((count) => ({ count, dedication: "100" }));
    const options = { technology: "tbd", duration: "tbd", model: "" };
    const text = teamSummary(team, options, s.team, n, site(lang).meta.locale);
    assert.ok(text.startsWith(s.team.summaryTitle));
    assert.ok(text.includes(`${s.team.model}: ${s.team.decide}`));
    assert.doesNotMatch(text, new RegExp(n.staffAugmentation));
    assert.ok(text.includes(`${s.team.people}: 8 · FTE: 8`));
    const finder = finderSummary(["active", "capacity", "client", "execution", "period"], s.finder, n);
    assert.equal(finder.split("\n").length, 7);
    assert.ok(finder.includes(n.staffAugmentation));
  }
  const own = "Hello, we need help.";
  const block = "Title\n- one\n- two";
  const first = mergeBlock(own, null, block);
  assert.ok(first.startsWith(own));
  assert.equal(mergeBlock(first, block, block), first, "same block is not duplicated");
  const updated = mergeBlock(first, block, "Title\n- one\n- three");
  assert.ok(updated.startsWith(own) && updated.includes("- three") && !updated.includes("- two"));
  // An edited block is kept; only missing lines are added.
  const edited = updated.replace("- one", "- one (edited)");
  const merged = mergeBlock(edited, "Title\n- one\n- three", "Title\n- one\n- three\n- four");
  assert.ok(merged.includes("- one (edited)") && merged.includes("- four"));
  assert.equal(merged.match(/Title/g).length, 1);
  assert.equal(mergeBlock("", null, block), block);
});

test("English and Spanish content have the same structure", () => {
  const shape = (value) =>
    Array.isArray(value)
      ? value.map(shape)
      : value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
        : typeof value;
  assert.deepEqual(shape(copy("es")), shape(copy("en")));
  for (const lang of langs) {
    const s = copy(lang);
    assert.deepEqual(Object.keys(s.models.items), MODELS);
    assert.ok(s.meta.title.length <= 60, lang);
    assert.ok(s.meta.description.length >= 120 && s.meta.description.length <= 160, lang);
  }
  assert.equal(copy("en").hero.title, "Salesforce Consulting Services");
  assert.equal(copy("es").hero.title, "Servicios de consultoría Salesforce");
  // Neutral Latin American Spanish with tú.
  const es = JSON.stringify(copy("es"));
  assert.doesNotMatch(es, /\busted\b|\bvos\b|\bpodés\b|\bquerés\b|\btenés\b|\belegí\b/i);
});

test("Services page metadata, structured data and indexing", () => {
  for (const lang of langs) {
    const html = page(lang);
    const s = copy(lang);
    const canonical = SITE_URL + routes.services[lang];
    assert.ok(html.startsWith(`<!doctype html>\n<html lang="${lang}">`));
    assert.ok(html.includes('<meta name="robots" content="noindex,nofollow">'));
    assert.ok(html.includes(`<title>${s.meta.title}</title>`));
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
    for (const alt of langs)
      assert.ok(html.includes(`hreflang="${alt}" href="${SITE_URL + routes.services[alt]}"`));
    assert.ok(html.includes(`hreflang="x-default" href="${SITE_URL + routes.services.en}"`));
    assert.ok(html.includes(`<meta property="og:url" content="${canonical}">`));
    assert.equal(html.match(/<h1\b/g).length, 1);
    assert.ok(html.includes(`<h1>${s.hero.title}</h1>`));
    assert.ok(html.includes(`aria-label="${s.hero.crumbLabel}"><a href="/${lang}/">${s.hero.home}</a>`));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])["@graph"];
    assert.deepEqual(graph.map((n) => n["@type"]), ["Organization", "WebSite", "WebPage", "Service", "BreadcrumbList"]);
    assert.equal(graph[0]["@id"], SITE_URL + "/#organization");
    assert.equal(graph[1]["@id"], SITE_URL + "/#website");
    assert.equal(graph[3]["@id"], canonical + "#service");
    assert.equal(graph[3].hasOfferCatalog.itemListElement.length, 4);
    assert.doesNotMatch(JSON.stringify(graph), /"(price|offers|aggregateRating|review)"/);
    // Heading levels never skip.
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
    levels.forEach((level, i) => i && assert.ok(level <= levels[i - 1] + 1, `h${level} after h${levels[i - 1]}`));
  }
});

test("the offer, comparison, links and contact are readable without JavaScript", () => {
  for (const lang of langs) {
    const html = page(lang);
    const s = copy(lang);
    const n = names(lang);
    const main = html.match(/<main[\s\S]*<\/main>/)[0];
    for (const id of ["models", "finder", "comparison", "team-builder", "nearshore", "salesforce", "start", "evidence", "questions", "contact"])
      assert.ok(main.includes(` id="${id}"`), id);
    for (const m of MODELS) {
      assert.ok(main.includes(`<article id="${ANCHORS[m]}"`), m);
      assert.ok(main.includes(s.models.items[m].example));
      assert.ok(main.includes(`href="#contact" data-model="${m}"`));
    }
    // Semantic comparison with all four models and nine criteria.
    const table = main.match(/<table class="sv-table">[\s\S]*?<\/table>/)[0];
    assert.equal(table.match(/<th scope="col"/g).length, 5);
    assert.equal(table.match(/<tbody>[\s\S]*<\/tbody>/)[0].match(/<th scope="row">/g).length, 9);
    for (const m of MODELS) assert.ok(table.includes(`data-label="${n[m]}"`));
    assert.equal(table.match(new RegExp(copy(lang).compare.agreed, "g")).length, 2);
    // Interactive tools stay hidden until their script runs, with a fallback.
    assert.ok(main.includes('<form id="sv-finder" hidden'));
    assert.ok(main.includes('<fieldset class="sv-picker" hidden>'));
    assert.ok(main.includes('<div class="sv-team" hidden>'));
    assert.equal(main.match(/<noscript>/g).length, 2);
    // Five published solution and process pages; Revenue Cloud leads the platforms.
    const platforms = [...main.match(/<div class="sv-platforms">[\s\S]*?<\/section>/)[0].matchAll(/href="([^"]+)" data-route="([^"]+)"/g)];
    assert.deepEqual(platforms.map((p) => p[2]), ["revenueCloud", "nue", "salesforceCpq", "cpqMigration", "quoteToCash"]);
    for (const [, target, key] of platforms) assert.equal(target, href(key, lang));
    assert.ok(main.includes(external.appExchange));
    assert.ok(main.includes(s.evidence.note));
    assert.equal(main.match(/<details><summary>/g).length, 5, "five FAQs");
    // Contact: mailto draft, the address on screen, every required field.
    const form = main.match(/<form class="rc-inquiry[\s\S]*?<\/form>/)[0];
    assert.ok(form.includes('action="mailto:info@firstchairservices.com"'));
    assert.ok(main.includes(">info@firstchairservices.com</a>"));
    for (const id of ["sv-name", "sv-email", "sv-company", "sv-model", "sv-technology", "sv-message"])
      assert.ok(form.includes(`id="${id}"`), id);
    assert.ok(form.includes(`<option value="help">${s.lead.help}</option>`));
    // No prices, SLAs or testimonials; availability is only ever disclaimed.
    assert.doesNotMatch(main, /\$\s?\d|USD|\bSLA\b|testimonial|testimonio/i);
    for (const [phrase] of main.matchAll(/[^.>]*(guarantee|garantiza)[^.<]*/gi))
      assert.match(phrase, /\b(no|ni|sin)\b/i, phrase);
    // Every in-page anchor exists.
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `#${id}`);
    assert.doesNotMatch(html, /data-opens[^>]*href="\/(en|es)\/(services|servicios)/);
  }
});

test("the services script stores nothing and sends no entered values to analytics", () => {
  const client = readFileSync("src/client/services.js", "utf8");
  assert.doesNotMatch(client, /localStorage|sessionStorage|indexedDB|document\.cookie|pushState|searchParams/);
  for (const [, fields] of client.matchAll(/track\("[a-z_]+",\s*(\{[^}]*\})/g))
    assert.doesNotMatch(fields, /\.value\b|message|email|company|\bname\b/, fields);
  const header = readFileSync("src/client/header.js", "utf8");
  assert.ok(header.includes('event: "navigation_menu_opened"'));
});
