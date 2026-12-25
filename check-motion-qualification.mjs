import { chromium } from "playwright-core";
import { preview } from "vite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const server = await preview({
  build: { outDir: "dist-phimotion" },
  preview: { host: "127.0.0.1", port: 4432, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const url = "http://127.0.0.1:4432/#/";
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript(() => {
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      violations.push(e.effectiveDirective),
    );
  });
  // Only the existing local bootstrap may run inline. Test policy, not production headers.
  await page.route("**/", async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replaceAll("\r\n", "\n");
    const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
      ([, s]) =>
        "'sha256-" + createHash("sha256").update(s).digest("base64") + "'",
    );
    await route.fulfill({
      response,
      headers: {
        ...response.headers(),
        "content-security-policy":
          "default-src 'self'; script-src 'self' " +
          hashes.join(" ") +
          "; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'",
      },
    });
  });
  await page.route("**/githubcopilot.svg", (r) => r.abort());
  const response = await page.goto(url);
  assert.match(
    response.headers()["content-security-policy"],
    /default-src 'self'/,
  );
  const canvas = page.locator(".pm-surface");
  await canvas.waitFor();
  assert.equal(
    await page
      .locator('img[data-pm-reserve][src$="/githubcopilot.svg"]')
      .first()
      .evaluate((i) => i.naturalWidth),
    0,
  );
  await canvas.evaluate((el) => el.dispatchEvent(new Event("contextlost")));
  assert.ok(await canvas.isHidden());
  assert.equal(
    await page
      .locator(".tech-icons img")
      .first()
      .evaluate((i) => getComputedStyle(i).opacity),
    "1",
  );
  await canvas.evaluate((el) => el.dispatchEvent(new Event("contextrestored")));
  await canvas.waitFor();
  console.log(
    "fallback and simulated context recovery",
    await page.evaluate(() => violations),
  );
  // Test the production module on two independent native hosts.
  const modulePath = readFileSync(
    "dist-phimotion/phimotion/course/manifest.json",
    "utf8",
  );
  assert.ok(JSON.parse(modulePath).sha256["src/index.js"]);
  const modules = Object.keys(JSON.parse(modulePath).sha256).filter(path => /^src\/[a-z]+\.js$/.test(path));
  assert.equal(modules.length, 14);
  assert.ok(modules.includes("src/performance.js") && modules.includes("src/surfaces.js"));
  for (const path of modules)
    await page.route("**/fixture/" + path.slice(4), (r) =>
      r.fulfill({
        contentType: "text/javascript",
        body: readFileSync("dist-phimotion/phimotion/course/" + path + ".txt"),
      }),
    );
  const result = await page.evaluate(async () => {
    const { createPhiMotion } = await import("/fixture/index.js");
    const original = document.querySelector(".tech-icons");
    const make = () => {
      const r = original.cloneNode(true);
      r.className = "tech-icons";
      r.querySelector("canvas").remove();
      r.querySelectorAll("img").forEach((i) => i.removeAttribute("aria-label"));
      original.after(r);
      return r;
    };
    const a = make(),
      b = make();
    await Promise.all(
      [
        ...a.querySelectorAll("img:not([data-pm-reserve])"),
        ...b.querySelectorAll("img:not([data-pm-reserve])"),
      ].map((i) => i.decode()),
    );
    const build = (r) =>
      createPhiMotion(r, { seed: 7, autoplayDelayMs: 10000, fragmentReturn: { enabled: true },
      cloudInteraction: { enabled: true } });
    const first = build(a);
    let second = build(b);
    first.pause();
    second.destroy();
    second = build(b);
    const states = [first.getState(), second.getState()];
    second.stop();
    first.stop();
    first.setFreePlay(true);
    // Let the cloned hosts complete their initial ResizeObserver delivery
    // before sampling hit boxes and dispatching the two synthetic moves.
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    const c = a.querySelector("canvas").getContext("2d");
    const boxes = [...a.querySelectorAll("img:not([data-pm-reserve])")].map(
      (i) => i.getBoundingClientRect(),
    );
    let maxTileDraws = 0,
      fragments = 0,
      peak = 0;
    const frames = [];
    const clear = c.clearRect.bind(c),
      draw = c.drawImage.bind(c);
    c.clearRect = (...args) => {
      seen.clear();
      fragments = 0;
      clear(...args);
    };
    const seen = new Set();
    c.drawImage = (img, ...args) => {
      if (args.length === 8) {
        fragments++;
        maxTileDraws = Math.max(maxTileDraws, fragments);
        seen.add(img);
        peak = Math.max(peak, seen.size);
      }
      draw(img, ...args);
    };
    const start = performance.now();
    function fire(type, rect) {
      const e = new PointerEvent(type, {
        bubbles: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        pointerType: "mouse",
        isPrimary: true,
        buttons: 0,
      });
      a.dispatchEvent(e);
    }
    // Synthetic hover needs no native pointer capture.
    fire("pointermove", boxes[0]);
    fire("pointermove", boxes.at(-1));
    fire("pointerleave", {
      left: boxes.at(-1).right + 4,
      top: boxes[0].top,
      width: 0,
      height: 0,
    });
    let last = start;
    while (performance.now() - start < 2200) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const now = performance.now();
      frames.push(now - last);
      last = now;
    }
    const metrics = first.getPerformance();
    frames.sort((a, b) => a - b);
    first.destroy();
    second.destroy();
    a.remove();
    b.remove();
    return {
      states,
      slots: boxes.length,
      peak,
      maxTileDraws,
      p50: frames[Math.floor(frames.length * 0.5)],
      p95: frames[Math.floor(frames.length * 0.95)],
      metrics,
    };
  });
  console.log("hosts and frame intervals ms", result);
  assert.deepEqual(result.states, ["paused", "playing"]);
  assert.equal(result.slots, 19);
  assert.ok(result.peak >= 19);
  assert.ok(result.maxTileDraws >= 475);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const session = await page.context().newCDPSession(page);
  const sample = async () => {
    await session.send("HeapProfiler.collectGarbage");
    return {
      bytes: (await session.send("Runtime.getHeapUsage")).usedSize,
      ...(await session.send("Memory.getDOMCounters")),
    };
  };

  const memory = [];
  for (let i = 1; i <= 50; i++) {
    await page.evaluate(() => (location.hash = "#/a-propos"));
    await canvas.waitFor({ state: "detached" });
    await page.evaluate(() => (location.hash = "#/"));
    await page.locator(".tech-icons").waitFor();
    await page.evaluate(() =>
      document
        .querySelector(".tech-icons")
        .getAnimations({ subtree: true })
        .forEach((a) => a.finish()),
    );
    await canvas.waitFor();
    assert.equal(await canvas.count(), 1);
    if ([5, 25, 50].includes(i)) memory.push(await sample());
  }
  console.log("100 route changes", memory);
  console.log(
    "policy violations",
    await page.evaluate(() => [...new Set(violations)]),
  );
  assert.deepEqual(await page.evaluate(() => violations), []);
  // An undecodable visible asset must leave the other native images readable.
  await page.route("**/linkedin.svg", (r) =>
    r.fulfill({ contentType: "image/svg+xml", body: "invalid" }),
  );
  const failed = page.waitForEvent("console", {
    predicate: (m) => m.text().includes("Animation unavailable"),
  });
  await page.reload();
  await failed;
  assert.equal(await canvas.count(), 0);
  assert.equal(
    await page
      .locator(".tech-icons img")
      .nth(1)
      .evaluate((i) => getComputedStyle(i).opacity),
    "1",
  );
  console.log("invalid foreground image: native fallback");
  assert.deepEqual(errors, []);
  await checkCourse(browser, url);
} finally {
  await browser?.close();
  server.httpServer.close();
}

