import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { calculate, scenarios } from "../src/client/pricing.js";
import {
  SITE_URL,
  external,
  href,
  routes,
  solutionRoutes,
} from "../src/config/routes.js";
import { headerLinks, footerColumns } from "../src/config/navigation.js";

const content = (lang) =>
  JSON.parse(readFileSync(`src/content/${lang}.json`, "utf8"));
const page = (lang) => readFileSync(`dist/${lang}/index.html`, "utf8");
const langs = ["en", "es"];

test("pricing matches the four approved scenarios", () => {
  const copy = content("en");
  const outputs = [3600, 2425, 30056.4, 2880];
  for (const [index, scenario] of scenarios.entries()) {
    const result = calculate(
      index,
      scenario.defaults,
      copy.solutions.items[index].notes,
    );
    assert.ok(
      Math.abs(result.lines.at(-1) - outputs[index]) < 0.005,
      JSON.stringify(result),
    );
  }
});

test("both static languages include Home content and reference local assets", () => {
  for (const lang of langs) {
    const html = page(lang);
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(html.includes(content(lang).hero.headline[0]));
    assert.ok(html.includes("noindex,nofollow"));
    assert.doesNotMatch(
      html,
      /data:(image|font)\/|\son(?:click|input|change)=|<form\b/,
    );
    for (const [, path] of html.matchAll(
      /(?:src|href)="(\/(?:assets|images|fonts)\/[^"]+)"/g,
    )) {
      assert.ok(existsSync("dist" + path), path);
    }
  }
  assert.deepEqual(
    readFileSync("dist/index.html"),
    readFileSync("dist/en/index.html"),
  );
});

