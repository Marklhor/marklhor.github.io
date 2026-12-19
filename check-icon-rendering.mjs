import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { techIcons } from "./src/contexts/home/domain/home.content.js";

export async function checkIconRendering(browser, url, directory = "dist-phimotion") {
  const sources = techIcons.flatMap(({ src, lightSrc }) => lightSrc ? [src, lightSrc] : [src]);
  for (const path of sources) {
    assert.ok(readFileSync("public" + path).equals(readFileSync(directory + path)),
      "Stale compiled icon: " + path);
  }

  for (const colorScheme of ["dark", "light"]) {
    const page = await browser.newPage({ colorScheme, viewport: { width: 390, height: 844 } });
    try {
      await page.goto(url);
      await page.waitForSelector(".tech-icons.pm-active");
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForFunction(() => {
          const canvas = document.querySelector(".tech-icons.pm-active canvas");
          return canvas && Math.abs(canvas.getBoundingClientRect().width -
            canvas.parentElement.getBoundingClientRect().width) < 1;
        });
        const icons = await page.locator(".tech-icons img").evaluateAll(async images => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 96;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          const results = [];
          for (const image of images) {
            await image.decode();
            const url = new URL(image.currentSrc);
            const rect = image.getBoundingClientRect();
            ctx.clearRect(0, 0, 96, 96);
            ctx.drawImage(image, 0, 0, 96, 96);
            const pixels = ctx.getImageData(0, 0, 96, 96).data;
            let left = 96, right = -1;
            for (let i = 0; i < 96 * 96; i++) {
              if (pixels[i * 4 + 3] <= 64) continue;
              left = Math.min(left, i % 96);
              right = Math.max(right, i % 96);
            }
            results.push({
              path: url.pathname, revision: url.searchParams.get("v"),
              natural: [image.naturalWidth, image.naturalHeight],
              slot: [rect.width, rect.height], paintedWidth: right - left + 1,
            });
          }
          return results;
        });
        const expected = techIcons.map(({ src, lightSrc }) =>
          colorScheme === "light" && lightSrc ? lightSrc : src);
        assert.deepEqual(icons.map(icon => icon.path).sort(), expected.sort());
        for (const icon of icons) {
          const label = [colorScheme, width, icon.path].join(" ");
          assert.ok(Math.abs(icon.slot[0] - icon.slot[1]) < 1, label + " distorted slot");
          assert.ok(icon.paintedWidth > 0, label + " blank texture");
          if (!icon.path.startsWith("/assets/img/pn-")) continue;
          assert.ok(icon.revision, label + " unversioned texture");
          assert.deepEqual(icon.natural, [64, 64], label);
          // The narrowest PN artwork spans 70/96 pixels. The Firefox regression halves it.
          assert.ok(icon.paintedWidth >= 60, label + " compressed to " + icon.paintedWidth);
        }
      }
    } finally {
      await page.close();
    }
  }
  console.log("Home SVGs verified:", sources.length, "files, dark/light, 390/1440");
}
