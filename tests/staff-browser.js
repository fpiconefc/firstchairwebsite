import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";
export async function checkStaff(page, base, widths, shots) {
  const $ = (s) => page.locator(s);
  const fits = async (name) => {
    const report = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth - innerWidth,
      clipped: [...document.querySelectorAll(".sa a, .sa button")]
        .filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.textContent.trim()),
    }));
    assert.deepEqual(
      report,
      { width: 0, clipped: [] },
      name + " " + JSON.stringify(report),
    );
  };
  for (const lang of ["en", "es"]) {
    const path = routes.staffAugmentation[lang];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + path);
      await page.waitForSelector(".sa-options:not([hidden])");
      await page.evaluate(() => document.fonts.ready);
      await fits(lang + width);
      assert.equal(await $("#sa-select").isVisible(), width <= 920);
      assert.equal(await $(".sa-desktop").isVisible(), width > 920);
      if (shots && [1440, 375].includes(width))
        await page.screenshot({
          path: `${shots}/staff-${lang}-${width}.png`,
          fullPage: true,
        });
      await $("[data-example]").click();
      assert.equal(await $("[data-people]").innerText(), "6");
      assert.equal(await $("[data-fte]").innerText(), "5");
      await fits("example " + width);
    }
    const width = lang === "es" ? 375 : 1440;
    await page.setViewportSize({ width, height: 850 });
    await page.goto(base + "/" + lang + "/");
    await $("#staff-augmentation").click();
    await page.waitForURL(base + path);
    await page.evaluate(() => {
      window.staffEvents = [];
      window.addEventListener("firstchair:analytics", (e) =>
        window.staffEvents.push(e.detail),
      );
    });
    await $("[data-node='2']").click();
    assert.ok(await $("#sa-task span").nth(2).isVisible());
    if (width > 920) await $("[data-role='2']").press("ArrowDown");
    else await $("#sa-select").selectOption("6");
    assert.ok(await $("#sa-panel-6").isVisible());
    await $("#sa-panel-6 [data-profile]").click();
    assert.equal(await $("#sa-profile").inputValue(), "6");
    await $("#sv-message").fill("Private test");
    await $("#sa-panel-6 [data-add-role]").click();
    assert.equal(await $("#sv-count-6").inputValue(), "1");
    await $("#sa-insert").selectOption("2");
    await $("#sv-count-2").fill("11");
    assert.ok(await $("#sv-count-error-2").isVisible());
    await $("#sv-count-2").fill("2");
    await $("#sv-ded-2").selectOption("50");
    assert.equal(await $("[data-fte]").innerText(), "2");
    await $("#sv-team [data-reset]").click();
    await $("[data-request]").click();
    assert.equal(await $("#sa-block").isVisible(), false);
    const next = $("#sv-finder [data-next]");
    assert.ok(await next.isDisabled());
    for (const [i, v] of [2, 0, 2, 2, 0].entries()) {
      await $(`#sa-q${i}-${v}`).check();
      if (i === 1) {
        await $("[data-prev]").click();
        assert.ok(await $("#sa-q0-2").isChecked());
        await next.click();
      }
      if (i === 4) {
        await $("#sa-q4-10").check();
        assert.ok(!(await $("#sa-q4-0").isChecked()));
        await $("#sa-q4-0").check();
        assert.ok(!(await $("#sa-q4-10").isChecked()));
      }
      await next.click();
    }
    await fits("result " + lang);
    assert.match(await $(".sa-match h3").first().innerText(), /Revenue Cloud/);
    await $(".sa-match [data-add-role]").first().click();
    assert.equal(await $("#sa-level-7").inputValue(), "3");
    assert.equal(await $("#sa-focus-7").inputValue(), "revenueCloud");
    await $("#sv-team-duration").selectOption("long");
    await $("[data-request]").click();
    assert.equal(await $("#sa-profile").inputValue(), "7");
    assert.equal(await $("#sa-rank").inputValue(), "3");
    assert.equal(await $("#sv-technology").inputValue(), "revenueCloud");
    assert.equal(await $("#sa-duration").inputValue(), "long");
    assert.match(await $("#sa-summary").inputValue(), /Revenue Cloud/);
    await $("#sv-name").fill("Contact test");
    await $("#sa-summary").fill("Edited team");
    await $(".langs").click();
    await page.waitForFunction(
      (lang) => document.documentElement.lang !== lang,
      lang,
    );
    assert.equal(await $("#sa-summary").inputValue(), "Edited team");
    assert.equal(await $("#sv-message").inputValue(), "Private test");
    assert.equal(await $("#sv-name").inputValue(), "Contact test");
    assert.equal(await $("#sa-level-7").inputValue(), "3");
    assert.ok(await $("#sa-panel-6").isVisible());
    assert.ok(await $(".sa-match").first().isVisible());
    await fits("translation");
    await $("[data-review]").click();
    assert.ok(await $("#sa-q0-2").isChecked());
    for (let i = 0; i < 5; i++) await next.click();
    await $("[data-reset-finder]").click();
    assert.ok(await next.isDisabled());
    const events = await page.evaluate(() => window.staffEvents);
    for (const name of [
      "staff_role_added",
      "staff_profile_requested",
      "staff_finder_completed",
      "services_team_configured",
    ])
      assert.ok(
        events.some((e) => e.event === name),
        name,
      );
    assert.doesNotMatch(
      JSON.stringify(events),
      /Private test|Edited team|Contact test|answers|lead_created/,
    );
    await page.goto(base + routes.nue[lang]);
    await $(`main a[href="${path}#focus-nue"]`).click();
    await page.waitForSelector(".sa-options:not([hidden])");
    assert.ok(await $("#sa-panel-9").isVisible());
    assert.equal(await $("#sv-team-technology").inputValue(), "nue");
  }
}
