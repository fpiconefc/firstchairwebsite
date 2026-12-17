import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  MODELS,
  calculate,
  charge,
  commit,
  credits,
  defaults,
  hybrid,
  parseField,
  rolloverImpact,
  subscription,
  usage,
} from "../src/client/nue-math.js";
import { money, results } from "../src/client/nue-view.js";
import { routes, external, href, SITE_URL } from "../src/config/routes.js";

const content = (lang) =>
  JSON.parse(readFileSync(`src/content/nue-${lang}.json`, "utf8"));
const page = (lang) =>
  readFileSync("dist" + routes.nue[lang] + "index.html", "utf8");
const words = (text) => text.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;

test("prepaid credits without rollover bill $4,400 over three months", () => {
  const c = credits(defaults("credits"));
  assert.deepEqual(
    c.months.map((m) => m.total),
    [120000, 180000, 140000],
  );
  assert.equal(c.total, 440000);
  assert.deepEqual(
    c.months.map((m) => [m.expired, m.overage, m.rolledOver]),
    [
      [2000, 0, 0],
      [0, 3000, 0],
      [0, 1000, 0],
    ],
  );
});

test("rollover carries unused credits one month and changes the total to $4,000", () => {
  const input = { ...defaults("credits"), rollover: true };
  const c = credits(input);
  assert.deepEqual(
    c.months.map((m) => m.total),
    [120000, 140000, 140000],
  );
  assert.equal(c.total, 400000);
  assert.equal(c.months[1].carried, 2000);
  assert.equal(c.months[1].available, 12000);
  assert.equal(c.months[1].overage, 1000);
  assert.deepEqual(rolloverImpact(input), {
    off: 440000,
    on: 400000,
    difference: 40000,
  });
});

test("carried credits expire after one month and are used first", () => {
  const c = credits({
    credits: 1000,
    price: 0.1,
    rate: 0.2,
    month1: 0,
    month2: 0,
    month3: 1500,
    rollover: true,
  });
  // Month 1 credits roll into month 2, then expire unused.
  assert.equal(c.months[1].expired, 1000);
  assert.equal(c.months[2].carried, 1000);
  assert.equal(c.months[2].overage, 0);
  assert.equal(c.months[2].used, 1500);
  assert.equal(c.months[2].expired, 0);
  assert.equal(c.months[2].rolledOver, 500);
});

test("minimum commitment bills the higher of commitment and rated usage", () => {
  const cases = [
    [7000, 100000, 30000, 0],
    [10000, 100000, 0, 0],
    [13000, 130000, 0, 30000],
  ];
  for (const [actual, total, adjustment, excess] of cases) {
    const c = commit({ commitment: 1000, actual, rate: 0.1 });
    assert.equal(c.total, total);
    assert.equal(c.adjustment, adjustment);
    assert.equal(c.excess, excess);
    assert.equal(c.rated + c.adjustment, c.total);
  }
});

test("subscription, usage and hybrid defaults reconcile to the cent", () => {
  const s = subscription(defaults("subscription"));
  assert.equal(s.monthly, 180000);
  assert.equal(s.contract, 2160000);
  assert.equal(s.firstInvoice, 540000);
  assert.equal(s.invoices, 4);
  assert.equal(s.discount, 240000);
  assert.equal(
    subscription({ ...defaults("subscription"), frequency: "annually", months: 6 }).firstInvoice,
    s.monthly * 6,
  );
  const u = usage(defaults("usage"));
  assert.equal(u.billable, 45000);
  assert.equal(u.total, 95000);
  assert.equal(usage({ ...defaults("usage"), actual: 90000 }).total, 50000);
  assert.ok(usage({ ...defaults("usage"), actual: 90000 }).withinAllowance);
  const h = hybrid(defaults("hybrid"));
  assert.deepEqual([h.platform, h.users, h.usage, h.total], [200000, 75000, 24000, 299000]);
});

test("charges round once per line, half up, from sub-cent rates", () => {
  assert.equal(charge(1, 0.005), 1);
  assert.equal(charge(1, 0.0049), 0);
  assert.equal(charge(3, 0.0015), 0);
  assert.equal(charge(10, 0.0015), 2);
  assert.equal(charge(120000, 0.002), 24000);
  assert.equal(charge(3, 0.1), 30);
});

test("every model returns finite, non-negative cents across its range", () => {
  for (const model of MODELS) {
    const input = defaults(model);
    for (const scale of [0, 0.5, 1, 2]) {
      const scaled = Object.fromEntries(
        Object.entries(input).map(([key, value]) => [
          key,
          typeof value === "number" && !["months"].includes(key)
            ? Math.round(value * scale * 100) / 100
            : value,
        ]),
      );
      const json = JSON.stringify(calculate(model, scaled));
      assert.doesNotMatch(json, /null|NaN|Infinity|-\d/, `${model} ${scale}`);
    }
  }
});

test("invalid values are rejected with a reason", () => {
  assert.deepEqual(parseField("usage", "actual", ""), { error: "required" });
  assert.deepEqual(parseField("usage", "actual", "-5"), { error: "number" });
  assert.deepEqual(parseField("usage", "actual", "abc"), { error: "number" });
  assert.deepEqual(parseField("usage", "actual", "1e9"), { error: "number" });
  assert.deepEqual(parseField("subscription", "users", "2.5"), { error: "integer" });
  assert.deepEqual(parseField("subscription", "discount", "101"), { error: "max" });
  assert.deepEqual(parseField("subscription", "months", "0"), { error: "min" });
  assert.deepEqual(parseField("usage", "rate", "0.123456"), { error: "decimals" });
  // Separators are ambiguous across languages, so only plain digits are accepted.
  assert.deepEqual(parseField("usage", "actual", "145,000"), { error: "number" });
  assert.deepEqual(parseField("usage", "actual", " 145000 "), { value: 145000 });
  assert.deepEqual(parseField("credits", "rollover", true), { value: true });
});

