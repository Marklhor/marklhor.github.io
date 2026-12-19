// Run after building with: node check-home-footer-transition.mjs
// Set PN_DIST to use a build directory other than dist-phimotion.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";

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
    { width: 1440, height: 900 }, { width: 1920, height: 600 },
    { width: 3070, height: 382 },
  ]) {
    for (const theme of ["light", "dark"]) {
      for (const reducedMotion of ["no-preference", "reduce"]) {
        const page = await browser.newPage({ viewport, reducedMotion });
        try {
          await page.addInitScript(value => localStorage.setItem("theme", value), theme);
          await page.goto(url, { waitUntil: "networkidle" });
          await page.evaluate(() => document.fonts.ready);
          const toggle = page.locator(".home-footer__toggle");
          const drawer = page.locator(".home-footer__drawer");
          // Keyboard activation pins the drawer even when its position changes.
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
          }
          console.log(viewport.width, viewport.height, theme, reducedMotion,
            "frames", frames.length, "opacity min", frames.length ? Math.min(...frames.map(f => f.opacity)) : "immediate");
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