test("local clocks and time zones are removed", () => {
  for (const lang of langs) {
    const html = page(lang);
    assert.doesNotMatch(html, /data-zone=|id="clocks"|America\/[A-Z]/);
    assert.doesNotMatch(html, /Reference times|Husos horarios|usamos como referencia/);
  }
  const client = readFileSync("src/client/main.js", "utf8");
  assert.doesNotMatch(client, /updateClocks|setInterval/);
  const css = ["base", "brand", "components", "panels", "responsive", "site"]
    .map((name) => readFileSync(`src/styles/${name}.css`, "utf8"))
    .join("");
  assert.doesNotMatch(css, /#clocks/);
});

test("header has two dropdowns and one link, centered, with no removed pages", () => {
  assert.deepEqual(
    headerLinks.map((link) => link.key),
    ["solutions", "services", "resources"],
  );
  for (const lang of langs) {
    const html = page(lang);
    const nav = html.match(/<nav id="navigation"[^>]*>([\s\S]*?)<\/nav>/)[1];
    const copy = content(lang);
    const labels = [
      nav.match(/id="solution-toggle">([^<]+)/)[1],
      nav.match(/id="services-toggle">([^<]+)/)[1],
      ...[...nav.matchAll(/<a href="#[^"]+">([^<]+)<\/a>/g)].map((m) => m[1]),
    ];
    assert.deepEqual(labels, [
      copy.navigation.solutions,
      copy.navigation.services,
      copy.navigation.resources,
    ]);
    // Each button controls its own panel.
    for (const key of ["solution", "services"]) {
      assert.ok(
        nav.includes(
          `aria-expanded="false" aria-controls="${key}-menu" id="${key}-toggle"`,
        ),
      );
      assert.equal(nav.match(new RegExp(`id="${key}-menu"`, "g")).length, 1);
    }
    assert.equal((nav.match(/data-explore=/g) ?? []).length, 4);
    assert.equal((nav.match(/ data-opens/g) ?? []).length, 3);
    // Services: the index, four models and three tools on the Services page.
    const services = nav.match(/id="services-menu"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/)[0];
    const index = href("services", lang);
    const targets = [...services.matchAll(/<a[^>]* href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(targets, [
      index,
      ...["implementation", "project-augmentation", "staff-augmentation", "managed-services"].map((id) => id==="staff-augmentation" ? href("staffAugmentation",lang) : id==="managed-services" ? href("managedServices",lang) : index + "#" + id),
      ...["finder", "comparison", "team-builder"].map((id) => index + "#" + id),
      index + "#contact",
    ]);
    assert.ok(services.includes(`class="nav-index" href="${index}">${copy.servicesMenu.all}`));
    assert.doesNotMatch(services, /data-opens|data-explore/);
    assert.doesNotMatch(nav, /#stories|#about/);
    // The header sits outside the hero so it can stay sticky on the whole page.
    assert.ok(html.indexOf('<header class="site">') < html.indexOf('id="home"'));
  }
});

test("partners keep Salesforce in the center", () => {
  for (const lang of langs) {
    const order = [
      ...page(lang).matchAll(/<a class="(logik|nue|sforce|oai|anth)"/g),
    ].map((m) => m[1]);
    assert.deepEqual(order, ["logik", "nue", "sforce", "oai", "anth"]);
  }
});

test("Home has four direct solution cards and a single shared contact CTA", () => {
  for (const lang of langs) {
    const html = page(lang);
    const copy = content(lang);
    const cards = [...html.matchAll(/<a class="sol-card"([^>]+)>([\s\S]*?)<\/a>/g)];
    assert.equal(cards.length, 4);
    cards.forEach(([, attrs, card], index) => {
      const target = href(solutionRoutes[index], lang);
      assert.ok(attrs.includes(`href="${target}" data-explore="${index}"`));
      assert.ok(card.includes(copy.solutions.items[index].explore));
      assert.ok(card.includes(`<h3>${copy.solutions.items[index].tab}</h3>`));
    });
    const section = html.match(/<section id="solutions"[\s\S]*?<\/section>/)[0];
    assert.equal(section.match(/href="#contact"/g)?.length, 1);
    assert.ok(html.includes(`class="nue" href="${href('nue', lang)}"`));
    assert.doesNotMatch(html, /class="tabs"|class="ctaPair"|Discuss your project|Cuéntanos tu proyecto/);
    // Every Explore Revenue Cloud link uses the same destination.
    const revenueCloud = [...html.matchAll(/href="([^"]+)" data-explore="0"/g)];
    assert.ok(revenueCloud.length >= 4, "hero, card, experience and footer");
    assert.ok(revenueCloud.every(([, url]) => url === href("revenueCloud", lang)));
  }
  assert.equal(routes.revenueCloud.en, "/en/solutions/revenue-cloud/");
  assert.equal(routes.cpqMigration.es, "/es/soluciones/migracion-salesforce-cpq/");
});

test("experience section shows 3+ years without single-client claims", () => {
  const expected = { en: ["3+", "years"], es: ["3+", "años"] };
  for (const lang of langs) {
    const html = page(lang);
    const section = html.match(/<section class="story" id="experience">([\s\S]*?)<\/section>/)[1];
    const [value, unit] = expected[lang];
    assert.ok(section.includes(`${value}<span>${unit}</span>`));
    assert.doesNotMatch(section, />30<|months|meses|two and a half|dos años y medio|client’s|del cliente/);
    assert.ok(section.includes(content(lang).experience.title));
  }
});

test("careers section replaces the About section", () => {
  for (const lang of langs) {
    const html = page(lang);
    const copy = content(lang).careers;
    const section = html.match(/<section id="careers"[\s\S]*?<\/section>/)[0];
    assert.ok(section.includes(copy.title));
    assert.ok(section.includes(`href="${href("careers", lang)}"`));
    assert.ok(section.includes(">Missoula<") && section.includes(">Buenos Aires<"));
    assert.doesNotMatch(section, /href="#contact"/);
    assert.doesNotMatch(html, /id="about"/);
  }
});

test("footer renders configured links and hides unpublished pages", () => {
  for (const lang of langs) {
    const html = page(lang);
    const copy = content(lang).footer;
    const footer = html.match(/<footer class="siteFooter">([\s\S]*?)<\/footer>/)[1];
    for (const column of footerColumns) {
      assert.ok(footer.includes(copy.columns[column.key]));
      for (const link of column.links) {
        const target = link.route ? href(link.route, lang) : link.href;
        assert.equal(footer.includes(`>${copy.links[link.key]}</a>`), Boolean(target), link.key);
      }
    }
    // Service links go to the index and each model's section, never to a Home dialog.
    const services = footer.match(/<ul aria-labelledby="foot-services">([\s\S]*?)<\/ul>/)[1];
    const index = href("services", lang);
    assert.deepEqual(
      [...services.matchAll(/<a ([^>]*)>/g)].map((m) => m[1]),
      ["", "#implementation", "#project-augmentation", "#staff-augmentation", "#managed-services"].map(
        (hash) => `href="${hash==="#staff-augmentation"?href("staffAugmentation",lang):hash==="#managed-services"?href("managedServices",lang):index+hash}"`,
      ),
    );
    for (const key of ["privacy", "terms", "accessibility"])
      assert.ok(!footer.includes(copy.legal[key]), key);
    assert.ok(footer.includes(external.appExchange));
    assert.ok(footer.includes(external.linkedin));
    assert.ok(footer.includes("mailto:info@firstchairservices.com"));
    assert.ok(footer.includes("data-year"));
    assert.ok(footer.includes(`href="#home">${copy.top}`));
  }
});

test("internal links have destinations and no empty href", () => {
  for (const lang of langs) {
    const html = page(lang);
    assert.doesNotMatch(html, /href=""|href="#"[\s>]|href="null"|href="undefined"/);
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(ids.has(id), `#${id} in ${lang}`);
    for (const [, link] of html.matchAll(/href="(\/(?:en|es)\/[^"]*)"/g)) {
      const [path, id] = link.split("#");
      assert.ok(existsSync(`dist${path}index.html`), link);
      // A section link must point at an id on the destination page.
      if (id)
        assert.ok(
          readFileSync(`dist${path}index.html`, "utf8").includes(` id="${id}"`),
          link,
        );
    }
  }
});

test("SEO metadata, hreflang and structured data", () => {
  for (const lang of langs) {
    const html = page(lang);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE_URL}/${lang}/">`));
    for (const alt of ["en", "es"])
      assert.ok(html.includes(`hreflang="${alt}" href="${SITE_URL}/${alt}/"`));
    assert.ok(html.includes(`hreflang="x-default" href="${SITE_URL}/en/"`));
    const meta = content(lang).meta;
    assert.ok(meta.title.length <= 65 && meta.description.length <= 160);
    const json = JSON.parse(
      html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
    );
    const types = json["@graph"].map((node) => node["@type"]);
    assert.deepEqual(types, ["Organization", "WebSite", "FAQPage"]);
    assert.doesNotMatch(
      JSON.stringify(json),
      /"@type":"(?:Review|AggregateRating|JobPosting|Article|BlogPosting)"/,
    );
    const faq = json["@graph"][2].mainEntity;
    assert.equal(faq.length, content(lang).faq.items.length);
    for (const { name } of faq) assert.ok(html.includes(`<summary>${name}</summary>`));
    for (const [, alt] of html.matchAll(/<img alt="([^"]*)" src="\/images\/partners/g))
      assert.ok(alt.length > 0);
  }
});

test("resource cards keep the approved content", () => {
  for (const lang of langs) {
    const html = page(lang);
    const items = content(lang).resources.items;
    assert.equal(items.length, 2);
    for (const item of items) {
      assert.ok(item.slug && item.title && item.body);
      assert.ok(html.includes(`id="${item.slug}"`));
    }
  }
});
