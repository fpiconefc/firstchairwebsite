import {checkCareers} from "./careers-browser.js";
import { checkRevenue } from "./revenue-browser.js";
import { checkNue } from "./nue-browser.js";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { serve } from "../scripts/dev.js";

// Set BASE_URL to run the same checks against a deployment, and SCREENSHOTS to a folder to keep captures.
const server = process.env.BASE_URL ? null : serve(0);
if (server) await once(server, "listening");
const base = process.env.BASE_URL?.replace(/\/$/, "") ??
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
        await page.locator(".brandbar img").evaluateAll((imgs) =>
          imgs.map((img) => img.alt),
        ),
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
        [...document.querySelectorAll(".ctaPair a, .site a, .siteFooter a, .join a")]
          .filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent.trim()),
      );
      assert.deepEqual(clipped, [], `clipped CTA at ${width}px (${lang})`);
      const header = page.locator(".site");
      if (width >= 1024) {
        assert.equal(await page.locator("#navigation > a:visible").count(), 3);
        const [nav, bar] = await Promise.all([
          page.locator("#navigation").boundingBox(),
          page.locator(".bar").boundingBox(),
        ]);
        const offset = nav.x + nav.width / 2 - (bar.x + bar.width / 2);
        assert.ok(Math.abs(offset) <= 1, `nav off center by ${offset}px at ${width}`);
      } else {
        assert.ok(await page.locator(".menu").isVisible());
        assert.ok(await page.locator("#navigation").isHidden());
      }
      // The header stays pinned to the top down to the footer.
      for (const target of ["#experience", "#careers", "footer"]) {
        await page.locator(target).first().scrollIntoViewIfNeeded();
        assert.equal(Math.round((await header.boundingBox()).y), 0);
        assert.ok(await header.isVisible());
      }
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      assert.equal(Math.round((await header.boundingBox()).y), 0);
      assert.ok(await header.evaluate((el) => el.classList.contains("scrolled")));
      if (shots && [390, 1440].includes(width)) {
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `${shots}/${lang}-${width}-top.png` });
        await page.screenshot({ path: `${shots}/${lang}-${width}-full.png`, fullPage: true });
      }
    }
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${base}/en/`);
  // Anchors are not hidden behind the sticky header.
  await page.locator('#navigation a[href="#services"]').click();
  await page.waitForFunction(
    () => Math.abs(document.querySelector("#services").getBoundingClientRect().top - 100) < 4,
  );
  assert.equal(await page.evaluate(() => window.__intervals), 0);
  assert.equal(await page.locator(".story .num").innerText(), "3+years");

  // Each solution offers Explore and Talk to an Expert.
  const tabs = page.locator(".tabs button");
  const expected = [
    [1, 1],
    [2, 1],
    [3, 1],
    [3, 5],
  ];
  for (let index = 0; index < 4; index++) {
    await tabs.nth(index).click();
    const panel = page.locator(".feature:visible");
    assert.equal(await panel.count(), 1);
    assert.equal(await tabs.nth(index).getAttribute("aria-pressed"), "true");
    assert.equal(await panel.locator(".ctaPair a").count(), 2);
    await panel.locator(".ctaPair .pill").click();
    assert.deepEqual(
      await page.evaluate(() => [
        document.querySelector("#product").selectedIndex,
        document.querySelector("#service").selectedIndex,
      ]),
      expected[index],
    );
    // Published solutions navigate to their page; the rest open the overview.
    await panel.locator(".ctaPair .primary").click();
    const published = ["**/en/solutions/revenue-cloud/", "**/en/solutions/nue/"];
    if (index < published.length) {
      await page.waitForURL(published[index]);
      assert.equal(await page.locator("dialog[open]").count(), 0);
      await page.goBack();
      continue;
    }
    const dialog = page.locator("dialog");
    assert.ok(await dialog.isVisible());
    assert.equal(
      await dialog.locator("h2").innerText(),
      await panel.locator("h3").innerText(),
    );
    await page.locator("#service").evaluate((select) => (select.selectedIndex = 0));
    await dialog.locator("a").click();
    assert.equal(
      await page.locator("#service").evaluate((select) => select.selectedIndex),
      expected[index][1],
    );
  }

  // All Explore Revenue Cloud CTAs share the localized product page.
  const revenueCloud = page.locator('a[data-explore="0"]');
  const destinations = await revenueCloud.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  assert.ok(destinations.length >= 4);
  assert.equal(new Set(destinations).size, 1);
  await tabs.nth(2).click();
  await page.locator('.siteFooter a[data-explore="0"]').click();
  await page.waitForURL("**/en/solutions/revenue-cloud/");
  await page.goBack();

  // Footer links to services and clouds open their detail.
  await page.locator('.siteFooter a[href="#staff-augmentation"]').click();
  assert.equal(
    await page.locator("dialog h2").innerText(),
    await page.locator("#staff-augmentation h3").innerText(),
  );
  await page.keyboard.press("Escape");
  await page.locator('.siteFooter a[href="#sales-cloud"]').click();
  assert.match(await page.locator("dialog h2").innerText(), /Sales Cloud/);
  await page.keyboard.press("Escape");
  const careers = await page.locator("#careers a").getAttribute("href");
  assert.equal(await page.locator(".siteFooter a", { hasText: "Careers" }).getAttribute("href"), careers);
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
    assert.ok((await page.locator("dialog p").innerText()).length > 80);
    await page.keyboard.press("Escape");
  }

  // Language switch keeps the form and calculator state.
  await page.goto(base);
  await page.locator(".form input").first().fill("FirstChair test");
  await tabs.first().click();
  const slider = page.locator(".feature:visible input").first();
  await slider.fill("50");
  assert.match(
    await page.locator(".feature:visible .calc").innerText(),
    /\$6,300\.00/,
  );
  await page.locator(".langs").click();
  await page.waitForURL("**/es/");
  assert.equal(await page.locator("html").getAttribute("lang"), "es");
  assert.match(await page.title(), /Consultoría/);
  assert.equal(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    await page.evaluate(() => document.querySelector("link[rel=canonical]").href),
  );
  assert.match(await page.locator("link[rel=canonical]").getAttribute("href"), /\/es\/$/);
  assert.equal(
    await page.locator(".form input").first().inputValue(),
    "FirstChair test",
  );
  assert.equal(await page.locator(".feature:visible input").first().inputValue(), "50");
  assert.match(
    await page.locator(".feature:visible .calc").innerText(),
    /\$6,300\.00/,
  );
  await page.locator(".feature:visible .demohead button").click();
  assert.equal(await page.locator(".feature:visible input").first().inputValue(), "25");
  await page.locator(".ticks button").nth(5).click();
  assert.match(await page.locator(".info").innerText(), /\$3,600\.00/);
  await page.locator(".svc").nth(2).click();
  await page.locator("dialog a").click();
  assert.equal(
    await page.locator("#service").evaluate((select) => select.selectedIndex),
    3,
  );
  await page.locator("[data-preview]").click();
  assert.match(await page.locator("dialog p").innerText(), /FirstChair test/);
  await page.keyboard.press("Escape");

  // Mobile menu: three links plus the contact CTA, keyboard and Escape support.
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator(".menu");
  await menu.focus();
  await page.keyboard.press("Enter");
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator("#navigation a:visible").count(), 4);
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.ok(await menu.evaluate((el) => el === document.activeElement));
  await menu.click();
  await page.locator('#navigation a[href="#resources"]').click();
  assert.equal(await menu.getAttribute("aria-expanded"), "false");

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
  assert.deepEqual(errors, []);
  console.log(
    `Browser checks passed at ${widths.length} widths and in both languages.`,
  );
} finally {
  await browser?.close();
  server?.close();
}
