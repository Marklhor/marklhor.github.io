// Run after building with: node check-home-footer-transition.mjs
// Set PN_DIST to use a build directory other than dist-phimotion.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";

async function checkDrawerNavigation(page, touch) {
  const toggle = page.locator(".home-footer__toggle");
  const drawer = page.locator(".home-footer__drawer");
  const activate = locator => touch ? locator.tap() : locator.click();
  for (const path of ["/a-propos", "/github", "/github", "/mentions-legales", "/cv", "/mon-parcours", "/"]) {
    const samePage = await page.evaluate(path => location.hash === "#" + path, path);
    if (await page.locator("main.parcours").count()) {
      await toggle.waitFor({ state: "hidden" });
      const scrollNearEnd = distance => page.evaluate(async distance => {
        window.scrollTo({ top: document.documentElement.scrollHeight - innerHeight - distance, behavior: "instant" });
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return !document.querySelector(".home-footer").inert;
      }, distance);
      await scrollNearEnd(0);
      await toggle.waitFor({ state: "visible" });
      for (const [distance, visible] of [
        [300, false], [221, false], [220, true], [230, true], [218, true],
        [299, true], [300, false], [290, false], [301, false], [225, false],
      ]) {
        assert.equal(await scrollNearEnd(distance), visible, `Visibilité du bouton à ${distance}px du bas`);
      }
      await toggle.waitFor({ state: "hidden" });
    }
    const start = await page.evaluate(() => {
      const top = document.querySelector("main.parcours, main.cv") ? document.documentElement.scrollHeight : 300;
      window.scrollTo({ top, behavior: "instant" });
      return window.scrollY;
    });
    await toggle.waitFor({ state: "visible" });
    const masked = await page.evaluate(() => {
      const spacer = document.querySelector(".footer-clearance");
      return spacer && getComputedStyle(spacer, "::after").position === "fixed";
    });
    assert.ok(!masked, "Un calque fixe masque le bas de la page");
    await activate(toggle);
    await drawer.waitFor({ state: "visible" });
    await page.waitForFunction(() => !document.querySelector(".footer-drawer-enter-active"));
    await page.waitForFunction(() => {
      const root = document.querySelector(".home-footer");
      const panel = getComputedStyle(root.querySelector(".home-footer__drawer")).backgroundColor;
      const strip = getComputedStyle(root, "::before");
      return getComputedStyle(root).backgroundColor === panel ||
        (strip.content !== "none" && strip.opacity === "1" && strip.backgroundColor === panel);
    }, null, { timeout: 2500 });
    await activate(drawer.locator(`a[href="#${path}"]`));
    await page.waitForURL(url => url.hash === "#" + path);
    await drawer.waitFor({ state: "hidden" });
    const offsets = await page.evaluate(async () => {
      const positions = [];
      for (let frame = 0; frame < 5; frame++) {
        await new Promise(requestAnimationFrame);
        positions.push(window.scrollY);
      }
      return positions;
    });
    assert.ok(offsets.every(y => y === (samePage ? start : 0)), `Défilement inattendu sur ${path}: ${offsets}`);
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  }

  const burger = page.locator(".nav__burger");
  for (const path of ["/a-propos", "/mon-parcours", "/"]) {
    const reading = await page.locator("main:not(.home)").count();
    if (reading) {
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    }
    await activate(toggle);
    await drawer.waitFor({ state: "visible" });
    const layout = () => page.evaluate(() => [window.scrollY, document.querySelector("main").getBoundingClientRect().width]);
    const before = await layout();
    if (touch) await burger.tap();
    else await burger.press("Enter");
    await drawer.waitFor({ state: "hidden" });
    if (reading) assert.deepEqual(await layout(), before, "Le menu déplace la page");
    await activate(page.locator(`#nav-menu a[href="#${path}"]`));
    await page.waitForURL(url => url.hash === "#" + path);
    await page.locator("#nav-menu").waitFor({ state: "hidden" });
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  }
}

