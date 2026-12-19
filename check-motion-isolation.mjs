import { createServer } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";

// Standalone local fixture. No test hooks or dependencies in the production bundle.
const server = await createServer({
  plugins: [
    {
      name: "isolation-hosts",
      configureServer(dev) {
        dev.middlewares.use("/isolation.html", (_, res) => {
          res.setHeader("Content-Type", "text/html");
          res.end(`<!doctype html><link rel="icon" href="data:,"><style>
 section{width:840px;padding-top:100px;height:250px}ul{display:flex;padding:0;list-style:none;margin:0}*{box-sizing:border-box} </style>
 <section id="a"></section><section id="b"></section>
 <script type="module" src="/motion-isolation-hosts.js"></script>`);
        });
      },
    },
  ],
  server: { host: "127.0.0.1", port: 4436, strictPort: true, hmr: false },
});
let browser;
try {
  await server.listen();
  // Compare identical CPU-rasterized pixels. The separate qualification run uses default acceleration.
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args:
      process.env.PHIMOTION_DEFAULT_CANVAS === "1"
        ? []
        : ["--disable-accelerated-2d-canvas"],
  });
  for (const mode of ["native", "vue"]) {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 840 },
    });
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("console", (m) => {
      if (m.text().includes("ResizeObserver loop")) errors.push(m.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("http://127.0.0.1:4436/isolation.html?" + mode);
    const canvas = (id) => page.locator("#" + id + " canvas");
    const pixels = (id) => canvas(id).evaluate((el) => el.toDataURL());
    const labels = (id) =>
      page
        .locator("#" + id + " img:not([data-pm-reserve])")
        .evaluateAll((nodes) => nodes.map((i) => i.getAttribute("aria-label")));
    const action = (id, key) =>
      page.evaluate(([id, key]) => window.hosts[id][key](), [id, key]);
    for (const id of ["a", "b"]) await canvas(id).waitFor();
    for (const [a, b] of [
      ["a", "b"],
      ["b", "a"],
    ]) {
      // Pause a moving pose, including when Vue delays the first cycle.
      const initial = await pixels(a);
      await page.waitForFunction(
        ([id, before]) =>
          document.querySelector("#" + id + " canvas").toDataURL() !== before,
        [a, initial],
      );
      await page.waitForTimeout(500);
      await action(a, "pause");
      await page.waitForTimeout(100);
      assert.equal(await action(a, "state"), "paused");
      const pose = await pixels(a),
        ids = await labels(a);
      const first = await pixels(b);
      await page.waitForFunction(
        ([id, before]) =>
          document.querySelector("#" + id + " canvas").toDataURL() !== before,
        [b, first],
      );
      await action(b, "free");
      const row = await page.locator("#" + b + " ul").boundingBox();
      const frozen = await page.locator("#" + a + " ul").boundingBox();
      // Enter from outside both hosts. Crossing the second host must
      // not transfer ownership or change the paused pixels.
      await page.mouse.move(row.x + row.width + 12, row.y + 20);
      await page.mouse.down();
      await page.mouse.move(row.x + row.width / 2, row.y + 20, { steps: 6 });
      await page.mouse.move(frozen.x + 100, frozen.y + 22, { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(100);
      assert.ok(await pixels(a) === pose,"outside drag reached a second instance");
      await page.mouse.move(row.x + 20, row.y + 25);
      await page.mouse.down();
      await page.mouse.move(row.x + row.width - 20, row.y + 25, { steps: 5 });
      await page.mouse.move(frozen.x + 80, frozen.y + 25, { steps: 4 });
      await page.waitForTimeout(80);
      assert.ok(
        (await pixels(a)) === pose,
        "foreign drag changed paused pixels",
      );
      await action(b, "destroy");
      await page.mouse.up();
      assert.equal(await canvas(b).count(), 0);
      await page.evaluate((id) => window.mountHost(id), b);
      await canvas(b).waitFor();
      await canvas(b).dispatchEvent("contextlost");
      assert.ok(await canvas(b).isHidden());
      await canvas(b).dispatchEvent("contextrestored");
      await canvas(b).waitFor();
      await action(b, "disable");
      assert.ok((await pixels(a)) === pose, "remount changed paused pixels");
      assert.deepEqual(await labels(a), ids);
      assert.equal(await action(a, "state"), "paused");
      assert.equal(await action(b, "state"), "playing");
      await action(b, "enable");
      await action(a, "play");
      const moving = await pixels(a);
      await action(b, "destroy");
      await page.evaluate((id) => window.mountHost(id), b);
      await canvas(b).waitFor();
      await page.waitForFunction(
        ([id, before]) =>
          document.querySelector("#" + id + " canvas").toDataURL() !== before,
        [a, moving],
      );
    }
    if (mode === "vue") {
      const original = await labels("a");
      assert.ok(original.every(Boolean));
      await page.waitForFunction(
        (before) =>
          Array.from(
            document.querySelectorAll("#a img:not([data-pm-reserve])"),
            (i) => i.getAttribute("aria-label"),
          ).every((v) => v != null) &&
          [...document.querySelectorAll("#a img:not([data-pm-reserve])")].some(
            (el, i) => el.getAttribute("aria-label") !== before[i],
          ),
        original,
      );
      await action("a", "pause");
      const order = await labels("a");
      assert.ok(order.every(Boolean));
      for (const [width, count] of [
        [390, 9],
        [840, order.length],
      ]) {
        await page
          .locator("#a")
          .evaluate((el, w) => (el.style.width = w + "px"), width);
        await page.waitForFunction(
          (n) => document.querySelectorAll("#a img[aria-label]").length === n,
          count,
        );
        assert.deepEqual(await labels("a"), order.slice(0, count));
        assert.equal(await action("a", "state"), "paused");
      }
    }
    assert.deepEqual(errors, []);
    console.log(mode, "Q06 both directions passed");
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
