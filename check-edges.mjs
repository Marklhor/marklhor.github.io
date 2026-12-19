import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";

const server = await preview({
  build: { outDir: "dist-phimotion" },
  preview: { host: "127.0.0.1", port: 4429, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = [];
  for (const deviceScaleFactor of [1, 1.25, 1.5, 2]) {
    const page = await browser.newPage({
      viewport: { width: 1441, height: 900 },
      deviceScaleFactor,
    });
    await page.goto("http://127.0.0.1:4429/#/");
    const canvas = page.locator(".pm-surface");
    await canvas.waitFor({ timeout: 10000 });
    const area = await page.locator(".tech-icons").boundingBox();
    const y = area.y + area.height - 12;
    await page.mouse.move(area.x + 19, y);
    await page.mouse.down();
    await page.mouse.move(area.x + area.width - 12, y, { steps: 55 });
    await page.mouse.up();
    await page.waitForTimeout(7200);
    const result = await canvas.evaluate((c) => {
      const ctx = c.getContext("2d");
      const count = () =>
        ctx
          .getImageData(0, c.height - 1, c.width, 1)
          .data.filter((v, i) => i % 4 === 3 && v > 0).length;
      const afterDrag = count();
      // Force coverage of the edge even if the pointer missed the last row.
      ctx.save();
      ctx.resetTransform();
      ctx.fillRect(0, c.height - 1, c.width, 1);
      ctx.restore();
      return { afterDrag, width: c.width, height: c.height };
    });
    await page.mouse.click(area.x + 19, y);
    await page.waitForTimeout(450);
    const afterReset = await canvas.evaluate(
      (c) =>
        c
          .getContext("2d")
          .getImageData(0, c.height - 1, c.width, 1)
          .data.filter((v, i) => i % 4 === 3 && v > 0).length,
    );
    results.push({
      deviceScaleFactor,
      ...result,
      afterReset,
      hidden: await canvas.isHidden(),
    });
    await page.close();
  }
  console.table(results);
  for (const r of results) {
    assert.equal(r.hidden, false);
    assert.equal(r.afterDrag, 0);
    assert.equal(r.afterReset, 0);
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
