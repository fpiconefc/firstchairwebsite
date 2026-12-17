import assert from "node:assert/strict";
import { routes } from "../src/config/routes.js";
export async function checkCareers(page, base, widths, shots) {
  const pick = (selector) => page.locator(selector);
  const fit = async () =>
    assert.deepEqual(
      await page.evaluate(() => {
        const errors = [
          ...document.querySelectorAll(
            ".jr button,.jr a,.jr h1,.jr h2,.jr h3,.jr select",
          ),
        ]
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent.trim().slice(0, 40));
        if (document.documentElement.scrollWidth > innerWidth)
          errors.push("overflow");
        return errors;
      }),
      [],
      page.url() + " " + page.viewportSize().width,
    );
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "es"]) {
      const root = base + routes.careers[lang];
      await page.goto(root);
      await page.evaluate(() => document.fonts.ready);
      await fit();
      if (shots && [390, 1440].includes(width))
        await page.screenshot({
          path: `${shots}/careers-${lang}-${width}.png`,
          fullPage: true,
        });
      await pick(".jr-top a[href='#positions']").click();
      const top = (await pick("#positions").boundingBox()).y;
      assert.ok(top >= 70 && top < 140);
      await pick("#keyword").fill("unknown job");
      assert.ok(await pick("#no-match").isVisible());
      await pick("#keyword").fill("apex");
      assert.equal(await pick("[data-job]:visible").count(), 1);
      await pick("#clear").click();
      if (width <= 820) await pick("#toggle-filters").click();
      await pick("#area").selectOption("qa");
      assert.equal(await pick("[data-job]:visible").count(), 1);
      await pick("[data-job]:visible").click();
      assert.equal(page.url(), root + "salesforce-qa-engineer/");
      await fit();
      if (width <= 820) {
        await pick(".jr-back:visible").click();
        assert.equal(await pick("#area").inputValue(), "qa");
        await pick("[data-job]:visible").click();
      }
      await pick("#role-details [data-apply]:visible").first().click();
      assert.equal(
        await pick("#position").inputValue(),
        "salesforce-qa-engineer",
      );
      assert.equal(
        await pick("#specialty").inputValue(),
        "Salesforce QA Engineer",
      );
      await pick(".jr-top [data-apply]").click();
      assert.equal(await pick("#position").inputValue(), "");
      await pick("[data-slide='1']").click();
      assert.ok(await pick(".jr-track").evaluate((el) => el.scrollLeft > 0));
      await pick("#questions summary").first().click();
      assert.ok(await pick("details[open] p").isVisible());
    }
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const suffix = "salesforce-developer/";
    await page.goto(base + routes.careers.en + suffix);
    assert.ok(await pick("[data-role='salesforce-developer']").isVisible());
    await pick("#role-details [data-apply]:visible").first().click();
    const fixture = {
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-test"),
    };
    await pick("#cv").setInputFiles({ ...fixture, name: "fake.exe" });
    assert.equal(await pick("#cv").inputValue(), "");
    await pick("#cv").setInputFiles({
      ...fixture,
      buffer: Buffer.alloc(5242881),
    });
    assert.equal(await pick("#cv").inputValue(), "");
    await pick("#cv").setInputFiles(fixture);
    await pick("#first").fill("Example");
    await pick(".langs").click();
    await page.waitForURL(base + routes.careers.es + suffix);
    assert.equal(await pick("#first").inputValue(), "Example");
    assert.equal(await pick("#file-info").textContent(), "sample.pdf");
    assert.equal(await pick("#position").inputValue(), "salesforce-developer");
    await pick("#last").fill("Test");
    await pick("#country").fill("Argentina");
    await pick("#email").fill("example@example.invalid");
    await pick("#experience").selectOption("1");
    await pick("#english").selectOption("2");
    const requests = [];
    const log = (r) => requests.push(r.url());
    page.on("request", log);
    await pick("#review").click();
    assert.ok(await pick("#checked").isVisible());
    await pick("#remove-file").click();
    assert.equal(await pick("#cv").inputValue(), "");
    assert.deepEqual(requests, []);
    page.off("request", log);
  }
}
