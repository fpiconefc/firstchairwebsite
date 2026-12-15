import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { calculate, scenarios } from "../src/client/pricing.js";

const content = (lang) =>
  JSON.parse(readFileSync(`src/content/${lang}.json`, "utf8"));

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
  for (const lang of ["en", "es"]) {
    const html = readFileSync(`dist/${lang}/index.html`, "utf8");
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(html.includes(content(lang).hero.headline[0]));
    assert.ok(html.includes("noindex,nofollow"));
    assert.equal((html.match(/data-zone=/g) ?? []).length, 6);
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
