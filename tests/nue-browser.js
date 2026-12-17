import assert from "node:assert/strict";
import { external, routes } from "../src/config/routes.js";

const PRIVATE = /first|last|email|company|details|Test only|qa@example/i;

export async function checkNue(page, base, widths, shots) {
  const nue = routes.nue;
  const $ = (selector) => page.locator(selector);
  const digits = async (selector) =>
    (await $(selector).first().textContent()).replace(/\D/g, "");
  const total = (model) => digits(`[data-results="${model}"] [data-total]`);
  const events = () => page.evaluate(() => window.__nue);
  const listen = () =>
    page.evaluate(() => {
      window.__nue = [];
      window.dataLayer = [];
      addEventListener("firstchair:analytics", (e) => window.__nue.push(e.detail));
    });
  const fit = async () =>
    assert.deepEqual(
      await page.evaluate(() => {
        const errors = [
          ...document.querySelectorAll(
            ".nu button,.nu a,.nu h1,.nu h2,.nu h3,.nu h4,.nu input,.nu select,.nu dd,.nu td,.nu th,.nu strong",
          ),
        ]
          // The table header is visually hidden on narrow screens, where cells carry labels.
          .filter((e) => !e.closest("thead") || e.closest("thead").getBoundingClientRect().height > 1)
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent.trim().slice(0, 35));
        if (document.documentElement.scrollWidth > innerWidth) errors.push("page overflow");
        const text = document.querySelector("main").innerText;
        if (/NaN|Infinity|undefined/.test(text)) errors.push("invalid number");
        return errors;
      }),
      [],
      page.url() + " " + page.viewportSize().width,
    );

  // Layout and content at every width, with every simulator model.
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      await page.goto(base + nue[lang]);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await $("html").getAttribute("lang"), lang);
      assert.equal(await $("h1").count(), 1);
      assert.equal(await $('[role="tab"][aria-selected="true"]').getAttribute("data-tab"), "credits");
      await fit();
      if (shots && [390, 768, 1440].includes(width))
        await page.screenshot({ path: `${shots}/nue-${lang}-${width}.png`, fullPage: true });
      for (const model of ["subscription", "usage", "hybrid", "commit", "credits"]) {
        await $(`[data-tab="${model}"]`).click();
        assert.equal(await $(".nu-panel:visible").count(), 1);
        await fit();
      }
      // The diagram is horizontal on desktop and a vertical list on narrow screens.
      const [first, last] = await page.evaluate(() =>
        ["salesforce", "rightrev"].map((key) => document.querySelector(`[data-system="${key}"]`).getBoundingClientRect().left),
      );
      if (width <= 900) assert.ok(Math.abs(first - last) < 2, "vertical diagram");
      else assert.ok(last > first + 100, "horizontal diagram");
    }
  }

  // Interaction, calculations and analytics.
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const lang of ["en", "es"]) {
    await page.goto(base + nue[lang]);
    await listen();

    // View Demo falls back to the simulator while no video is configured.
    assert.equal(await $("[data-watch]").getAttribute("href"), external.nueYoutube || "#simulator");
    if (!external.nueYoutube) {
      await $("[data-watch]").click();
      await page.waitForURL("**#simulator");
    } else {
      assert.equal(await $("[data-watch]").getAttribute("target"), "_blank");
      assert.match(await $("[data-watch]").getAttribute("rel"), /noopener/);
    }
    // Reduced motion shows the final hero state with no pause control.
    assert.equal(await digits('[data-hv="total"]'), "170000");
    assert.ok(await $("[data-pause]").isHidden());

    // Prepaid credits: $4,400 without rollover, $4,000 with it.
    assert.equal(await digits("[data-grand]"), "440000");
    assert.equal(await digits(".nu-compare [data-off]"), "440000");
    assert.equal(await digits(".nu-compare [data-on]"), "400000");
    assert.equal(await digits(".nu-compare [data-difference]"), "40000");
    assert.deepEqual(
      await $(".nu-month .nu-month-total dd").evaluateAll((els) =>
        els.map((e) => e.textContent.replace(/\D/g, "")),
      ),
      ["120000", "180000", "140000"],
    );
    await $("#nu-credits-rollover").check();
    assert.equal(await digits("[data-grand]"), "400000");
    assert.equal(await $(".nu-compare .is-current [data-on]").count(), 1);
    await $("#nu-credits-rollover").uncheck();
    assert.equal(await digits("[data-grand]"), "440000");
    // Sliders and fields stay in sync.
    await $("#nu-credits-month2").fill("10000");
    assert.equal(await $('[data-range="month2"]').inputValue(), "10000");
    assert.equal(await digits("[data-grand]"), "380000");
    await $('[data-range="month2"]').fill("13000");
    assert.equal(await $("#nu-credits-month2").inputValue(), "13000");
    assert.equal(await digits("[data-grand]"), "440000");

    // Keyboard tabs: arrows, Home and End, with roving focus.
    await $('[data-tab="credits"]').focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), "hybrid");
    await page.keyboard.press("End");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), "commit");
    await page.keyboard.press("Home");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), "subscription");
    assert.equal(await $('[role="tab"][tabindex="0"]').count(), 1);

    // Subscription, usage and hybrid defaults.
    assert.equal(await total("subscription"), "540000");
    await $("#nu-subscription-frequency").selectOption("monthly");
    assert.equal(await total("subscription"), "180000");
    await $('[data-tab="usage"]').click();
    assert.equal(await total("usage"), "95000");
    await $("#nu-usage-actual").fill("90000");
    assert.equal(await total("usage"), "50000");
    await $('[data-tab="hybrid"]').click();
    assert.equal(await total("hybrid"), "299000");

    // Minimum commitment: 700 → 1,000, 1,000 → 1,000, 1,300 → 1,300.
    await $('[data-tab="commit"]').click();
    for (const [usage, expected] of [["7000", "100000"], ["10000", "100000"], ["13000", "130000"]]) {
      await $("#nu-commit-actual").fill(usage);
      assert.equal(await total("commit"), expected);
    }

    // Invalid values are explained and keep the last valid result.
    await $("#nu-commit-actual").fill("-5");
    assert.equal(await $("#nu-commit-actual").getAttribute("aria-invalid"), "true");
    assert.ok(await $("#nu-commit-actual-error").isVisible());
    assert.equal(
      await $("#nu-commit-actual").getAttribute("aria-describedby").then((v) => v.includes("nu-commit-actual-error")),
      true,
    );
    assert.equal(await total("commit"), "130000");
    await $("#nu-commit-rate").fill("abc");
    await $("#nu-commit-rate").fill("");
    assert.ok(await $("#nu-commit-rate-error").isVisible());
    await fit();

    // Reset restores every model.
    await $("[data-reset]").click();
    assert.equal(await $("#nu-commit-actual").getAttribute("aria-invalid"), null);
    assert.ok(await $("#nu-commit-actual-error").isHidden());
    assert.equal(await total("commit"), "100000");
    assert.equal(await $("#nu-usage-actual").inputValue(), "145000");
    assert.match(await $("[data-live]").textContent(), /\S/);
    assert.equal(await $("[data-live]").getAttribute("aria-live"), "polite");

    // Industries open their scenario in the simulator.
    for (const scenario of ["subscription", "credits", "usage", "hybrid"]) {
      await $(`#industries [data-scenario="${scenario}"]`).click();
      assert.equal(await $('[role="tab"][aria-selected="true"]').getAttribute("data-tab"), scenario);
    }
    // Challenges open the matching capability.
    const opener = $("#challenges a[data-open]").first();
    const target = (await opener.getAttribute("href")).slice(1);
    await opener.click();
    assert.ok(await $(`details[id="${target}"]`).evaluate((d) => d.open));
    // Capabilities are expandable and complete in the HTML.
    assert.equal(await $("[data-capability]").count(), 6);
    await $("[data-capability] summary").first().click();
    assert.ok(await $("[data-capability]").first().evaluate((d) => d.open));
    assert.equal(await $("[data-capability] dl").count(), 6);

    // Integrations respond to mouse and keyboard.
    await $('[data-system="stripe"]').click();
    assert.equal(await $('[data-system="stripe"]').getAttribute("aria-pressed"), "true");
    assert.ok(await $('[data-system-panel="stripe"]').isVisible());
    assert.equal(await $("[data-system-panel]:visible").count(), 1);
    await $('[data-system="stripe"]').focus();
    await page.keyboard.press("ArrowDown");
    const next = await page.evaluate(() => document.activeElement.dataset.system);
    assert.notEqual(next, "stripe");
    assert.ok(await $(`[data-system-panel="${next}"]`).isVisible());
    assert.equal(await $(`[data-wire="${next}"].is-active`).count(), 1);
    assert.ok(await $(".nu-core img").isVisible());

    // Comparison: table semantics and localized destinations.
    assert.equal(await $(".nu-table th[scope=col]").count(), 3);
    assert.ok((await $(".nu-table tbody tr").count()) >= 10);
    assert.equal(
      await $('#comparison a[data-explore="0"]').getAttribute("href"),
      routes.revenueCloud[lang],
    );
    await $("#comparison").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => window.__nue.some((e) => e.event === "comparison_viewed"));

    // Service CTAs preselect the service; the simulator CTA adds the model.
    for (const link of await $("#nue-services a[data-service]").all()) {
      const choice = await link.getAttribute("data-service");
      await link.click();
      assert.equal(await $("#nu-service").inputValue(), choice);
    }
    await $("#comparison a.pill[data-service]").click();
    assert.equal(await $("#nu-service").inputValue(), "evaluation");
    // A soft CTA keeps the visitor's choice.
    await $("#home a[data-soft]").click();
    assert.equal(await $("#nu-service").inputValue(), "evaluation");
    await $('[data-tab="hybrid"]').click();
    await $("[data-from-simulator]").click();
    assert.equal(await $("#nu-service").inputValue(), "implementation");
    assert.equal(await $("#nu-model").inputValue(), "hybrid");
    await page.waitForURL("**#contact");

    // FAQ: 12 accessible accordions in 3 groups, with official sources.
    assert.equal(await $("#questions details").count(), 12);
    assert.equal(await $("#questions h3").count(), 3);
    await $("#questions summary").nth(3).focus();
    await page.keyboard.press("Enter");
    assert.ok(await $("#questions details").nth(3).evaluate((d) => d.open));
    for (const href of await $("#questions a.nu-source").evaluateAll((a) => a.map((x) => x.href)))
      assert.match(href, /^https:\/\/([a-z]+\.)?(nue\.io|salesforce\.com)\//);

    // The form validates before drafting an email and never shows success.
    await page.evaluate(() => {
      // Keep the test from opening a mail client.
      const form = document.querySelector(".nu-inquiry");
      form.setAttribute("action", "#mail");
    });
    await $(".nu-inquiry button[type=submit]").click();
    assert.equal(await $(".nu-inquiry :invalid").count() > 0, true);
    assert.ok(!(await events()).some((e) => e.event === "email_draft_requested"));
    await $("#nu-first").fill("Test only");
    await $("#nu-last").fill("Test only");
    await $("#nu-email").fill("qa@example.com");
    await $("#nu-company").fill("Test only");
    await $("#nu-details").fill("Test only");
    await $("#nu-platform").selectOption("sfcpq");

    // Language switch keeps form values, simulator state and the selected model.
    await $('[data-tab="commit"]').click();
    await $("#nu-commit-actual").fill("13000");
    await $('[data-tab="credits"]').click();
    await $("#nu-credits-rollover").check();
    await $("#nu-first").scrollIntoViewIfNeeded();
    await $(".langs").click();
    const other = lang === "en" ? "es" : "en";
    await page.waitForURL("**" + nue[other] + "*");
    assert.equal(await $("html").getAttribute("lang"), other);
    assert.ok((await $("link[rel=canonical]").getAttribute("href")).endsWith(nue[other]));
    assert.equal(await $("#nu-first").inputValue(), "Test only");
    assert.equal(await $("#nu-email").inputValue(), "qa@example.com");
    assert.equal(await $("#nu-details").inputValue(), "Test only");
    assert.equal(await $("#nu-service").inputValue(), "implementation");
    assert.equal(await $("#nu-model").inputValue(), "hybrid");
    assert.equal(await $("#nu-platform").inputValue(), "sfcpq");
    assert.equal(await $("#nu-commit-actual").inputValue(), "13000");
    assert.ok(await $("#nu-credits-rollover").isChecked());
    assert.equal(await $('[role="tab"][aria-selected="true"]').getAttribute("data-tab"), "credits");
    assert.equal(await digits("[data-grand]"), "400000");
    assert.ok(await $("#questions details").nth(3).evaluate((d) => d.open));
    assert.ok(await $("#contact").evaluate((s) => s.getBoundingClientRect().top < innerHeight));
    await page.evaluate(() => document.querySelector(".nu-inquiry").setAttribute("action", "#mail"));
    await $(".nu-inquiry button[type=submit]").click();
    await page.waitForFunction(() => window.__nue.some((e) => e.event === "email_draft_requested"));

    // Analytics: the required events, tagged with the solution and free of personal data.
    const sent = await events();
    const names = new Set(sent.map((e) => e.event));
    for (const event of [
      "view_demo_click",
      "pricing_model_selected",
      "simulator_started",
      "simulator_reset",
      "rollover_toggled",
      "capability_expanded",
      "integration_selected",
      "comparison_viewed",
      "solution_service_selected",
      "talk_to_expert_click",
      "contact_form_started",
      "email_draft_requested",
    ])
      assert.ok(names.has(event), event);
    assert.ok(sent.every((e) => e.solution === "nue"));
    for (const e of sent) {
      assert.doesNotMatch(Object.keys(e).join(" "), PRIVATE, e.event);
      assert.doesNotMatch(JSON.stringify(e), /Test only|qa@example|13000|145000/, e.event);
    }
    assert.equal((await page.evaluate(() => window.dataLayer.length)) > 0, true);
    assert.equal(await $(".nu-inquiry [role=status], .nu-success").count(), 0);
  }

  // Mobile: tabs, results and the diagram stay usable at 320.
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(base + nue.es);
  await $('[data-tab="commit"]').click();
  assert.equal(await total("commit"), "100000");
  await $('[data-system="netsuite"]').click();
  assert.ok(await $('[data-system-panel="netsuite"]').isVisible());
  await fit();

  // Every Explore Nue link reaches the localized page.
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const lang of ["en", "es"]) {
    for (const from of [`/${lang}/`, routes.revenueCloud[lang], routes.careers[lang], nue[lang]]) {
      await page.goto(base + from);
      await $('.siteFooter a[data-explore="1"]').click();
      await page.waitForURL("**" + nue[lang]);
      assert.equal(await $("dialog[open]").count(), 0);
    }
  }
}
