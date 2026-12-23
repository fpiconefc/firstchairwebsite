import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";
export async function checkMigration(page, base, widths, shots) {
  const $ = (s) => page.locator(s);
  for (const lang of ["en", "es"]) {
    const route = routes.cpqMigration[lang];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + route);
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        lang + width,
      );
      assert.ok(await $("#mg-form").isVisible());
      if (shots && [375, 1440].includes(width))
        await page.screenshot({
          path: `${shots}/migration-${lang}-${width}.png`,
          fullPage: true,
        });
    }
    await page.setViewportSize({
      width: lang === "en" ? 1440 : 375,
      height: 850,
    });
    await page.evaluate(() => {
      window.mgEvents = [];
      window.addEventListener("firstchair:analytics", (e) =>
        window.mgEvents.push(e.detail),
      );
    });
    await $('[data-destination="1"]').click();
    assert.equal(await $("[data-target]").innerText(), "Nue.io");
    await $('[data-item="6"]').click();
    assert.ok(await $('[data-map="6"] [data-tip="1"]').isVisible());
    await $('[data-platform="0"]').click();
    assert.ok(await $('[data-map="6"] [data-tip="0"]').isVisible());
    assert.ok(await $("[data-next]").isDisabled());
    for (let i = 0; i < 7; i++) {
      await $("fieldset:visible input").last().check();
      await $("[data-next]").click();
      if (i === 0) {
        await $("[data-back]").click();
        assert.ok(await $("fieldset:visible input").last().isChecked());
        await $("[data-next]").click();
      }
    }
    assert.ok(await $("#mg-result").isVisible());
    assert.ok(await $("#cq-assessment").isDisabled());
    await $("#mg-include").check();
    assert.ok((await $("#cq-assessment").inputValue()).length > 30);
    await $("#cq-assessment").fill("Private note");
    await $("#cq-name").fill("Contact test");
    await $("[data-replay]").click();
    assert.match(await $("[data-output] strong").innerText(), /18[.,]900/);
    for (let i = 0; i < 3; i++) {
      await $(`[data-scenario="${i}"]`).click();
      await $(`#mg-rule-${i}`).selectOption("1");
      assert.ok(await $(".mg-fail").isVisible());
      await $("[data-case]:visible [type=reset]").click();
      assert.equal(await $(".mg-fail").count(), 0);
    }
    await $("#mg-2-seats").fill("0");
    assert.equal(await $("[data-output] table").count(), 0);
    await $("#mg-2-seats").fill("321");
    await $("#mg-2-seats").blur();
    await $("#strategy details summary").nth(2).click();
    await $("#estimate .pill").click();
    assert.equal(await $("#cq-service").inputValue(), "estimate");
    assert.equal(
      await $(".cq-inquiry").evaluate((f) => f.checkValidity()),
      false,
    );
    await $(".langs").click();
    const other = lang === "en" ? "es" : "en";
    await page.waitForURL("**" + routes.cpqMigration[other] + "#contact");
    assert.equal(await $("#cq-assessment").inputValue(), "Private note");
    assert.equal(await $("#cq-name").inputValue(), "Contact test");
    assert.equal(await $("#mg-2-seats").inputValue(), "321");
    assert.ok(await $("#mg-2-seats").isVisible());
    assert.equal(await $("#cq-service").inputValue(), "estimate");
    await $("[data-restart]").click();
    assert.ok(await $("#cq-assessment").isDisabled());
    assert.ok(await $("[data-next]").isDisabled());
    const events = await page.evaluate(() => window.mgEvents);
    for (const name of [
      "migration_assessment_completed",
      "migration_path_selected",
      "migration_simulator_started",
      "migration_scenario_completed",
      "migration_strategy_selected",
      "talk_to_expert_click",
      "contact_form_started",
    ])
      assert.ok(
        events.some((e) => e.event === name),
        name,
      );
    assert.doesNotMatch(
      JSON.stringify(events),
      /lead_created|Private note|Contact test|321|answers/,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
}
