import assert from "node:assert/strict";
import { chromium, firefox } from "playwright-core";
import { createServer, preview } from "vite";

// Capture the frame before the application and its fonts are ready.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = "1";
const colors = { dark: "#14161a", light: "#faf6ec" };
const baseline = process.argv.includes("--baseline");
const production = process.argv.includes("--preview");
const host = "127.0.0.1";
const server = production
    ? await preview({ preview: { host, port: 0 }, build: { outDir: process.env.PN_DIST || "dist" } })
    : await createServer({ server: { host, port: 0, open: false, hmr: false } });
if (!production) await server.listen();
const base = "http://" + host + ":" + server.httpServer.address().port + "/";

async function sample(page) {
    const png = await page.screenshot({ clip: { x: 8, y: 8, width: 32, height: 32 } });
    return page.evaluate(async (data) => {
        const image = new Image();
        image.src = "data:image/png;base64," + data;
        await image.decode();
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0);
        const rgb = ctx.getImageData(10, 10, 1, 1).data.slice(0, 3);
        return "#" + Array.from(rgb, (v) => v.toString(16).padStart(2, "0")).join("");
    }, png.toString("base64"));
}

async function slowStart(browser, name, theme, blockMotion) {
    const page = await browser.newPage({ colorScheme: theme === "dark" ? "light" : "dark" });
    let release;
    const pending = new Promise((resolve) => {
        release = resolve;
    });
    try {
        await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
        await page.route("**/*", async (route) => {
            const url = new URL(route.request().url());
            // Only index.js is optional here. The footer statically imports math and lifecycle.
            if (blockMotion && url.pathname.endsWith("/vendor/phimotion-course/src/index.js")) return route.abort();
            if (route.request().resourceType() === "script" && url.pathname !== "/theme-init.js")
                await pending;
            await route.continue();
        });
        await page.goto(base, { waitUntil: "commit" });
        await page.waitForSelector("#app", { state: "attached", timeout: 10000 });
        await page.waitForTimeout(180);
        assert.equal(await page.locator("#app").evaluate((el) => el.childElementCount), 0);
        const before = await sample(page);
        // Production CSS can already have painted the decorative grid over the root.
        const root = await page.locator("html").evaluate((el) => getComputedStyle(el).backgroundColor);
        console.log(name, theme, blockMotion ? "motion blocked" : "normal", before);
        if (!baseline) {
            assert.equal(root, theme === "light" ? "rgb(250, 246, 236)" : "rgb(20, 22, 26)");
            if (!production) assert.equal(before, colors[theme]);
            assert.notEqual(before, "#ffffff");
            assert.equal(
                await page.locator('meta[name="theme-color"]').getAttribute("content"),
                colors[theme],
            );
        }
        const fallback = blockMotion && page.waitForEvent("console", {
            predicate: msg => msg.type() === "warning" && msg.text().includes("Animation unavailable"),
            timeout: 15000,
        });
        release();
        await Promise.all([page.waitForSelector(".home__hero"), fallback]);
        if (blockMotion) {
            assert.equal(await page.locator(".tech-icons canvas").count(), 0);
            await page.locator(".tech-icons img:visible").first().waitFor();
        }
    } finally {
        release();
        await page.close();
    }
}

async function reloadCheck(browser, name, theme) {
    const page = await browser.newPage({
        colorScheme: theme,
        viewport: theme === "dark" ? { width: 1440, height: 900 } : { width: 390, height: 844 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(15000);
    try {
        await page.addInitScript(() => {
            window.entrance = [];
            document.addEventListener("animationstart", (e) => {
                if (e.target.closest(".tech-icons")) window.entrance.push(e.animationName);
            });
        });
        await page.goto(base);
        await page.waitForSelector(".home__hero");
        assert.equal(await page.title(), "Patrick Nardi · Marklhor");
        assert.equal(
            await page.locator('link[rel="canonical"]').getAttribute("href"),
            "https://marklhor.github.io/",
        );
        const toggle = page.locator(".theme-toggle");
        await toggle.click();
        const saved = theme === "dark" ? "light" : "dark";
        const state = () =>
            page.evaluate(() => [
                document.documentElement.dataset.theme,
                document.querySelector('meta[name="theme-color"]').content,
                getComputedStyle(document.documentElement).backgroundColor,
            ]);
        const expected = [saved, colors[saved], saved === "light" ? "rgb(250, 246, 236)" : "rgb(20, 22, 26)"];
        assert.deepEqual(await state(), expected);
        await page.reload();
        await page.waitForFunction(() => window.entrance.includes("byBottom"));
        assert.deepEqual(await state(), expected);
        await page.waitForSelector(".tech-icons.pm-active");
        assert.ok(await page.evaluate(() => window.entrance.length > 0));
        await page.goto(base + "#/mon-parcours");
        await page.waitForSelector("#chapter-cours", { state: "attached" });
        await page.reload();
        await page.waitForSelector("#chapter-cours", { state: "attached" });
        await page.goto(base + "#/a-propos");
        await page.waitForSelector(".site-about h1");
        await page.reload();
        await page.waitForSelector(".site-about h1");
        assert.deepEqual(await state(), expected);
        assert.deepEqual(errors, []);
        console.log(name, saved, "saved theme, entrance, engine, about reload OK");
    } finally {
        await page.close();
    }
}

try {
    for (const name of baseline ? ["firefox"] : ["firefox", "chrome", "msedge"]) {
        const browser =
            name === "firefox" ? await firefox.launch() : await chromium.launch({ channel: name });
        try {
            for (const theme of ["dark", "light"]) {
                await slowStart(browser, name, theme, false);
                if (!production) await slowStart(browser, name, theme, true);
                if (!baseline) await reloadCheck(browser, name, theme);
            }
            if (production && name === "firefox") {
                const { checkIconRendering } = await import("./check-icon-rendering.mjs");
                await checkIconRendering(browser, base, process.env.PN_DIST || "dist");
                console.log("Firefox icon geometry OK");
            }
        } finally {
            await browser.close();
        }
    }
} finally {
    await server.close();
}