async function checkCourse(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  try {
    await page.goto(url + "mon-parcours");
    const stage = page.locator("[data-pm-surface]");
    await stage.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.locator(".course-toggle").click();
    const slider = page.locator(".course-panel input");
    assert.equal(await slider.inputValue(), "56");
    await page.locator('[data-command="play"]').click();
    const active = page.locator("[data-pm-surface].active");
    await active.waitFor();
    // A drag can start over invisible HTML before a cube takes pointer capture.
    async function dragTitle() {
      const box = await stage.locator("h2").boundingBox();
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + 5, y);
      await page.mouse.down();
      try {
        await page.mouse.move(box.x + Math.min(140, box.width - 5), y, { steps: 10 });
      } finally {
        await page.mouse.up();
      }
      return page.evaluate(() => window.getSelection().toString());
    }
    assert.equal(await dragTitle(), "", "dragging during the animation selected hidden text");
    assert.equal(await active.count(), 1);
    await stage.locator("a").click({ trial: true });
    const canvas = stage.locator("canvas");
    await canvas.dispatchEvent("contextlost");
    await active.waitFor({ state: "detached" });
    await canvas.dispatchEvent("contextrestored");
    await active.waitFor();
    await page.setViewportSize({ width: 960, height: 760 });
    await page.getByRole("button", { name: "Recomposer", exact: true }).click();
    await active.waitFor({ state: "detached" });
    assert.equal(await stage.locator("h2").evaluate(el => getComputedStyle(el).opacity), "1");
    assert.ok((await dragTitle()).trim(), "the title must remain selectable at rest");
    assert.deepEqual(errors, []);
    console.log("Course profile 56%, Canvas recovery, resize and HTML restoration passed");
  } finally {
    await page.close();
  }
}
