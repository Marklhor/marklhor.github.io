import { checkIconRendering } from "./check-icon-rendering.mjs";
import { chromium, firefox } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const base = new URL(process.env.PN_URL || "http://127.0.0.1:4492/");
assert.equal(base.hostname, "127.0.0.1");
const dir = process.env.GEOMETRY_DIR,
  phase = process.env.PHASE;
if (dir) {
  assert.ok(["before", "after"].includes(phase));
  mkdirSync(dir, { recursive: true });
}
for (const name of ["firefox", "chrome"]) {
  const browser =
    name === "firefox"
      ? await firefox.launch()
      : await chromium.launch({ channel: name });
  try {
    const results = [];
    if (name === "firefox")
      await checkIconRendering(
        browser,
        base.href + "#/",
        process.env.PN_DIST || "dist",
      );
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.setDefaultTimeout(10500);
      await page.goto(base.href + "#/");
      await page.locator(".tech-icons.pm-active").waitFor();
      const pause = page.locator(".pm-controls button:not(.pm-game)");
      await pause.click();
      await page.waitForTimeout(180);
      const geometry = await page.evaluate(() =>
        [
          ".skills-stage",
          ".tech-icons",
          ".pm-controls",
          ".tech-icons canvas",
        ].map((sel) => {
          const { x, y, width, height } = document
            .querySelector(sel)
            .getBoundingClientRect();
          return [x, y, width, height];
        }),
      );
      results.push(geometry);
      if (dir)
        await page.screenshot({
          path: dir + "/" + name + "-" + phase + "-paused-" + width + ".png",
        });
      const game = page.locator(".pm-game");
      await game.click();
      assert.equal(await game.getAttribute("aria-pressed"), "true");
      const row = page.locator(".tech-icons__icon:visible");
      const start = await row.first().boundingBox(),
        end = await row.last().boundingBox();
      const canvas = page.locator(".tech-icons canvas");
      const snapshot = () => canvas.evaluate((el) => el.toDataURL());
      const before = await snapshot();
      await page.mouse.move(start.x + 1, start.y + 8);
      await page.mouse.down();
      await page.mouse.move(end.x + end.width - 1, end.y + 8);
      await page.mouse.up();
      await page.waitForTimeout(200);
      assert.ok((await snapshot()) !== before);
      await game.click();
      await page.goto(base.href + "#/mon-parcours");
      const toggle = page.locator(".about__navigation-toggle");
      await toggle.scrollIntoViewIfNeeded();
      await toggle.hover();
      const svg = toggle.locator(".about__navigation-fractal");
      const opacity = () =>
        svg.evaluate((el) => el.style.getPropertyValue("--fractal-opacity"));
      await page.waitForTimeout(1400);
      assert.equal(await opacity(), "1");
      assert.equal(await svg.locator("g > g").count(), 7);
      await page.mouse.move(1, 1);
      await page.waitForTimeout(1400);
      assert.equal(await opacity(), "0");
      await page.goBack();
      await pause.waitFor();
      assert.equal(
        await pause.evaluate((el) => el.classList.contains("play")),
        true,
      );
      assert.deepEqual(errors, []);
      console.log(name, width, JSON.stringify(geometry), "OK");
      await page.close();
    }
    if (dir) {
      writeFileSync(
        dir + "/" + name + "-active-" + phase + ".json",
        JSON.stringify(results),
      );
      if (phase === "after")
        assert.deepEqual(
          results,
          JSON.parse(readFileSync(dir + "/" + name + "-active-before.json")),
        );
    }
    const page = await browser.newPage({
      viewport: { width: 1440, height: 840 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(7500);
    await page.goto(base.href + "#/mon-parcours");
    const toggle = page.locator(".about__navigation-toggle");
    await toggle.scrollIntoViewIfNeeded();
    const test = async (value) =>
      page.waitForFunction(
        (v) =>
          document
            .querySelector(".about__navigation-fractal")
            ?.style.getPropertyValue("--fractal-opacity") === v,
        value,
      );
    await page.keyboard.press("Tab");
    await toggle.focus();
    await test("1");
    await page.keyboard.press("Tab");
    await test("0");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await toggle.hover();
    await test("1");
    await page.mouse.move(0, 0);
    await test("0");
    console.log(name, "keyboard, reduced OK");
    await page.close();
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    await mobile.goto(base.href + "#/mon-parcours");
    const button = mobile.locator(".about__navigation-toggle");
    await button.tap();
    await mobile.waitForFunction(
      () =>
        document
          .querySelector(".about__navigation-fractal")
          .style.getPropertyValue("--fractal-opacity") === "1",
      null,
      { timeout: 5500 },
    );
    await button.tap();
    await mobile.waitForFunction(
      () =>
        document
          .querySelector(".about__navigation-fractal")
          .style.getPropertyValue("--fractal-opacity") === "0",
      null,
      { timeout: 5500 },
    );
    console.log(name, "touch OK");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
