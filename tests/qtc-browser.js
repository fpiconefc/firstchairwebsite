import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";
export async function checkQtc(page, base, widths, shots) {
  const $ = (s) => page.locator(s);
  const fits = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      page.url() + " " + page.viewportSize().width,
    );
  for (const lang of ["en", "es"]) {
    const route = routes.quoteToCash[lang];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + route);
      await page.evaluate(() => document.fonts.ready);
      await fits();
      assert.ok(await $("#qt-quiz").isVisible());
      if (shots && [375, 1440].includes(width))
        await page.screenshot({
          path: `${shots}/qtc-${lang}-${width}.png`,
          fullPage: true,
        });
    }
    await page.setViewportSize({
      width: lang === "en" ? 1440 : 375,
      height: 850,
    });
    await page.goto(base + "/" + lang + "/");
    assert.equal(await $(".qtc-home").getAttribute("href"), route);
    if (lang === "es") await $(".site .menu").click();
    await $("#solution-toggle").press("ArrowDown");
    assert.ok(await $(".qtc-menu").isVisible());
    await $(".qtc-menu").click();
    await page.waitForURL(base + route);
    await page.evaluate(() => {
      window.qtEvents = [];
      window.addEventListener("firstchair:analytics", (e) =>
        window.qtEvents.push(e.detail),
      );
    });
    await $("[data-switch=team] button").nth(2).click();
    assert.ok(await $("#qt-team-2").isVisible());
    assert.match(
      await $("#qt-workflow-0 .qt-variance strong").innerText(),
      /2[.,]400/,
    );
    await $("[data-switch=workflow] button").first().press("ArrowRight");
    assert.ok(await $("#qt-workflow-0").isHidden());
    assert.match(
      await $("#qt-workflow-1 .qt-variance strong").innerText(),
      /0$/,
    );
    assert.ok(await $("[data-next]").isDisabled());
    for (let i = 0; i < 8; i++) {
      await $("#qt-quiz fieldset:visible input")
        .nth(i % 3)
        .check();
      await $("[data-next]").click();
      if (!i) {
        await $("[data-back]").click();
        assert.ok(await $("#qt-option-0-0").isChecked());
        await $("[data-next]").click();
      }
    }
    assert.ok(await $("#qt-result").isVisible());
    assert.equal(await $("#qt-result dd").count(), 8);
    assert.equal(await $("[data-priorities] li").count(), 3);
    await fits();
    await $("[data-review]").click();
    for (let i = 0; i < 8; i++) await $("[data-next]").click();
    assert.ok(await $("#cq-assessment").isDisabled());
    await $("#qt-share").check();
    assert.ok((await $("#cq-assessment").inputValue()).length > 40);
    await $("#cq-assessment").fill("Private note");
    await $("#cq-name").fill("Contact test");
    assert.match(await $("[data-value]").innerText(), /126[.,]000/);
    await $("#qt-input-5").fill("0");
    assert.match(await $("[data-value]").innerText(), /0$/);
    await $("#qt-input-0").fill("-1");
    assert.equal(await $("[data-value]").innerText(), "—");
    assert.ok(await $("#qt-inputs [role=alert]").isVisible());
    await $("#qt-inputs [type=reset]").click();
    assert.match(await $("[data-value]").innerText(), /126[.,]000/);
    await $("#qt-input-1").fill("34,75");
    assert.ok(await $("#qt-inputs [role=alert]").isHidden());
    await $("#calculator [data-interest]").click();
    assert.equal(await $("#cq-service").inputValue(), "automation");
    await $(".langs").click();
    await page.waitForURL(
      "**" + routes.quoteToCash[lang === "en" ? "es" : "en"] + "#contact",
    );
    assert.equal(await $("#qt-input-1").inputValue(), "34,75");
    assert.ok(await $("#qt-workflow-1").isVisible());
    assert.equal(await $("#cq-assessment").inputValue(), "Private note");
    assert.equal(await $("#cq-name").inputValue(), "Contact test");
    assert.equal(await $("#cq-service").inputValue(), "automation");
    await fits();
    await $("[data-clear]").click();
    assert.ok(await $("#cq-assessment").isDisabled());
    assert.ok(await $("[data-next]").isDisabled());
    const events = await page.evaluate(() => window.qtEvents);
    for (const event of [
      "qtc_workflow_selected",
      "qtc_assessment_completed",
      "qtc_estimate_updated",
      "talk_to_expert_click",
    ])
      assert.ok(
        events.some((e) => e.event === event),
        event,
      );
    assert.doesNotMatch(
      JSON.stringify(events),
      /lead_created|Private note|Contact test|34,75|answers/,
    );
  }
}