test("amounts are formatted in USD for each language", () => {
  assert.equal(money(440000, "en"), "$4,400.00");
  assert.match(money(440000, "es"), /^US\$\s?4\.400,00$/);
  for (const lang of ["en", "es"]) {
    const view = results("credits", defaults("credits"), content(lang).simulator, lang);
    assert.match(view.html, /data-grand/);
    assert.doesNotMatch(view.html, /undefined|NaN|\{\w+\}/);
  }
});

for (const lang of ["en", "es"])
  test(`Nue.io page renders, links and describes itself correctly (${lang})`, () => {
    const route = routes.nue;
    const n = content(lang);
    assert.ok(route.published);
    const html = page(lang);
    assert.equal(html.match(/<h1[ >]/g).length, 1);
    assert.ok(html.includes(`<title>${n.meta.title.replace("&", "&amp;")}</title>`));
    assert.ok(n.meta.title.length <= 60, "title length");
    assert.ok(n.meta.description.length >= 120 && n.meta.description.length <= 160);
    assert.ok(html.includes(`rel="canonical" href="${SITE_URL}${route[lang]}"`));
    for (const key of ["en", "es", "x-default"])
      assert.ok(
        html.includes(`hreflang="${key}" href="${SITE_URL}${route[key] || route.en}"`),
        key,
      );
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
    assert.match(html, /og:title/);
    assert.doesNotMatch(html, /undefined|href="#"|href="null"|NaN/);
    assert.doesNotMatch(html, /Certified (Nue )?Partner|knowledge-center/i);
    assert.ok(html.includes(`data-watch href="${external.nueYoutube || "#simulator"}"`));
    // The Nue logo appears in the hero, the simulator, the diagram and the table.
    assert.ok(html.match(/src="\/images\/partners\/nue\.svg"/g).length >= 3);
    assert.ok(existsSync("public/images/partners/nue.svg"));

    // Sections in the required order.
    const order = ["home", "what", "challenges", "simulator", "capabilities", "industries", "integrations", "comparison", "nue-services", "questions", "contact"];
    const positions = order.map((id) => html.indexOf(`id="${id}"`));
    assert.ok(positions.every((p) => p > 0), JSON.stringify(positions));
    assert.deepEqual([...positions].sort((a, b) => a - b), positions);

    // Direct answer and FAQ length.
    assert.ok(words(n.what.answer) >= 45 && words(n.what.answer) <= 70, "answer");
    assert.equal(n.faq.items.length, 12);
    for (const [question, answer, url] of n.faq.items) {
      assert.ok(words(answer) >= 40 && words(answer) <= 100, question);
      // Questions about FirstChair's own services have no vendor source.
      if (url) assert.match(url, /^https:\/\/([a-z]+\.)?(nue\.io|salesforce\.com)\//);
    }

    // Five tabs, Prepaid Credits first selected; six capabilities fully rendered.
    assert.equal(html.match(/role="tab"/g).length, 5);
    assert.match(html, /id="nu-tab-credits"[^>]*aria-selected="true"/);
    for (const item of n.capabilities.items)
      for (const key of ["does", "problem", "implement", "example"])
        assert.ok(html.includes(item[key]), `${item.title} ${key}`);
    assert.equal(html.match(/data-system="/g).length, 8);
    assert.equal(html.match(/data-scenario="/g).length >= 4, true);

    // Structured data mirrors visible content.
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
    )["@graph"];
    assert.deepEqual(
      graph.map((o) => o["@type"]),
      ["Organization", "Service", "BreadcrumbList", "FAQPage"],
    );
    assert.equal(graph[2].itemListElement.length, 2);
    assert.equal(graph[3].mainEntity.length, 12);
    for (const q of graph[3].mainEntity)
      assert.ok(
        html.includes(`<summary>${q.name}</summary><p>${q.acceptedAnswer.text}`),
        q.name,
      );

    // Contact: mailto only, no endpoint.
    assert.match(html, /<form[^>]*action="mailto:info@firstchairservices\.com"/);
    assert.doesNotMatch(html, /fetch\(|https:\/\/[^"]*\/api\//);
    // A placeholder plus 7 services, 7 platforms and 7 models.
    for (const id of ["nu-service", "nu-platform", "nu-model"])
      assert.equal(
        html.match(new RegExp(`<select[^>]*id="${id}"[\\s\\S]*?</select>`))[0].match(/<option[ >]/g).length,
        8,
        id,
      );

    for (const [, link] of html.matchAll(/(?:src|href)="([/#][^"]*)"/g)) {
      const [path, id] = link.split("#");
      const file = "dist" + path + (path.endsWith("/") ? "index.html" : "");
      if (path) assert.ok(existsSync(file), file);
      if (id)
        assert.ok((path ? readFileSync(file, "utf8") : html).includes(`id="${id}"`), link);
    }
  });

test("every Explore Nue link opens the localized Nue page", () => {
  for (const lang of ["en", "es"]) {
    const pages = [
      "dist/" + lang + "/index.html",
      "dist" + routes.revenueCloud[lang] + "index.html",
      "dist" + routes.careers[lang] + "index.html",
      "dist" + routes.nue[lang] + "index.html",
    ];
    for (const file of pages) {
      const links = [...readFileSync(file, "utf8").matchAll(/href="([^"]+)" data-explore="1"/g)];
      assert.ok(links.length >= 1, file);
      assert.ok(links.every(([, url]) => url === href("nue", lang)), file);
    }
  }
  assert.equal(routes.nue.en, "/en/solutions/nue/");
  assert.equal(routes.nue.es, "/es/soluciones/nue/");
});