const server = await preview({
  build: { outDir: process.env.PN_DIST || "dist-phimotion" },
  preview: { host: "127.0.0.1", port: 0 },
});
const url = `http://127.0.0.1:${server.httpServer.address().port}/#/`;
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  for (const viewport of [
    { width: 390, height: 844 }, { width: 1200, height: 640 },
    { width: 1366, height: 768 }, { width: 1440, height: 900 }, { width: 1920, height: 600 },
    { width: 3070, height: 382 },
  ]) {
    for (const theme of ["light", "dark"]) {
      for (const reducedMotion of ["no-preference", "reduce"]) {
        const hasTouch = viewport.width === 390;
        const page = await browser.newPage({ viewport, reducedMotion, hasTouch });
        try {
          await page.addInitScript(value => localStorage.setItem("theme", value), theme);
          await page.goto(url, { waitUntil: "networkidle" });
          await page.evaluate(() => document.fonts.ready);
          const toggle = page.locator(".home-footer__toggle");
          const drawer = page.locator(".home-footer__drawer");
          // Keyboard activation pins the drawer independently of hover.
          await toggle.focus();
          await page.keyboard.press("Enter");
          await page.waitForFunction(() => document.querySelector(".home-footer__toggle")?.getAttribute("aria-expanded") === "true");
          await page.waitForFunction(() => !document.querySelector(".footer-drawer-enter-active"));
          await drawer.waitFor({ state: "visible" });
          const wasInFlow = await page.locator(".home-footer").evaluate(el => el.classList.contains("home-footer--flow"));
          await page.evaluate(() => {
            window.footerFrames = [];
            const sample = () => {
              const drawer = document.querySelector(".footer-drawer-leave-active");
              if (drawer) {
                const style = getComputedStyle(drawer);
                window.footerFrames.push({
                  opacity: Number(style.opacity), background: style.backgroundColor,
                  height: drawer.getBoundingClientRect().height,
                  inFlow: drawer.parentElement.classList.contains("home-footer--flow"),
                });
              }
              if (window.footerSampling) requestAnimationFrame(sample);
            };
            window.footerSampling = true;
            requestAnimationFrame(sample);
          });
          await page.keyboard.press("Escape");
          await drawer.waitFor({ state: "hidden" });
          const frames = await page.evaluate(() => {
            window.footerSampling = false;
            return window.footerFrames;
          });
          if (reducedMotion === "no-preference") {
            assert.ok(frames.length > 1, "La fermeture doit être observée pendant la transition");
            assert.ok(frames.every(frame => frame.opacity === 1 &&
              frame.background !== "rgba(0, 0, 0, 0)"),
              `Volet transparent pendant la fermeture à ${viewport.width}px, ${theme}`);
            assert.ok(frames.some(frame => frame.height > 1), "Le volet doit rester visible pendant son repli");
            if (wasInFlow) assert.ok(frames.every(frame => frame.inFlow), "Le volet quitte le flux trop tôt");

            // Reuse the initial coordinates so Playwright cannot follow a moving target.
            const box = await toggle.boundingBox();
            const x = box.x + box.width / 2;
            const y = box.y + box.height / 2;
            for (let step = 0; step < 8; step++) {
              if (hasTouch) await page.touchscreen.tap(x, y);
              else await page.mouse.click(x, y);
              await page.waitForTimeout(110);
              assert.equal(await toggle.getAttribute("aria-expanded"), String(step % 2 === 0),
                `Activation ${step + 1} manquée à ${viewport.width}px`);
              const current = await toggle.boundingBox();
              assert.ok(Math.abs(current.x - box.x) < 1 && Math.abs(current.y - box.y) < 1,
                `Déplacement de la commande à ${viewport.width}px`);
            }
            await drawer.waitFor({ state: "hidden" });
            if ([1366, 1440].includes(viewport.width)) {
              await page.mouse.move(10, 10);
              for (let step = 0; step < 8; step++) {
                const inside = step % 2 === 0;
                await page.mouse.move(inside ? x : x + box.width * 1.5, y);
                await page.waitForTimeout(110);
                assert.equal(await toggle.getAttribute("aria-expanded"), String(inside),
                  `Survol rapide incorrect à l’étape ${step + 1}`);
              }
              await drawer.waitFor({ state: "hidden" });
            }
          }
          console.log(viewport.width, viewport.height, theme, reducedMotion,
            "frames", frames.length, "opacity min", frames.length ? Math.min(...frames.map(f => f.opacity)) : "immediate");
          if (theme === "light" && [390, 1440].includes(viewport.width)) {
            await checkDrawerNavigation(page, hasTouch);
          }
        } finally {
          await page.close();
        }
      }
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
