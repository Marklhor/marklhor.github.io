import { checkIconRendering } from "./check-icon-rendering.mjs";
import { motionControls } from "./src/contexts/home/domain/home.content.js";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(file, import.meta.url));
const { sha256, ...metadata } = JSON.parse(
  read("./dist-phimotion/phimotion/manifest.json"),
);
assert.deepEqual(metadata, JSON.parse(read("./vendor/phimotion/metadata.json")));
assert.equal(metadata.author, "Marklhor");
assert.ok(!Object.hasOwn(metadata, "autor"));
const files = [
  "LICENSE",
  "src/cloud.js",
  "src/domain.js",
  "src/index.js",
  "src/render.js",
];
assert.deepEqual(Object.keys(sha256).sort(), files);
for (const file of files) {
  const source = read("./vendor/phimotion/" + file);
  assert.equal(sha256[file], createHash("sha256").update(source).digest("hex"));
  assert.deepEqual(read("./dist-phimotion/phimotion/" + file + ".txt"), source);
}
const server = await preview({
  build: { outDir: "dist-phimotion" },
  preview: { host: "127.0.0.1", port: 4428, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  await checkIconRendering(browser, "http://127.0.0.1:4428/#/");
  const tab = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  tab.on("pageerror", (err) => console.log("error", err.message));
  tab.on("console", (m) => {
    if (m.type() === "warning") console.log(m.text().slice(0, 90));
  });
  await tab.goto("http://127.0.0.1:4428/#/");
  const { compare } = await import("./vendor/phimotion/benchmarks/geometry.js");
  console.log(await tab.evaluate(compare));
  const button = tab.locator(".pm-controls button:not(.pm-game)");
  await button.waitFor({ timeout: 8000 });
  const game = tab.locator(".pm-game");
  async function checkGameToggle() {
    for (const enabled of [true, false]) {
      await game.click();
      assert.equal(await game.getAttribute("aria-pressed"), String(enabled));
      const layout = await tab.locator(".tech-icons").evaluate((list) => {
        const canvas = list.querySelector("canvas");
        const style = getComputedStyle(list);
        return {
          active: list.classList.contains("pm-active"),
          anchored: canvas.offsetParent === list,
          overflow: style.overflow,
          scroll: style.touchAction.includes("pan-y"),
          imageOpacity: getComputedStyle(list.querySelector("img")).opacity,
        };
      });
      assert.deepEqual(layout, {
        active: true,
        anchored: true,
        overflow: "visible",
        scroll: !enabled,
        imageOpacity: "0",
      });
    }
  }
  await checkGameToggle();
  await tab.waitForTimeout(900);
  await tab.screenshot({ path: "dist-phimotion/check.png" });
  console.log(
    "screen",
    await tab.locator("canvas").boundingBox(),
    await button.getAttribute("aria-label"),
  );
  await button.click({ timeout: 2500 });
  await tab.locator(".home__cta a").click();
  await tab.waitForURL(/#\/mon-parcours$/, { timeout: 3000 });
  await tab.goBack();
  await tab.waitForURL(/#\/$/, { timeout: 3500 });
  await button.waitFor({ timeout: 8000 });
  assert.equal(await button.getAttribute("aria-label"), motionControls.play);
  console.log("after navigation", await button.getAttribute("aria-label"));
  // A single coalesced move crosses four icons while autoplay stays paused.
  const row = tab.locator(".tech-icons__icon:visible");
  const first = await row.first().boundingBox();
  const fourth = await row.nth(3).boundingBox();
  await tab.locator("canvas").evaluate((canvas) => {
    const ctx = canvas.getContext("2d");
    const draw = ctx.drawImage.bind(ctx);
    const fragments = new Set();
    const clear = ctx.clearRect.bind(ctx);
    ctx.clearRect = (...args) => {
      fragments.clear();
      clear(...args);
    };
    ctx.drawImage = (image, ...args) => {
      // Feedback may be on the intact image or the remaining source cells.
      if (
        (args.length === 4 ||
          (args.length === 8 &&
            ctx.globalCompositeOperation === "destination-over")) &&
        ctx.filter === "brightness(1.1)"
      )
        canvas.pressSeen = true;
      if (args.length === 8 && ctx.globalAlpha > 0) fragments.add(image);
      draw(image, ...args);
    };
    canvas.fragmentCount = () => fragments.size;
  });
  const y = first.y + first.height / 2;
  await tab.mouse.move(first.x + first.width / 2, y);
  await tab.mouse.down();
  await tab.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  assert.equal(
    await tab.locator("canvas").evaluate((canvas) => canvas.pressSeen),
    true,
  );
  await tab.mouse.move(fourth.x + fourth.width / 2, y);
  await tab.mouse.up();
  await tab.waitForTimeout(210);
  console.log(
    "swipe",
    await tab
      .locator("canvas")
      .evaluate((canvas) => [canvas.fragmentCount(), canvas.hidden]),
  );
  await tab.waitForFunction(
    () => document.querySelector(".pm-surface")?.fragmentCount?.() === 4,
    null,
    { timeout: 2000 },
  );
  assert.equal(await button.getAttribute("aria-label"), motionControls.play);
  const r = await tab.locator(".tech-icons").boundingBox();
  await tab.touchscreen.tap(r.x + 18, r.y + 20);
  await tab.waitForTimeout(50);
  assert.equal(await button.getAttribute("aria-label"), motionControls.play);
  console.log("after tap", await button.getAttribute("aria-label"));
  await tab.screenshot({ path: "dist-phimotion/stopped.png" });
  await tab.waitForTimeout(250);
  await tab.touchscreen.tap(r.x + 18, r.y + 20);
  await tab.touchscreen.tap(r.x + 18, r.y + 20);
  await tab.waitForTimeout(300);
  assert.equal(await button.getAttribute("aria-label"), motionControls.pause);
  console.log("double", await button.getAttribute("aria-label"));
  await button.press("Home");
  assert.equal(await button.getAttribute("aria-label"), motionControls.play);
  await button.click();
  for (const width of [320, 390, 800, 1199, 1200, 1201, 1440]) {
    await tab.setViewportSize({ width, height: 900 });
    await tab.waitForTimeout(100);
    await checkGameToggle();
    const w = await tab.locator(".tech-icons").boundingBox();
    const b = await tab.locator("canvas").boundingBox();
    const rows = await tab.locator(".tech-icons").evaluate((list) => {
      const shown = [...list.querySelectorAll(".tech-icons__box")].filter(
        (el) => el.offsetWidth,
      );
      return {
        count: shown.length,
        rows: new Set(shown.map((el) => el.offsetTop)).size,
        min: Math.min(
          ...shown.map((el) => Math.min(el.offsetWidth, el.offsetHeight)),
        ),
        reserve: list.querySelectorAll("[data-pm-reserve]").length,
      };
    });
    console.log(width, rows);
    assert.ok(rows.rows === 1 && rows.min >= 42 && rows.reserve > 0);
    assert.equal(rows.count + rows.reserve, 40);
    assert.ok(w.x >= 0 && w.x + w.width <= width + 1);
    assert.ok(w && b && b.width > 0 && Math.abs(w.width - b.width) < 1);
  }
  await tab.emulateMedia({ reducedMotion: "reduce" });
  await tab.waitForTimeout(200);
  assert.equal(await tab.locator("canvas").count(), 0);
  console.log("reduced", await tab.locator("canvas").count());
} finally {
  await browser?.close();
  server.httpServer.close();
}
