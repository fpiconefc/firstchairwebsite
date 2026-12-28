import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";
import { roles } from "../src/content/positions.js";

// Typed values used in the journeys; none of them may reach analytics.
const TYPED = /Test only|qa@example\.com|Example Co|Our own context|Own words/;
const PRIVATE = /name|email|company|message|text|value|answer/i;

export async function checkServices(page, base, widths, shots) {
  const $ = (s) => page.locator(s);
  const url = (lang) => base + routes.services[lang];
  const fits = async (label) =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `horizontal scroll ${label}`,
    );
  const focused = (locator) =>
    locator.evaluate((el) => el === document.activeElement);
  const visibleModels = () =>
    $(".sv-table thead th[data-model]:not([hidden])").evaluateAll((cells) =>
      cells.map((c) => c.dataset.model),
    );
  // The target's top sits just below the sticky header, never under it.
  const belowHeader = (id) =>
    page.waitForFunction((id) => {
      const top = document.getElementById(id).getBoundingClientRect().top;
      const bottom = document.querySelector(".site").getBoundingClientRect().bottom;
      return top >= bottom - 1 && top < bottom + 60;
    }, id);

  // ---- Every width and language ------------------------------------------------------
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      const at = `${lang} ${width}px`;
      await page.goto(url(lang));
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await $("html").getAttribute("lang"), lang);
      await fits(at);
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll(".sv a, .sv button, .site a, .site button")]
          .filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent.trim()),
      );
      assert.deepEqual(clipped, [], `clipped control ${at}`);
      for (const tool of ["#sv-finder", ".sv-picker", ".sv-team"])
        assert.ok(await $(tool).isVisible(), `${tool} ${at}`);
      // All four models on wider screens, a useful pair on phones.
      assert.deepEqual(
        await visibleModels(),
        width <= 760
          ? ["projectAugmentation", "staffAugmentation"]
          : ["implementation", "projectAugmentation", "staffAugmentation", "managedServices"],
        at,
      );
      assert.ok(
        await $(".sv-table-wrap").evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        `table overflow ${at}`,
      );
      // Hero figure stacks on small screens and stays readable.
      const lane = await $(".sv-lane").first().evaluate((el) => {
        const [a, b] = el.querySelectorAll(".sv-side");
        return [a.getBoundingClientRect(), b.getBoundingClientRect()].map((r) => [r.x, r.y, r.width]);
      });
      if (width <= 520) assert.ok(lane[1][1] > lane[0][1], `lanes stack ${at}`);
      else assert.equal(Math.round(lane[0][1]), Math.round(lane[1][1]), `lanes side by side ${at}`);
      assert.ok(lane.every(([, , w]) => w >= 110), `lane width ${at}`);

      // Header: both dropdowns, one open at a time, Escape returns focus.
      if (width >= 1024)
        assert.equal(await $(".nav-toggle:visible, #navigation > a:visible").count(), 3);
      else await $(".menu").click();
      const trigger = $("#services-toggle"),
        panel = $("#services-menu");
      await trigger.press("ArrowDown");
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.ok(await focused(panel.locator("a").first()));
      await page.keyboard.press("ArrowDown");
      assert.ok(await focused(panel.locator("a").nth(1)));
      const box = await panel.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width + 0.5, `panel bounds ${at}`);
      assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
      await $("#solution-toggle").click();
      assert.ok(await panel.isHidden());
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.ok(await $("#solution-menu").isVisible());
      await page.keyboard.press("Escape");
      assert.ok(await $("#solution-menu").isHidden());
      assert.ok(await focused($("#solution-toggle")));
      if (width < 1024) {
        await page.keyboard.press("Escape");
        assert.equal(await $(".menu").getAttribute("aria-expanded"), "false");
        assert.ok(await focused($(".menu")));
      }
      await page.evaluate(() => (location.hash = "#managed-services"));
      await belowHeader("managed-services");
      if (shots && [390, 1440].includes(width)) {
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `${shots}/services-${lang}-${width}-top.png` });
        await page.screenshot({ path: `${shots}/services-${lang}-${width}-full.png`, fullPage: true });
      }
    }
  }

  // ---- Finder → comparison → contact (desktop, English) --------------------------------
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url("en"));
  await page.evaluate(() => {
    window.__sv = [];
    addEventListener("firstchair:analytics", (e) => window.__sv.push(e.detail));
  });
  const events = () => page.evaluate(() => window.__sv);
  const finder = $("#sv-finder"),
    result = $("#sv-result"),
    message = $("#sv-message"),
    model = $("#sv-model");
  const step = () => finder.locator("[data-step]").innerText();
  const next = () => finder.locator("[data-next]").click();
  await next();
  assert.ok(await $("#sv-finder-error").isVisible(), "no answer, no progress");
  assert.equal(await step(), "Question 1 of 5");
  assert.ok(await finder.locator("[data-back]").isHidden());
  await $("#sv-q0-active").check();
  assert.ok(await $("#sv-finder-error").isHidden());
  await next();
  assert.equal(await step(), "Question 2 of 5");
  assert.equal(await finder.locator("progress").evaluate((p) => p.value), 2);
  await finder.locator("[data-back]").click();
  assert.equal(await step(), "Question 1 of 5");
  assert.ok(await $("#sv-q0-active").isChecked());
  await next();
  for (const [i, value] of [[1, "capacity"], [2, "client"], [3, "execution"], [4, "period"]]) {
    await $(`#sv-q${i}-${value}`).check();
    if (i === 4) assert.equal(await finder.locator("[data-next]").innerText(), "See my result");
    await next();
  }
  assert.ok(await result.isVisible());
  assert.ok(await focused(result));
  assert.equal(await result.locator("[data-title]").innerText(), "Recommended model: Staff Augmentation");
  assert.equal(await result.locator("[data-reasons] li").count(), 2);
  assert.match(await result.locator("[data-alternative]").innerText(), /^Project Augmentation — /);
  assert.ok((await result.locator("[data-change]").innerText()).length > 40);
  assert.ok(await result.locator("[data-orientation]").isHidden());
  await result.locator("[data-compare]").click();
  await page.waitForURL("**#comparison");
  assert.deepEqual(await visibleModels(), ["projectAugmentation", "staffAugmentation"]);
  assert.match(await $("#sv-compare-status").innerText(), /Finder/);
  // Fewer than two models is refused with an explanation.
  await $("#sv-compare-staffAugmentation").click();
  assert.ok(await $("#sv-compare-staffAugmentation").isChecked());
  assert.match(await $("#sv-compare-status").innerText(), /at least two/);
  assert.deepEqual(await visibleModels(), ["projectAugmentation", "staffAugmentation"]);
  await $("#sv-compare-implementation").check();
  assert.equal((await visibleModels()).length, 3);
  await $(".sv-picker [data-restore]").click();
  assert.equal((await visibleModels()).length, 4);
  await $('.sv-table tfoot a[data-model="managedServices"]').click();
  await page.waitForURL("**#contact");
  assert.equal(await model.inputValue(), "managedServices");
  // The visitor's own words stay; the summary is added only on request.
  await message.fill("Our own context.");
  await result.locator("[data-add]").click();
  let text = await message.inputValue();
  assert.ok(text.startsWith("Our own context.\n\nEngagement Model Finder result\n"));
  assert.ok(text.includes("Recommended model: Staff Augmentation (Alternative: Project Augmentation)"));
  assert.equal(await model.inputValue(), "staffAugmentation");
  assert.equal(await result.locator("[data-add]").innerText(), "Update my message");
  await result.locator("[data-add]").click();
  assert.equal((await message.inputValue()).match(/Engagement Model Finder result/g).length, 1);
  // Review, change the result sought and update: contradictory answers become a tie.
  await result.locator("[data-review]").click();
  assert.equal(await step(), "Question 1 of 5");
  await next();
  await $("#sv-q1-deliverable").check();
  for (let i = 1; i < 5; i++) await next();
  assert.equal(await result.locator("[data-title]").innerText(), "Two models fit your answers");
  assert.ok(await result.locator("[data-tie]").isVisible());
  assert.ok(await result.locator("[data-orientation]").isVisible());
  assert.equal(await result.locator("[data-pair] li").count(), 2);
  await result.locator("[data-add]").click();
  text = await message.inputValue();
  assert.ok(text.startsWith("Our own context."));
  assert.ok(text.includes("Two models fit your answers: Staff Augmentation / Project Augmentation"));
  assert.ok(!text.includes("Recommended model"));
  assert.equal(await model.inputValue(), "help");
  await result.locator("[data-restart]").click();
  assert.equal(await step(), "Question 1 of 5");
  assert.equal(await finder.locator("input:checked").count(), 0);

  // ---- Team → editable summary → draft ---------------------------------------------------
  const team = $(".sv-team-summary");
  const people = () => team.locator("[data-people]").innerText();
  const fte = () => team.locator("[data-fte]").innerText();
  await team.locator("[data-request]").click();
  assert.match(await team.locator("[data-team-status]").innerText(), /at least one person/);
  await $(".sv-team [data-example]").click();
  assert.deepEqual([await people(), await fte()], ["8", "8"]);
  await $("#sv-ded-2").selectOption("50");
  assert.deepEqual([await people(), await fte()], ["8", "7"]);
  await $("#sv-count-1").fill("abc");
  assert.equal(await $("#sv-count-1").getAttribute("aria-invalid"), "true");
  assert.ok(await $("#sv-count-error-1").isVisible());
  await team.locator("[data-request]").click();
  assert.match(await team.locator("[data-team-status]").innerText(), /Fix the highlighted/);
  assert.ok(await focused($("#sv-count-1")));
  await $("#sv-count-1").fill("1");
  assert.ok(await $("#sv-count-error-1").isHidden());
  await $('[aria-controls="sv-count-4"][data-step="1"]').click();
  assert.equal(await people(), "9");
  await $('[aria-controls="sv-count-4"][data-step="-1"]').click();
  assert.equal(await people(), "8");
  await $("#sv-count-0").fill("10");
  assert.ok(await $('[aria-controls="sv-count-0"][data-step="1"]').isDisabled());
  await $("#sv-count-0").fill("1");
  await $("#sv-ded-0").selectOption("tbd");
  assert.equal(await fte(), "To be defined");
  assert.ok(await team.locator("[data-fte-pending]").isVisible());
  await $("#sv-ded-0").selectOption("100");
  assert.equal(await fte(), "7");
  // Building a team never picks a model on the visitor's behalf.
  await model.selectOption("help");
  await team.locator("[data-request]").click();
  text = await message.inputValue();
  assert.ok(text.startsWith("Our own context."));
  assert.ok(text.includes("Team configuration\n- 1 × Solution Architect (100%)"));
  assert.ok(text.includes("- 2 × Salesforce Developer (50%)"));
  assert.ok(text.includes("Total people: 8 · FTE: 7"));
  assert.ok(text.includes("Engagement model: Decide later"));
  assert.equal(await model.inputValue(), "help");
  await $("#sv-team-model").selectOption("implementation");
  await $("#sv-team-technology").selectOption("revenueCloud");
  assert.equal(await team.locator("[data-request]").innerText(), "Update my team in the message");
  await team.locator("[data-request]").click();
  text = await message.inputValue();
  assert.equal(text.match(/Team configuration/g).length, 1);
  assert.ok(text.includes("Engagement model: Implementation"));
  assert.equal(await model.inputValue(), "implementation");
  assert.equal(await $("#sv-technology").inputValue(), "revenueCloud");
  // The summary stays editable; an edited block is kept as written.
  await message.fill(text.replace("Total people: 8", "Total people: 8 (flexible)"));
  await $("#sv-count-5").fill("2");
  await team.locator("[data-request]").click();
  text = await message.inputValue();
  assert.ok(text.includes("Total people: 8 (flexible)"));
  assert.ok(text.includes("- 2 × Project Manager (100%)"));
  // Draft: invalid fields are explained; a valid form opens a draft (not sent).
  await $("#sv-contact button[type=submit]").click();
  assert.ok(await $("#sv-contact [data-invalid]").isVisible());
  assert.ok(!(await events()).some((e) => e.event === "email_draft_requested"));
  await $("#sv-name").fill("Test only");
  await $("#sv-email").fill("qa@example.com");
  await $("#sv-company").fill("Example Co");
  assert.ok(await page.locator("#sv-contact").innerText().then((t) => t.includes("info@firstchairservices.com")));
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await $("#sv-contact [data-copy]").click();
  await page.waitForFunction(() => document.querySelector("[data-contact-status]").textContent.length > 0);
  if ((await $("[data-contact-status]").innerText()).startsWith("Message copied")) {
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(copied.includes("Work email: qa@example.com") && copied.includes("Team configuration"));
  }
  await page.evaluate(() => document.querySelector("#sv-contact").setAttribute("action", "#mail"));
  await $("#sv-contact button[type=submit]").click();
  await page.waitForFunction(() => window.__sv.some((e) => e.event === "email_draft_requested"));
  const draft = decodeURIComponent(new URL(page.url()).hash);
  assert.ok(draft.includes("subject=FirstChair | Salesforce consulting services"));
  assert.ok(draft.includes("Engagement model: Implementation") && draft.includes("Message:"));

  // Analytics: the required events, without anything the visitor typed or chose.
  await page.goto(url("en"));
  await page.evaluate(() => {
    window.__sv = [];
    addEventListener("firstchair:analytics", (e) => window.__sv.push(e.detail));
  });
  await $("#services-toggle").click();
  await $("#services-toggle").click();
  await $('#models a[data-model="staffAugmentation"]').click();
  assert.equal(await model.inputValue(), "staffAugmentation");
  const sent = await events();
  for (const name of ["navigation_menu_opened", "talk_to_expert_click"])
    assert.ok(sent.some((e) => e.event === name), name);
  for (const e of sent) {
    assert.doesNotMatch(Object.keys(e).join(" "), PRIVATE, e.event);
    assert.doesNotMatch(JSON.stringify(e), TYPED, e.event);
  }
  assert.deepEqual(
    await page.evaluate(() => [localStorage.length, sessionStorage.length, location.search]),
    [0, 0, ""],
  );

  // ---- Language switch in the middle of every tool -----------------------------------------
  await page.goto(url("en"));
  await $("#sv-q0-live").check();
  await finder.locator("[data-next]").click();
  await $("#sv-q1-support").check();
  await finder.locator("[data-next]").click();
  await $("#sv-compare-implementation").uncheck();
  await $(".sv-team [data-example]").click();
  await $("#sv-ded-2").selectOption("50");
  await $("#sv-name").fill("Test only");
  await message.fill("Own words.");
  await team.locator("[data-request]").click();
  await $(".langs").click();
  await page.waitForURL((u) => u.pathname === "/es/servicios/");
  assert.equal(await $("html").getAttribute("lang"), "es");
  assert.equal(await step(), "Pregunta 3 de 5");
  assert.ok(await $("#sv-q0-live").isChecked());
  assert.ok(await $("#sv-q1-support").isChecked());
  assert.deepEqual(await visibleModels(), ["projectAugmentation", "staffAugmentation", "managedServices"]);
  assert.deepEqual([await people(), await fte()], ["8", "7"]);
  assert.equal(await $("#sv-ded-2").inputValue(), "50");
  assert.equal(await $("#sv-name").inputValue(), "Test only");
  text = await message.inputValue();
  assert.ok(text.startsWith("Own words."));
  assert.ok(text.includes("Configuración del equipo") && !text.includes("Team configuration"));
  assert.ok(text.includes("Total de personas: 8 · FTE: 7"));
  assert.equal(await team.locator("[data-request]").innerText(), "Actualizar mi equipo en el mensaje");
  // Finish the Finder in Spanish and switch back: the unedited summary follows the language.
  for (const [i, value] of [[2, "firstchair"], [3, "operation"], [4, "ongoing"]]) {
    await $(`#sv-q${i}-${value}`).check();
    await finder.locator("[data-next]").click();
  }
  assert.equal(await result.locator("[data-title]").innerText(), "Modalidad recomendada: Soporte gestionado");
  assert.ok(await result.locator("[data-managed-plan]").isVisible());
  assert.equal(await result.locator("[data-managed-plan]").getAttribute("href"),routes.managedServices.es+"#plan");
  await result.locator("[data-add]").click();
  await $(".langs").click();
  await page.waitForURL((u) => u.pathname === "/en/services/");
  text = await message.inputValue();
  assert.ok(text.includes("Recommended model: Managed Services") && text.includes("Team configuration"));
  assert.ok(!/Modalidad|Configuración/.test(text));
  assert.ok(await result.isVisible());

  // ---- Menus from every page type, mouse, keyboard and mobile accordions ----------------
  const visits = [
    ["/en/", 1280, "#implementation"],
    [routes.careers.es, 1280, "#team-builder"],
    [routes.careers.en + roles[0].slug + "/", 1280, "#finder"],
    [routes.quoteToCash.es, 390, "#comparison"],
    [routes.nue.en, 390, "#staff-augmentation"],
    ["/es/", 390, "#managed-services"],
  ];
  for (const [path, width, hash] of visits) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + path);
    const lang = path.startsWith("/es/") ? "es" : "en";
    if (width < 1024) await $(".menu").click();
    await $("#services-toggle").click();
    const staff = hash === "#staff-augmentation";
    const managed = hash === "#managed-services";
    const destination = managed ? routes.managedServices[lang] : staff ? routes.staffAugmentation[lang] : routes.services[lang] + hash;
    await $(`#services-menu a[href="${destination}"]`).click();
    await page.waitForURL(`**${destination}`);
    if (managed) assert.ok(await $(".ms #home").isVisible());
    else if (staff) assert.ok(await $(".sa .sv-hero").isVisible());
    else await belowHeader(hash.slice(1));
    assert.equal(await $(".menu").getAttribute("aria-expanded"), "false");
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base + "/en/");
  const servicesToggle = $("#services-toggle");
  await servicesToggle.hover();
  await $("#services-menu").waitFor();
  await $("#solution-toggle").hover();
  await $("#solution-menu").waitFor();
  assert.ok(await $("#services-menu").isHidden());
  await page.mouse.move(640, 700);
  await $("#solution-menu").waitFor({ state: "hidden" });
  // Enter opens, Space closes, Tab out closes, outside click closes.
  await servicesToggle.focus();
  await page.keyboard.press("Enter");
  assert.equal(await servicesToggle.getAttribute("aria-expanded"), "true");
  await page.keyboard.press("Space");
  assert.equal(await servicesToggle.getAttribute("aria-expanded"), "false");
  await page.keyboard.press("Enter");
  await $("#services-menu a").last().focus();
  await page.keyboard.press("Tab");
  assert.ok(await $("#services-menu").isHidden());
  await servicesToggle.click();
  await page.mouse.click(20, 850);
  assert.ok(await $("#services-menu").isHidden());
  // A size change closes open menus.
  await servicesToggle.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => document.querySelector("#services-menu").hidden);
  // Mobile accordions inside the hamburger.
  await $(".menu").click();
  assert.equal(await $(".nav-toggle:visible, #navigation > a:visible").count(), 4);
  await $("#services-toggle").click();
  assert.ok(await $("#services-menu .nav-index").isVisible());
  await fits("mobile menu");
  await $("#solution-toggle").click();
  assert.ok(await $("#services-menu").isHidden());
  await $("#services-toggle").click();
  await $("#services-menu .nav-index").click();
  await page.waitForURL("**/en/services/");
  console.log("Services checks passed: menus, Finder, comparison, Team Builder, contact and language switch.");
}
