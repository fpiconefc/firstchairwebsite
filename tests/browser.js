import assert from "node:assert/strict";
import { once } from "node:events";
import { chromium } from "playwright";
import { serve } from "../scripts/dev.js";

const server = serve(0);
await once(server, "listening");
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
  });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.url().startsWith(base) && response.status() >= 400)
      errors.push(response.url());
  });
  for (const width of [320, 390, 768, 980, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      await page.goto(`${base}/${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      assert.equal(await page.locator(".brandbar img").count(), 5);
      assert.equal(await page.locator("#clocks strong").count(), 6);
      assert.ok(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      );
    }
  }
  await page.goto(base);
  await page.locator(".form input").first().fill("FirstChair test");
  await page.locator(".langs").click();
  await page.waitForURL("**/es/");
  assert.equal(
    await page.locator(".form input").first().inputValue(),
    "FirstChair test",
  );
  const tabs = page.locator(".tabs button");
  for (let index = 0; index < 4; index++) {
    await tabs.nth(index).click();
    assert.equal(await page.locator(".feature:visible").count(), 1);
    assert.equal(await tabs.nth(index).getAttribute("aria-pressed"), "true");
  }
  await tabs.first().click();
  const slider = page.locator(".feature:visible input").first();
  await slider.fill("50");
  assert.match(
    await page.locator(".feature:visible .calc").innerText(),
    /\$6,300\.00/,
  );
  await page.locator(".feature:visible .demohead button").click();
  assert.equal(await slider.inputValue(), "25");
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
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".menu").click();
  assert.equal(
    await page.locator(".menu").getAttribute("aria-expanded"),
    "true",
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await page.locator(".menu").getAttribute("aria-expanded"),
    "false",
  );
  assert.deepEqual(errors, []);
  console.log("Browser checks passed at five widths and in both languages.");
} finally {
  await browser?.close();
  server.close();
}
