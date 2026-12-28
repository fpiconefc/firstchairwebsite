import { checkManaged } from "./managed-browser.js";
import { checkStaff } from "./staff-browser.js";
import { checkQtc } from "./qtc-browser.js";
import { checkMigration } from "./migration-browser.js";
import { checkCareers } from "./careers-browser.js";
import { checkRevenue } from "./revenue-browser.js";
import { checkNue } from "./nue-browser.js";
import { checkCpq } from "./cpq-browser.js";
import { checkServices } from "./services-browser.js";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { serve } from "../scripts/dev.js";

// Set BASE_URL to run the same checks against a deployment, and SCREENSHOTS to a folder to keep captures.
const server = process.env.BASE_URL ? null : serve(0);
if (server) await once(server, "listening");
const base =
  process.env.BASE_URL?.replace(/\/$/, "") ??
  `http://127.0.0.1:${server.address().port}`;
const shots = process.env.SCREENSHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const widths = [320, 375, 390, 430, 768, 980, 1024, 1280, 1440, 1920];
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
  });
  const context = await browser.newContext({ reducedMotion: "reduce" });
  // Count intervals so the removed clocks cannot come back unnoticed.
  await context.addInitScript(() => {
    window.__intervals = 0;
    const original = window.setInterval;
    window.setInterval = (...args) => {
      window.__intervals++;
      return original(...args);
    };
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.url().startsWith(base) && response.status() >= 400)
      errors.push(response.url());
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      await page.goto(`${base}/${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      assert.equal(await page.locator(".brandbar img").count(), 5);
      assert.deepEqual(
        await page
          .locator(".brandbar img")
          .evaluateAll((imgs) => imgs.map((img) => img.alt)),
        ["Logik.io", "Nue.io", "Salesforce", "OpenAI", "Anthropic"],
      );
      assert.equal(await page.locator("[data-zone], #clocks").count(), 0);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `horizontal scroll at ${width}px (${lang})`,
      );
      // Text inside buttons and CTAs must not be clipped.
      const clipped = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            ".sol-body span, .sol-help a, .site a, .siteFooter a, .join a",
          ),
        ]
          .filter(
            (el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1,
          )
          .map((el) => el.textContent.trim()),
      );
      assert.deepEqual(clipped, [], `clipped CTA at ${width}px (${lang})`);
      const header = page.locator(".site");
      if (width >= 1024) {
        assert.equal(
          await page
            .locator(".nav-toggle:visible, #navigation > a:visible")
            .count(),
          3,
        );
        const [nav, bar] = await Promise.all([
          page.locator("#navigation").boundingBox(),
          page.locator(".bar").boundingBox(),
        ]);
        const offset = nav.x + nav.width / 2 - (bar.x + bar.width / 2);
        assert.ok(
          Math.abs(offset) <= 1,
          `nav off center by ${offset}px at ${width}`,
        );
      } else {
        assert.ok(await page.locator(".menu").isVisible());
        assert.ok(await page.locator("#navigation").isHidden());
      }
      const cards = page.locator(".sol-card");
      const positions = await cards.evaluateAll((nodes) =>
        nodes.map((card) => {
          const rect = card.getBoundingClientRect();
          return [
            rect.x,
            rect.y,
            card.querySelector(".sol-body span").getBoundingClientRect().y,
            rect.width,
          ];
        }),
      );
      assert.equal(positions.length, 4);
      assert.ok(positions.every((p) => p[3] > 0));
      assert.equal(
        new Set(positions.map((p) => p[0])).size,
        width >= 1024 ? 4 : width >= 640 ? 2 : 1,
      );
      if (width >= 1024)
        assert.equal(
          new Set(positions.map((p) => p[2])).size,
          1,
          `CTAs misaligned at ${width}px (${lang})`,
        );
      const trigger = page.locator("#solution-toggle");
      const panel = page.locator("#solution-menu");
      if (width < 1024) await page.locator(".menu").click();
      await trigger.press("ArrowDown");
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.ok(
        await panel
          .locator("a")
          .first()
          .evaluate((el) => el === document.activeElement),
      );
      const bounds = await panel.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
      assert.ok(
        await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      assert.equal(
        await panel.locator('a[data-explore="1"]').getAttribute("href"),
        await cards.nth(1).getAttribute("href"),
      );
      await page.keyboard.press("Escape");
      assert.ok(await panel.isHidden());
      if (width < 1024) await page.keyboard.press("Escape");
      // Both cards lead to dedicated pages. The renewal demo has a separate button.
      assert.equal(
        await cards.nth(2).getAttribute("href"),
        lang === "en"
          ? "/en/solutions/salesforce-cpq/"
          : "/es/soluciones/salesforce-cpq/",
      );
      for (const index of [3]) {
        await page.locator("[data-example]").click();
        const modal = page.locator("dialog[open]");
        assert.ok(
          await modal.locator(`[data-scenario="${index}"]`).isVisible(),
        );
        assert.ok(
          await modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
          `Modal overflow ${index} ${lang} ${width}`,
        );
        await page.keyboard.press("Escape");
      }
      // The header stays pinned to the top down to the footer.
      for (const target of ["#experience", "#careers", "footer"]) {
        await page.locator(target).first().scrollIntoViewIfNeeded();
        assert.equal(Math.round((await header.boundingBox()).y), 0);
        assert.ok(await header.isVisible());
      }
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      assert.equal(Math.round((await header.boundingBox()).y), 0);
      assert.ok(
        await header.evaluate((el) => el.classList.contains("scrolled")),
      );
      if (shots && [390, 1440].includes(width)) {
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `${shots}/${lang}-${width}-top.png` });
        await page.screenshot({
          path: `${shots}/${lang}-${width}-full.png`,
          fullPage: true,
        });
      }
    }
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${base}/en/`);
  // Anchors are not hidden behind the sticky header. Home keeps its #services
  // section for old links, now with a visible link to the Services index.
  await page.evaluate(() => (location.hash = "#services"));
  assert.equal(
    await page.locator("#services .svc-index").getAttribute("href"),
    "/en/services/",
  );
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#services").getBoundingClientRect().top - 100,
      ) < 4,
  );
  assert.equal(await page.evaluate(() => window.__intervals), 0);
  assert.equal(await page.locator(".story .num").innerText(), "3+years");

  // A card is one click away from the destination, including its illustration.
  const cards = page.locator(".sol-card");
  for (const [index, path] of ["revenue-cloud", "nue", "salesforce-cpq"].entries()) {
    await cards.nth(index).locator(".sol-art").click();
    await page.waitForURL(`**/en/solutions/${path}/`);
    await page.goBack();
  }
  assert.equal(await page.locator('dialog [data-scenario="2"]').count(), 0);
  for (const index of [3]) {
    await page.locator("[data-example]").click();
    const dialog = page.locator("dialog");
    assert.equal(
      await dialog.locator("h2").innerText(),
      await cards.nth(index).locator("h3").innerText(),
    );
    await dialog.locator("a").click();
    assert.deepEqual(
      await page.evaluate(() =>
        ["product", "service"].map(
          (id) => document.getElementById(id).selectedIndex,
        ),
      ),
      [3, index === 2 ? 1 : 5],
    );
  }
  await page.locator("#solution-toggle").click();
  await page.locator("#solution-menu .nav-all").click();
  assert.equal(new URL(page.url()).hash, "#solutions");
  assert.ok(await page.locator("#solution-menu").isHidden());
  await page.locator("#solution-toggle").click();
  await page.locator(".sol-intro").click();
  assert.ok(await page.locator("#solution-menu").isHidden());
  // Direct links work across pages and from the partner logo.
  await page.locator(".brandbar .nue").click();
  await page.waitForURL("**/en/solutions/nue/");
  await page.locator("#solution-toggle").hover();
  await page.locator('#solution-menu [data-explore="2"]').click();
  await page.waitForURL("**/en/solutions/salesforce-cpq/");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await page.locator("#solution-toggle").hover();
  await page.locator('#solution-menu [data-explore="3"]').click();
  await page.waitForURL("**/en/solutions/salesforce-cpq-migration/");
  await page.locator("#assessment").waitFor();
  await page.goto(base + "/en/");

  // All Explore Revenue Cloud CTAs share the localized product page.
  const revenueCloud = page.locator('a[data-explore="0"]');
  const destinations = await revenueCloud.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  assert.ok(destinations.length >= 4);
  assert.equal(new Set(destinations).size, 1);
  await page.locator('.siteFooter a[data-explore="0"]').click();
  await page.waitForURL("**/en/solutions/revenue-cloud/");
  await page.goBack();

  // Staff Augmentation opens its dedicated page. Old
  // Home deep links still open the Home dialog. Cloud links open their detail.
  await page
    .locator('.siteFooter a[href="/en/services/staff-augmentation/"]')
    .click();
  await page.waitForURL("**/en/services/staff-augmentation/");
  await page.waitForFunction(
    () =>
      document.querySelector(".sa .sv-hero").getBoundingClientRect()
        .top >= document.querySelector(".site").getBoundingClientRect().bottom,
  );
  await page.goto(`${base}/en/#staff-augmentation`);
  await page.locator("dialog[open]").waitFor();
  assert.equal(
    await page.locator("dialog h2").innerText(),
    await page.locator("#staff-augmentation h3").innerText(),
  );
  await page.keyboard.press("Escape");
  await page.locator('.siteFooter a[href="#sales-cloud"]').click();
  assert.match(await page.locator("dialog h2").innerText(), /Sales Cloud/);
  await page.keyboard.press("Escape");
  const careers = await page.locator("#careers a").getAttribute("href");
  assert.equal(
    await page
      .locator(".siteFooter a", { hasText: "Careers" })
      .getAttribute("href"),
    careers,
  );
  assert.equal(
    await page.locator("[data-year]").innerText(),
    String(new Date().getFullYear()),
  );

  // Both decision guides still open.
  for (let index = 0; index < 2; index++) {
    await page.locator(".guide").nth(index).click();
    assert.equal(
      await page.locator("dialog h2").innerText(),
      await page.locator(".guide h3").nth(index).innerText(),
    );
    assert.ok(
      (await page.locator("dialog article > p").innerText()).length > 80,
    );
    await page.keyboard.press("Escape");
  }

  // Language switch keeps the form and calculator state.
  await page.goto(base);
  await page.locator(".form input").first().fill("FirstChair test");
  await page.locator("[data-example]").click();
  const slider = page.locator("dialog [data-scenario='3'] input").first();
  const amount = page.locator("dialog [data-scenario='3'] .calc b").last();
  const before = await amount.innerText();
  await slider.fill("50");
  const after = await amount.innerText();
  assert.notEqual(before, after);
  await page.keyboard.press("Escape");
  await page.locator(".langs").click();
  await page.waitForURL("**/es/");
  assert.equal(await page.locator("html").getAttribute("lang"), "es");
  assert.match(await page.title(), /Consultoría/);
  assert.equal(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    await page.evaluate(
      () => document.querySelector("link[rel=canonical]").href,
    ),
  );
  assert.match(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    /\/es\/$/,
  );
  assert.equal(
    await page.locator(".form input").first().inputValue(),
    "FirstChair test",
  );
  await page.locator("[data-example]").click();
  assert.equal(await slider.inputValue(), "50");
  assert.equal(await amount.innerText(), after);
  await page.locator("[data-scenario='3'] .demohead button").click();
  assert.equal(await slider.inputValue(), "40");
  assert.equal(await amount.innerText(), before);
  await page.keyboard.press("Escape");
  await page.locator(".ticks button").nth(5).click();
  assert.match(await page.locator(".info").innerText(), /\$3,600\.00/);
  await page.locator(".svc").nth(1).click();
  await page.locator("dialog a").click();
  assert.equal(
    await page.locator("#service").evaluate((select) => select.selectedIndex),
    2,
  );
  await page.locator("[data-preview]").click();
  assert.match(
    await page.locator("dialog article > p").innerText(),
    /FirstChair test/,
  );
  await page.keyboard.press("Escape");

  // Mobile menu: two dropdowns, one link and the contact CTA, keyboard and Escape support.
  await page.setViewportSize({ width: 390, height: 844 });
  // Let the breakpoint change close the previous menu before keyboard input.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const menu = page.locator(".menu");
  await menu.focus();
  await page.keyboard.press("Enter");
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  assert.equal(
    await page
      .locator(".nav-toggle:visible, #navigation > a:visible")
      .count(),
    4,
  );
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.ok(await menu.evaluate((el) => el === document.activeElement));
  await menu.click();
  await page.locator('#navigation a[href="#resources"]').click();
  assert.equal(await menu.getAttribute("aria-expanded"), "false");

  await menu.click();
  await page.locator("#solution-toggle").click();
  await page.locator('#solution-menu [data-explore="1"]').click();
  await page.waitForURL("**/es/soluciones/nue/");

  // Keyboard focus is visible on header links.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${base}/en/`);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return style.outlineStyle !== "none" || style.boxShadow !== "none";
  });
  assert.ok(outline, "visible focus");

  // Every in-page anchor resolves and every same-site URL loads.
  for (const lang of ["en", "es"]) {
    await page.goto(`${base}/${lang}/`);
    const { anchors, paths } = await page.evaluate(() => {
      const links = [...document.querySelectorAll("a[href]")];
      return {
        anchors: links
          .map((a) => a.getAttribute("href"))
          .filter((h) => h.startsWith("#") && !document.querySelector(h)),
        paths: links
          .map((a) => a.getAttribute("href"))
          .filter((h) => h.startsWith("/")),
      };
    });
    assert.deepEqual(anchors, []);
    for (const path of new Set(paths)) {
      const response = await page.request.get(base + path);
      assert.equal(response.status(), 200, path);
    }
  }

  await checkRevenue(page, base, widths, shots);
  await checkCareers(page, base, widths, shots);
  await checkNue(page, base, widths, shots);
  await checkCpq(page, base, widths, shots);
  await checkMigration(page, base, widths, shots);
  await checkQtc(page, base, widths, shots);
  await checkServices(page, base, widths, shots);
  await checkStaff(page, base, widths, shots);
  await checkManaged(page, base, widths, shots);
  assert.deepEqual(errors, []);
  console.log(
    `Browser checks passed at ${widths.length} widths and in both languages.`,
  );
} finally {
  await browser?.close();
  server?.close();
}
