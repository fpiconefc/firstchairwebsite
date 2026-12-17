import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { routes, SITE_URL } from "../src/config/routes.js";
import { roles } from "../src/content/positions.js";

for (const lang of ["en", "es"]) {
  test(`Careers preview and role links (${lang})`, () => {
    const path = routes.careers[lang];
    const read = (s) => readFileSync("dist" + s + "index.html", "utf8");
    const html = read(path);
    for (const root of ["/" + lang + "/", routes.revenueCloud[lang]])
      assert.ok(read(root).includes(`href="${path}"`));
    assert.ok(html.includes(`href="/${lang}/#contact"`));
    assert.equal((html.match(/<form /g) || []).length, 1);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.equal((html.match(/<details>/g) || []).length, 8);
    assert.doesNotMatch(
      html,
      /id="(level|region|toggle-filters)"|jr-people|jr-track|data-slide/,
    );
    assert.match(html, /class="jr-steps"/);
    for (const role of roles) {
      const suffix = role.slug + "/";
      assert.ok(html.includes(`href="${path}${suffix}"`));
      const detail = read(path + suffix);
      assert.ok(
        detail.includes(`rel="canonical" href="${SITE_URL}${path}${suffix}"`),
      );
      assert.ok(detail.includes(`data-selected="${role.slug}"`));
      assert.ok(detail.includes("noindex,nofollow"));
      assert.doesNotMatch(detail, /JobPosting|type="submit"/);
      for (const l of ["en", "es"])
        assert.ok(
          detail.includes(
            `hreflang="${l}" href="${SITE_URL}${routes.careers[l]}${suffix}"`,
          ),
        );
    }
  });
}
