import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "vite";

// Test d’intégration de W17. L’instrumentation reste dans le navigateur de test.
// Le moteur livré et les fichiers de production restent inchangés.
const server = await createServer({
  server: { host: "127.0.0.1", port: 4491, strictPort: true, hmr: false },
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 });
  let instrumented = false;
  await page.route("**/vendor/phimotion-course/src/index.js*", async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const declaration = "export function createPhiMotion(";
    assert.ok(source.includes(declaration), "Format inattendu du module Vite");
    instrumented = true;
    const body = source.replace(declaration, "function originalCreatePhiMotion(") +
      "\nexport function createPhiMotion(...args) { const engine = originalCreatePhiMotion(...args); window.__pnW17 = engine; return engine; }\n";
    await route.fulfill({ response, body });
  });
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    const pending = new Map();
    let sequence = 0;
    window.requestAnimationFrame = (callback) => {
      const id = ++sequence;
      const entry = {};
      pending.set(id, entry);
      const schedule = () => {
        entry.frame = request((time) => { pending.delete(id); callback(time); });
      };
      if (window.__pnSlowFrames) entry.timer = setTimeout(schedule, 35);
      else schedule();
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      const entry = pending.get(id);
      if (!entry) return;
      if (entry.timer !== undefined) clearTimeout(entry.timer);
      if (entry.frame !== undefined) cancel(entry.frame);
      pending.delete(id);
    };
  });
  await page.goto("http://127.0.0.1:4491/#/");
  await page.locator(".tech-icons.pm-active canvas").waitFor({ timeout: 20000 });
  assert.ok(instrumented);
  const snapshot = () => page.evaluate(() => ({
    ...window.__pnW17.getPerformance(),
    width: document.querySelector(".tech-icons canvas").width,
    height: document.querySelector(".tech-icons canvas").height,
  }));
  await page.waitForFunction(() => window.__pnW17?.getPerformance().fps >= 45, null,
    { timeout: 20000, polling: 250 });
  const initial = await snapshot();
  assert.equal(initial.resolution, "ultra");
  await page.evaluate(() => { window.__pnSlowFrames = true; });
  await page.waitForFunction(() => window.__pnW17.getPerformance().resolution !== "ultra", null,
    { timeout: 45000, polling: 250 });
  const lowered = await snapshot();
  assert.ok(lowered.width < initial.width, "Le tampon doit diminuer lors d’une transition sûre");
  const pause = page.locator(".pm-controls button:not(.pm-game)");
  await pause.click();
  await page.evaluate(() => { window.__pnSlowFrames = false; });
  await page.waitForTimeout(1200);
  const paused = await snapshot();
  assert.equal(paused.width, lowered.width);
  await pause.click();
  await page.waitForFunction(() => window.__pnW17.getPerformance().resolution === "ultra", null,
    { timeout: 60000, polling: 250 });
  const recovered = await snapshot();
  assert.equal(recovered.width, initial.width);
  console.log("W17 Home", { initial, lowered, paused, recovered });
} finally {
  if (browser) await browser.close();
  await server.close();
}
