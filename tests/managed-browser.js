import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";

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
      assert.equal(
        await $("#plan, #ms-plan, #ms-summary, [data-apply]").count(),
        0,
      );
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
    const next = $("#ms-assessment [data-next]");
    assert.ok(await next.isDisabled());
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
    assert.ok(await $("#ms-result [data-tasks]").isVisible());
    assert.equal(await $("#ms-result [data-option]:visible").count(), 1);
    await fits("assessment " + lang);
    for (let i = 0; i < 7; i++) {
      assert.ok(await $("#ms-stage-" + i).isVisible());
      assert.equal(await $(".ms-rail button[aria-pressed=true]").count(), 1);
      await $("[data-forward]").click();
    }
    assert.ok(await $("#ms-stage-0").isVisible());
    await $(".ms-rail button").nth(5).press("Enter");
    await $("[data-prev]").click();
    await $('#ms-result a[href="#contact"]').click();
    await page.waitForURL(base + path + "#contact");
    assert.equal(await $("#sv-message").inputValue(), "");
    await $("#sv-name").fill("Private test");
    await $("#sv-message").fill("Internal message");
    await changeLang();
    assert.ok(await $("#ms-stage-4").isVisible());
    assert.ok(await $("#ms-result").isVisible());
    assert.ok(await $('#ms-result a[href="#contact"]').isVisible());
    await changeLang();
    assert.equal(await $("#sv-message").inputValue(), "Internal message");
    assert.equal(await $("#sv-name").inputValue(), "Private test");
    await $("#sv-contact [data-copy]").click();
    const copied = await page.evaluate(() => window.copied);
    assert.match(copied, /Internal message/);
    assert.doesNotMatch(copied, /support plan|plan de soporte/i);
    await $("[data-review]").click();
    assert.ok(await $("#ms-q0-1").isChecked());
    for (let i = 0; i < 5; i++) await next.click();
    await $("[data-reset-assessment]").click();
    assert.ok(await next.isDisabled());
    const events = await page.evaluate(() => window.managedEvents);
    for (const name of [
      "managed_assessment_completed",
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
    for (const key of [
      "revenueCloud",
      "nue",
      "salesforceCpq",
      "cpqMigration",
      "quoteToCash",
    ]) {
      await page.goto(base + routes[key][lang]);
      await $(`main a[href="${path}"]`).click();
      await page.waitForURL(base + path);
      await $("#ms-assessment").waitFor();
    }
  }
  console.log("Managed Services checks passed in both languages.");
}
