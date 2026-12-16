import assert from "node:assert/strict";
import { external, routes } from "../src/config/routes.js";

export async function checkRevenue(page, base, widths, shots) {
  const rc = routes.revenueCloud;
  const field = (s) => page.locator(s);
  const value = async (key) =>
    (await field(`[data-amount="${key}"]`).first().textContent()).replace(
      /\D/g,
      "",
    );
  const fit = async () =>
    assert.deepEqual(
      await page.evaluate(() => {
        const errors = [
          ...document.querySelectorAll(
            ".rc button,.rc a,.rc h1,.rc h2,.rc h3,.rc .rc-line,.rc input,.rc select",
          ),
        ]
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent.slice(0, 35));
        if (document.documentElement.scrollWidth > innerWidth)
          errors.push("page overflow");
        return errors;
      }),
      [],
      page.url() + " " + page.viewportSize().width,
    );
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      await page.goto(base + rc[lang]);
      await page.evaluate(() => document.fonts.ready);
      await fit();
      if (shots && [390, 1440].includes(width)) {
        await page.screenshot({
          path: `${shots}/revenue-${lang}-${width}.png`,
          fullPage: true,
        });
      }
      assert.equal(await field("html").getAttribute("lang"), lang);
      assert.equal(
        await field("[data-watch]").getAttribute("href"),
        external.youtube || "#walkthrough",
      );
      if (!external.youtube) await field("[data-watch]").click();
      assert.equal(await value("first"), "3600");
      await field('[data-jump="8"]').click();
      assert.equal(
        await field('[data-choice="stage"][aria-pressed="true"]').getAttribute(
          "data-index",
        ),
        "8",
      );
      await field("[data-next]").click();
      await field("#walkthrough [data-switch=amend]").check();
      await field("#walkthrough [data-switch=paid]").check();
      await field("#walkthrough [data-switch=renew]").check();
      assert.equal(await value("added"), "2160");
      assert.equal(await value("balance"), "0");
      assert.equal(await value("renewal"), "15120");
      await field("#cycle").selectOption("0");
      assert.equal(await field("[data-calendar] strong").count(), 2);
      await field("#cycle").selectOption("2");
      assert.equal(await field("[data-calendar] strong").count(), 12);
      await field("#discount").fill("25");
      await field("#seats").fill("100");
      await fit();
      for (let i = 0; i < 6; i++) {
        await field(`[data-choice=tab][data-index="${i}"]`).click();
        assert.equal(await field('[data-panel="tab"]:visible').count(), 1);
        await fit();
      }
      await field('[data-choice=tab][data-index="2"]').click();
      await field("#calls").fill("100000");
      assert.equal(await value("usage"), "500");
      await field("#calls").fill("145000");
      assert.equal(await value("usage"), "950");
      await field("[data-model='2']").click();
      await field("[data-choice=system][data-index='3']").click();
      await field("#rc-services [data-interest='2']").click();
      assert.equal(await field("#interest").inputValue(), "2");
      assert.equal(await field("#model").inputValue(), "2");
      await field('input[name="name"]').fill("Test only");
      await field("details summary").first().click();
      await field(".langs").click();
      const other = lang === "en" ? "es" : "en";
      await page.waitForURL("**" + rc[other] + "*");
      assert.equal(await field("html").getAttribute("lang"), other);
      assert.equal(await field('input[name="name"]').inputValue(), "Test only");
      assert.equal(await field("#model").inputValue(), "2");
      assert.equal(await field("#interest").inputValue(), "2");
      assert.equal(await field("#seats").inputValue(), "100");
      assert.ok(await field("[data-switch=amend]").first().isChecked());
      assert.ok(
        await field("details")
          .first()
          .evaluate((el) => el.open),
      );
      assert.ok(
        (await field("link[rel=canonical]").getAttribute("href")).endsWith(
          rc[other],
        ),
      );
      await field("[data-reset]").click();
      assert.equal(await value("total"), "11700");
      await field(".siteFooter").scrollIntoViewIfNeeded();
      assert.equal((await field(".site").boundingBox()).y, 0);
    }
  }
}
