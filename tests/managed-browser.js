import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";
import { entryPoints, requirements } from "../src/client/managed-model.js";

export async function checkManaged(page, base, widths, shots) {
  const $ = (s) => page.locator(s);
  const fits = async (label) =>
    assert.deepEqual(
      await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: [
          ...document.querySelectorAll(
            ".ms button,.ms a,.ms-rail,.ms label,.ms dt,.ms dd",
          ),
        ]
          .filter(
            (el) => el.offsetParent && el.scrollWidth > el.clientWidth + 2,
          )
          .map((el) => el.textContent.trim()),
      })),
      { overflow: 0, clipped: [] },
      label,
    );
  async function changeLang() {
    const lang = await $("html").getAttribute("lang");
    await $(".langs").click();
    await page.waitForFunction(
      (old) => document.documentElement.lang !== old,
      lang,
    );
  }
  for (const lang of ["en", "es"]) {
    const path = routes.managedServices[lang];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + path);
      await $("#ms-assessment").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await fits(lang + " " + width);
      if (shots && [1440, 375].includes(width))
        await page.screenshot({
          path: `${shots}/managed-${lang}-${width}.png`,
          fullPage: true,
        });
      await $(".ms-rail button").nth(4).click();
      assert.ok(await $("#ms-stage-4").isVisible());
      await $("#ms-products-revenueCloud").check();
      await $("#ms-work-integration").check();
      await $("#ms-coverage").selectOption("3");
      await fits("interactive " + lang + " " + width);
    }
    await page.setViewportSize({
      width: lang === "es" ? 375 : 1440,
      height: 860,
    });
    await page.goto(base + "/" + lang + "/");
    await $("#managed-services").click();
    await page.waitForURL(base + path);
    await $("#ms-assessment").waitFor();
    await page.evaluate(() => {
      window.managedEvents = [];
      window.addEventListener("firstchair:analytics", (e) =>
        window.managedEvents.push(e.detail),
      );
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text) => {
            window.copied = text;
          },
        },
      });
    });
    assert.ok(await $("[data-request]").isDisabled());
    const next = $("#ms-assessment [data-next]");
    assert.ok(await next.isDisabled());
    await $("#ms-work-handover").check();
    for (const [i, j] of [1, 2, 1, 2, 0].entries()) {
      await $("#ms-q" + i + "-" + j).check();
      if (i === 1) {
        await changeLang();
        assert.ok(await $("#ms-q1-2").isChecked());
        await $("#ms-assessment [data-back]").click();
        assert.ok(await $("#ms-q0-1").isChecked());
        await next.click();
        await changeLang();
      }
      await next.click();
    }
    await $("#ms-result [data-apply]").click();
    assert.equal(await $('#ms-plan [name="work"]:checked').count(), 5);
    assert.equal(await $("#ms-requests").inputValue(), "");
    await $("#ms-products-nue").check();
    await $("#ms-products-salesforceCpq").check();
    for (const field of requirements) await $("#ms-" + field).selectOption("1");
    await fits("configured " + lang);
    for (let i = 0; i < 7; i++) {
      assert.ok(await $("#ms-stage-" + i).isVisible());
      assert.equal(await $(".ms-rail button[aria-pressed=true]").count(), 1);
      await $("[data-forward]").click();
    }
    assert.ok(await $("#ms-stage-0").isVisible());
    await $(".ms-rail button").nth(5).press("Enter");
    await $("[data-prev]").click();
    await $("[data-request]").click();
    const summary = $("#ms-summary");
    const original = await summary.inputValue();
    assert.match(original, /Nue\.io/);
    assert.equal(original.split("\n").length, 8);
    await $("#sv-name").fill("Private test");
    await $("#sv-message").fill("Internal message");
    await changeLang();
    assert.notEqual(await summary.inputValue(), original);
    assert.ok(await $("#ms-stage-4").isVisible());
    assert.ok(await $("#ms-result").isVisible());
    assert.equal(await $("#ms-development").inputValue(), "1");
    await summary.fill("Manual update");
    await changeLang();
    assert.equal(await summary.inputValue(), "Manual update");
    assert.equal(await $("#sv-name").inputValue(), "Private test");
    page.once("dialog", (d) => d.dismiss());
    await $("[data-request]").click();
    assert.equal(await summary.inputValue(), "Manual update");
    page.once("dialog", (d) => d.accept());
    await $("[data-request]").click();
    assert.equal(await summary.inputValue(), original);
    await $("#sv-contact [data-copy]").click();
    const copied = await page.evaluate(() => window.copied);
    assert.match(copied, /Internal message/);
    assert.equal(copied.match(/Nue\.io/g).length, 1);
    assert.notEqual(
      await $("#ms-remove").evaluate((el) => getComputedStyle(el).color),
      "rgb(255, 255, 255)",
    );
    await $("#ms-remove").click();
    assert.ok(await summary.isHidden());
    await $("#ms-plan [data-plan-reset]").click();
    assert.ok(await $("[data-request]").isDisabled());
    await $("[data-review]").click();
    assert.ok(await $("#ms-q0-1").isChecked());
    for (let i = 0; i < 5; i++) await next.click();
    await $("[data-reset-assessment]").click();
    assert.ok(await next.isDisabled());
    const events = await page.evaluate(() => window.managedEvents);
    for (const name of [
      "managed_assessment_completed",
      "managed_suggestions_applied",
      "managed_plan_attached",
      "managed_incident_closure_viewed",
      "services_message_copied",
    ])
      assert.ok(
        events.some((e) => e.event === name),
        name,
      );
    assert.doesNotMatch(
      JSON.stringify(events),
      /Private test|Manual update|Internal message|Nue\.io|answers|lead_created/,
    );
    for (const [key, products] of Object.entries(entryPoints)) {
      await page.goto(base + routes[key][lang]);
      await $(`main a[href="${path}#support-${key}"]`).click();
      await $("#ms-plan").waitFor();
      for (const id of products) {
        const check = $("#ms-products-" + id);
        assert.ok(await check.isChecked(), key);
        await check.uncheck();
        await changeLang();
        assert.ok(!(await check.isChecked()));
      }
    }
  }
  console.log("Managed Services checks passed in both languages.");
}
