import assert from "node:assert/strict";
import { external, routes } from "../src/config/routes.js";

const PRIVATE = /name|email|company|details|answer|Test only|qa@example/i;
const REQUIRED = [
  "cpq_demo_click",
  "cpq_simulator_start",
  "cpq_scenario_change",
  "cpq_configuration_complete",
  "cpq_health_check_start",
  "cpq_health_check_complete",
  "cpq_health_check_cta_click",
  "cpq_service_cta_click",
  "cpq_contact_start",
  "cpq_contact_submit_attempt",
  "cpq_migration_click",
  "cpq_revenue_cloud_click",
  "cpq_nue_click",
];

export async function checkCpq(page, base, widths, shots) {
  const cpq = routes.salesforceCpq;
  const $ = (selector) => page.locator(selector);
  const digits = async (selector) =>
    (await $(selector).first().textContent()).replace(/\D/g, "");
  const events = () => page.evaluate(() => window.__cpq);
  const listen = () =>
    page.evaluate(() => {
      window.__cpq = [];
      window.dataLayer = [];
      addEventListener("firstchair:analytics", (e) => window.__cpq.push(e.detail));
    });
  const selected = (selector = "[data-tab]") =>
    page.locator(`${selector}[aria-selected="true"]`).getAttribute(selector.slice(1, -1));
  const fit = async () =>
    assert.deepEqual(
      await page.evaluate(() => {
        const errors = [
          ...document.querySelectorAll(
            ".cq button,.cq a,.cq h1,.cq h2,.cq h3,.cq h4,.cq input,.cq select,.cq dd,.cq td,.cq th,.cq strong,.cq label",
          ),
        ]
          // The table header is visually hidden on narrow screens, where cells carry labels.
          .filter((e) => !e.closest("thead") || e.closest("thead").getBoundingClientRect().height > 1)
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent.trim().slice(0, 35));
        if (document.documentElement.scrollWidth > innerWidth) errors.push("page overflow");
        // Touch targets: interactive controls are at least 44px tall.
        for (const el of document.querySelectorAll(
          ".cq [role=tab], .cq [data-system], .cq-hc-nav button, .cq-answers label, .cq-choice label, .cq-check, .cq-explore a, .nu-pause",
        )) {
          const box = el.getBoundingClientRect();
          if (box.height && box.height < 43.5) errors.push("small target " + el.textContent.trim().slice(0, 25));
        }
        const text = document.querySelector("main").innerText;
        if (/NaN|Infinity|undefined|\{\w+\}/.test(text)) errors.push("invalid text");
        return errors;
      }),
      [],
      page.url() + " " + page.viewportSize().width,
    );

  // Layout and content at every width, in both languages, with every scenario.
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      await page.goto(base + cpq[lang]);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await $("html").getAttribute("lang"), lang);
      assert.equal(await $("h1").count(), 1);
      assert.equal(await selected(), "waterfall");
      await fit();
      if (shots && [390, 768, 1440].includes(width))
        await page.screenshot({ path: `${shots}/cpq-${lang}-${width}.png`, fullPage: true });
      for (const scenario of ["configuration", "approval", "amendment", "waterfall"]) {
        await $(`[data-tab="${scenario}"]`).click();
        assert.equal(await $(".cq-panel:visible").count(), 1);
        await fit();
      }
      // The diagram is horizontal on desktop and a vertical list on narrow screens.
      const [first, last] = await page.evaluate(() =>
        ["crm", "billing"].map((key) => document.querySelector(`[data-system="${key}"]`).getBoundingClientRect().left),
      );
      if (width <= 900) assert.ok(Math.abs(first - last) < 2, "vertical diagram");
      else assert.ok(last > first + 100, "horizontal diagram");
      // The lifecycle is a horizontal timeline on desktop and vertical on mobile.
      const [jan, apr] = await page.evaluate(() =>
        [0, 1].map((i) => document.querySelector(`[data-life="${i}"]`).getBoundingClientRect().top),
      );
      if (width <= 900) assert.ok(apr > jan + 20, "vertical lifecycle");
      else assert.ok(Math.abs(apr - jan) < 2, "horizontal lifecycle");
    }
  }

  // Interaction, calculations and analytics.
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const lang of ["en", "es"]) {
    await page.goto(base + cpq[lang]);
    await listen();

    // Reduced motion shows the complete quote with no pause control.
    assert.equal(await $("[data-quote]").getAttribute("data-step"), "5");
    assert.ok(await $("[data-pause]").isHidden());
    assert.equal(await $("[data-quote] .is-hidden").count(), 0);
    assert.equal(await digits(".cq-qtotal strong"), "5278500");
    // The hero uses the official Salesforce logo at its own ratio.
    const ratio = await $(".cq-quote .cq-logo").evaluate((img) => img.getBoundingClientRect().width / img.getBoundingClientRect().height);
    assert.ok(Math.abs(ratio - 999 / 699.242) < 0.05, "logo ratio " + ratio);

    // View Demo falls back to the simulator while no video is configured.
    assert.equal(await $("[data-watch]").getAttribute("href"), external.cpqYoutube || "#simulator");
    if (!external.cpqYoutube) {
      await $("[data-watch]").click();
      await page.waitForURL("**#simulator");
    }

    // Product status links to the official Salesforce page in a new tab.
    const official = $('#status a[href^="https://www.salesforce.com/"]');
    assert.equal(await official.getAttribute("target"), "_blank");
    assert.match(await official.getAttribute("rel"), /noopener/);

    // Challenges expand to show how FirstChair helps.
    await $("#challenges summary").first().click();
    assert.ok(await $("#challenges details").first().evaluate((d) => d.open));

    // Price waterfall: $7,310.25 net, 26.9% effective discount.
    assert.equal(await digits('[data-value="netTotal"]'), "731025");
    assert.equal(await $("[data-stage]").count(), 7);
    await $("#cq-waterfall-contracted").fill("");
    assert.equal(await $("#cq-waterfall-contracted").getAttribute("aria-invalid"), null);
    assert.notEqual(await digits('[data-value="netTotal"]'), "731025");
    await $("#cq-waterfall-volume").fill("150");
    assert.equal(await $("#cq-waterfall-volume").getAttribute("aria-invalid"), "true");
    assert.ok(await $("#cq-waterfall-volume-error").isVisible());
    assert.ok(await $('[data-config="waterfall"] .nu-invalid').isVisible());
    await $('[data-reset="waterfall"]').click();
    assert.equal(await digits('[data-value="netTotal"]'), "731025");
    assert.equal(await $("#cq-waterfall-contracted").inputValue(), "95");
    assert.ok(await $("#cq-waterfall-volume-error").isHidden());

    // Keyboard tabs: arrows, Home and End, with roving focus.
    await $('[data-tab="waterfall"]').focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), "approval");
    await page.keyboard.press("End");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), "amendment");
    await page.keyboard.press("Home");
    assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), "configuration");
    assert.equal(await $('.cq-tabs [role="tab"][tabindex="0"]').count(), 1);

    // Configuration: totals, validation rule and selection rule.
    assert.equal(await digits('[data-total="firstYear"]'), "8370000");
    assert.equal(await $("[data-status]").getAttribute("data-status"), "valid");
    await $('label:has(#cq-configuration-edition-standard)').click();
    assert.equal(await $("[data-status]").getAttribute("data-status"), "blocked");
    assert.equal(await $('[data-line="analytics"][data-conflict]').count(), 1);
    await $("[data-switch-edition]").click();
    assert.equal(await $("[data-status]").getAttribute("data-status"), "valid");
    assert.ok(await $("#cq-configuration-edition-enterprise").isChecked());
    await $('label:has(#cq-configuration-support-standard)').click();
    await $("#cq-configuration-licenses").fill("600");
    assert.equal(await $("[data-status]").getAttribute("data-status"), "adjusted");
    assert.ok(await $("#cq-configuration-support-standard").isDisabled());
    assert.ok(await $("#cq-configuration-support-premium").isChecked());
    assert.ok(await $("#cq-configuration-support-note").isVisible());
    assert.equal(await digits('[data-total="firstYear"]'), "48870000");
    await $("#cq-configuration-licenses").fill("100");
    assert.ok(await $("#cq-configuration-support-standard").isChecked());
    assert.ok(await $("#cq-configuration-support-note").isHidden());
    await $('[data-reset="configuration"]').click();
    assert.equal(await digits('[data-total="firstYear"]'), "8370000");

    // Approvals: Director by default, Manager at 19.25%, VP above 30%.
    await $('[data-tab="approval"]').click();
    assert.equal(await $('[data-value="level"]').getAttribute("data-level"), "director");
    assert.equal(await $('.cq-path [aria-current="step"]').getAttribute("data-level"), "director");
    assert.equal(await digits('[data-results="approval"] [data-total]'), "5278500");
    await $("#cq-approval-additional").fill(lang === "es" ? "17,65" : "17.65");
    assert.equal(await digits('[data-results="approval"] [data-value="effective"]'), "300025");
    assert.equal(await $('[data-value="level"]').getAttribute("data-level"), "vp");
    await $("#cq-approval-additional").fill("5");
    assert.equal(await $('[data-value="level"]').getAttribute("data-level"), "manager");
    await $("#cq-approval-licenses").fill("10");
    await $("#cq-approval-additional").fill("30.01");
    assert.equal(await $('[data-value="level"]').getAttribute("data-level"), "vp");
    await $("#cq-approval-additional").fill("30");
    assert.equal(await $('[data-value="level"]').getAttribute("data-level"), "director");

    // Amendments: a remaining term longer than the contract is explained, then fixed.
    await $('[data-tab="amendment"]').click();
    assert.equal(await digits('[data-value="updated"]'), "6750000");
    await $("#cq-amendment-remaining").fill("0");
    assert.equal(await digits('[data-value="updated"]'), "6000000");
    assert.equal(await digits('[data-value="renewal"]'), "7500000");
    assert.equal(await $('.cq-timeline [data-event="change"]').count(), 0);
    assert.doesNotMatch(await $(".cq-timeline").innerText(), /Month 13|Mes 13/);
    await $("#cq-amendment-remaining").fill("6");
    assert.equal(await $('.cq-timeline [data-event="change"]').count(), 1);
    await $("#cq-amendment-remaining").fill("13");
    assert.equal(await $("#cq-amendment-remaining").getAttribute("aria-invalid"), "true");
    assert.equal(await digits('[data-value="updated"]'), "6750000");
    await $("#cq-amendment-months").fill("24");
    assert.equal(await $("#cq-amendment-remaining").getAttribute("aria-invalid"), null);
    assert.equal(await digits('[data-value="updated"]'), "13625000");
    await $('[data-reset="amendment"]').click();
    assert.equal(await digits('[data-value="updated"]'), "6750000");
    assert.match(await $("[data-live]").textContent(), /\S/);
    assert.equal(await $("[data-live]").getAttribute("aria-live"), "polite");

    // Capabilities: vertical tabs with keyboard support, complete content.
    assert.equal(await selected("[data-cap]"), "0");
    await $('[data-cap="0"]').focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await selected("[data-cap]"), "1");
    assert.ok(await $("#pricing").isVisible());
    await $('[data-cap="3"]').click();
    assert.ok(await $("#approvals .nu-type").isVisible());
    assert.equal(await $("[data-cap-panel]:visible").count(), 1);

    // Health check: one question at a time, an answer is required to continue.
    await $("[data-health-next]").click();
    assert.ok(await $("[data-health-hint]").isVisible());
    const answers = [2, 1, 0, 2, 1, 0];
    const keys = ["pricing", "performance", "configuration", "approvals", "contracts", "maintainability"];
    for (const [i, value] of answers.entries()) {
      assert.equal(await $("[data-question]:visible").getAttribute("data-question"), String(i));
      await $(`label:has(#cq-health-${keys[i]}-${value})`).click();
      if (i === 2) {
        // Previous keeps the earlier answer.
        await $("[data-health-prev]").click();
        assert.ok(await $(`#cq-health-${keys[1]}-1`).isChecked());
        await $("[data-health-next]").click();
      }
      await $("[data-health-next]").click();
    }
    assert.ok(await $("[data-health-results]").isVisible());
    assert.ok(await $("[data-health-results]").evaluate((el) => el === document.activeElement));
    assert.deepEqual(
      await $("[data-recs] li").evaluateAll((li) => li.map((x) => x.dataset.rec)),
      ["pricing", "approvals", "performance"],
    );
    assert.equal(await $('[data-category="pricing"]').getAttribute("data-state"), "priority");
    assert.equal(await $('[data-category="configuration"]').getAttribute("data-state"), "healthy");
    await $("[data-health-cta]").click();
    assert.equal(await $("#cq-service").inputValue(), "health");
    await $("[data-health-summary]").click();
    assert.ok(await $("[data-summary-done]").isVisible());
    const assessment = $("#cq-assessment");
    assert.ok(await assessment.isVisible());
    assert.equal(await $("#cq-details").inputValue(), "");
    const original = await assessment.inputValue();
    assert.equal(original.split("\n").length, 6);
    await assessment.fill(original + "\nEdited");
    await $("[data-health-summary]").click();
    assert.equal(await assessment.inputValue(), original + "\nEdited");

    // Contract lifecycle: five events, keyboard tabs, totals.
    assert.equal(await selected("[data-life]"), "0");
    await $('[data-life="0"]').focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await selected("[data-life]"), "1");
    await $('[data-life="4"]').click();
    assert.equal(await digits("#cq-life-4 .is-key strong"), "9600000");
    assert.equal(await $("[data-life-panel]:visible").count(), 1);

    // Integrations respond to mouse and keyboard; Salesforce sits in the center.
    await $('[data-system="billing"]').click();
    assert.equal(await $('[data-system="billing"]').getAttribute("aria-pressed"), "true");
    assert.ok(await $('[data-system-panel="billing"]').isVisible());
    await $('[data-system="billing"]').focus();
    await page.keyboard.press("ArrowDown");
    const next = await page.evaluate(() => document.activeElement.dataset.system);
    assert.notEqual(next, "billing");
    assert.ok(await $(`[data-system-panel="${next}"]`).isVisible());
    assert.equal(await $(`[data-wire="${next}"].is-active`).count(), 1);
    assert.ok(await $(".cq-core img").isVisible());

    // Comparison: three options and localized destinations.
    assert.equal(await $(".cq-table th[scope=col]").count(), 4);
    assert.equal(await $(".cq-table tbody tr").count(), 9);
    assert.equal(await $('#comparison a[data-explore="0"]').getAttribute("href"), routes.revenueCloud[lang]);
    assert.equal(await $('#comparison a[data-explore="1"]').getAttribute("href"), routes.nue[lang]);
    assert.equal(await $('#comparison a[data-explore="3"]').getAttribute("href"), routes.cpqMigration[lang]);
    // Record the explore clicks without leaving the page.
    await page.evaluate(() =>
      document.addEventListener("click", (e) => {
        if (e.target.closest("#comparison .cq-explore a")) e.preventDefault();
      }),
    );
    for (const index of [0, 1, 3]) await $(`#comparison a[data-explore="${index}"]`).click();

    // Service CTAs preselect the service; a soft CTA keeps the visitor's choice.
    for (const link of await $("#services a[data-service]").all()) {
      const choice = await link.getAttribute("data-service");
      await link.click();
      assert.equal(await $("#cq-service").inputValue(), choice);
    }
    await $("#home a[data-soft]").click();
    assert.equal(await $("#cq-service").inputValue(), "migration");
    await page.waitForURL("**#contact");

    // FAQ: 12 accessible accordions in 3 groups.
    assert.equal(await $("#questions details").count(), 12);
    assert.equal(await $("#questions h3").count(), 3);
    await $("#questions summary").nth(3).focus();
    await page.keyboard.press("Enter");
    assert.ok(await $("#questions details").nth(3).evaluate((d) => d.open));

    // The form validates before drafting an email and never shows success.
    await page.evaluate(() => document.querySelector(".cq-inquiry").setAttribute("action", "#mail"));
    await $("#cq-details").fill("");
    await $(".cq-inquiry button[type=submit]").click();
    assert.ok((await $(".cq-inquiry :invalid").count()) > 0);
    assert.ok(!page.url().includes("#mail"));
    await $("#cq-name").fill("Test only");
    await $("#cq-email").fill("qa@example.com");
    await $("#cq-company").fill("Test only");
    await $("#cq-details").fill("Test only");

    // Language switch keeps form values, simulator values, health results and the tab.
    await $('[data-tab="approval"]').click();
    await $("#cq-approval-additional").fill(lang === "es" ? "25,5" : "25.5");
    await $("#cq-name").scrollIntoViewIfNeeded();
    await $(".langs").click();
    const other = lang === "en" ? "es" : "en";
    await page.waitForURL("**" + cpq[other] + "*");
    assert.equal(await $("html").getAttribute("lang"), other);
    assert.ok((await $("link[rel=canonical]").getAttribute("href")).endsWith(cpq[other]));
    assert.equal(await $("#cq-name").inputValue(), "Test only");
    assert.equal(await $("#cq-email").inputValue(), "qa@example.com");
    assert.equal(await $("#cq-details").inputValue(), "Test only");
    assert.equal(await $("#cq-service").inputValue(), "migration");
    assert.equal(await selected(), "approval");
    assert.equal(await $("#cq-approval-additional").inputValue(), other === "es" ? "25,5" : "25.5");
    assert.equal(await $("#cq-approval-additional").getAttribute("aria-invalid"), null);
    assert.equal(await assessment.inputValue(), original + "\nEdited");
    assert.ok(await assessment.isVisible());
    assert.equal(await $('[data-value="level"]').getAttribute("data-level"), "director");
    assert.ok(await $("[data-health-results]").isVisible());
    assert.deepEqual(
      await $("[data-recs] li").evaluateAll((li) => li.map((x) => x.dataset.rec)),
      ["pricing", "approvals", "performance"],
    );
    assert.equal(await selected("[data-life]"), "4");
    assert.ok(await $("#questions details").nth(3).evaluate((d) => d.open));
    assert.ok(await $("#contact").evaluate((s) => s.getBoundingClientRect().top < innerHeight));
    await page.evaluate(() => document.querySelector(".cq-inquiry").setAttribute("action", "#mail"));
    await $(".cq-inquiry button[type=submit]").click();
    await page.waitForURL("**#mail*");
    assert.equal(decodeURIComponent(page.url()).split("Edited").length, 2);
    await $("[data-health-restart]").click();
    assert.ok(await assessment.isHidden());
    assert.ok(await assessment.isDisabled());
    assert.equal(await assessment.inputValue(), "");
    assert.equal(await $("#cq-details").inputValue(), "Test only");
    assert.ok(await $('[data-question="0"]').isVisible());
    assert.equal(await $("[data-answer]:checked").count(), 0);

    for (const key of keys) {
      await $(`label:has(#cq-health-${key}-0)`).click();
      await $("[data-health-next]").click();
    }
    assert.ok(await assessment.isHidden());
    await $("[data-health-summary]").click();
    assert.equal((await assessment.inputValue()).split("\n").length, 6);
    assert.doesNotMatch(await assessment.inputValue(), /Edited|Priority review|Revisión prioritaria/);
    assert.equal(await $("#cq-details").inputValue(), "Test only");

    // Analytics: every required event, tagged with the solution, free of personal data.
    const sent = await events();
    const names = new Set(sent.map((e) => e.event));
    for (const event of REQUIRED) assert.ok(names.has(event), event);
    assert.ok(sent.every((e) => e.solution === "salesforce-cpq"));
    for (const e of sent) {
      assert.doesNotMatch(Object.keys(e).join(" "), PRIVATE, e.event);
      assert.doesNotMatch(JSON.stringify(e), /Test only|qa@example|5278500|731025/, e.event);
    }
    assert.ok((await page.evaluate(() => window.dataLayer.length)) > 0);
    assert.equal(await $(".cq-inquiry [role=status], .nu-success").count(), 0);
    // Nothing personal is stored in the browser.
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  }

  // The hero animates step by step when motion is allowed, and pauses on the full quote.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base + cpq.en);
  await page.waitForFunction(() => document.querySelector("[data-quote]").dataset.step !== "5");
  assert.ok(await $("[data-pause]").isVisible());
  await $("[data-pause]").click();
  assert.equal(await $("[data-pause]").getAttribute("aria-pressed"), "true");
  assert.equal(await $("[data-quote]").getAttribute("data-step"), "5");
  assert.equal(await $("[data-quote] .is-hidden").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });

  // Mobile: tabs, results and the diagram stay usable at 320.
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(base + cpq.es);
  await $('[data-tab="approval"]').click();
  assert.equal(await digits('[data-results="approval"] [data-total]'), "5278500");
  await $('[data-system="erp"]').click();
  assert.ok(await $('[data-system-panel="erp"]').isVisible());
  await fit();

  // Every Salesforce CPQ link reaches the page; CPQ Migration keeps its Home modal.
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const lang of ["en", "es"]) {
    for (const from of [`/${lang}/`, routes.revenueCloud[lang], routes.nue[lang], routes.careers[lang]]) {
      await page.goto(base + from);
      await $('.siteFooter a[data-explore="2"]').click();
      await page.waitForURL("**" + cpq[lang]);
      assert.equal(await $("dialog[open]").count(), 0);
    }
    for (const from of [routes.revenueCloud[lang], routes.nue[lang]]) {
      await page.goto(base + from);
      await $('main a[data-explore="2"]').click();
      await page.waitForURL("**" + cpq[lang]);
    }
    await page.goto(base + cpq[lang]);
    await $('#comparison a[data-explore="3"]').click();
    await page.waitForURL("**" + routes.cpqMigration[lang]);
    await $("#assessment").waitFor();
  }
}
