// Run against a local build with PN_URL set to its preview URL.
import assert from "node:assert/strict";
import { chromium, firefox } from "playwright-core";

const base = new URL(process.env.PN_URL || "http://127.0.0.1:4492/");
assert.equal(base.hostname, "127.0.0.1");

for (const [name, launch] of [
    ["chrome", () => chromium.launch({ channel: "chrome", headless: true })],
    ["firefox", () => firefox.launch()],
]) {
    const browser = await launch();
    try {
        for (const width of [320, 390, 1440]) {
            const page = await browser.newPage({ viewport: { width, height: 900 } });
            const errors = [];
            page.on("pageerror", error => errors.push(error.message));
            page.setDefaultTimeout(12000);
            try {
                await page.goto(base.href + "#/mon-parcours");
                const course = page.locator("[data-pm-scene=course]");
                await course.scrollIntoViewIfNeeded();
                const link = course.locator("[data-pm-card] a");
                await link.focus();
                assert.equal(await link.getAttribute("href"), "https://timmyweatherhead.github.io/site-cours/");
                await course.locator(".course-toggle").click();
                await course.getByRole("button", { name: "Décomposer" }).click();
                await course.locator(".active canvas").waitFor();
                await course.getByRole("button", { name: "Pause", exact: true }).click();
                await course.getByRole("button", { name: "Reprendre" }).waitFor();
                await link.focus();
                await page.goto(base.href + "#/cv");
                const cv = page.locator(".cv-motion");
                await cv.scrollIntoViewIfNeeded();
                await cv.locator("canvas").waitFor();
                const pause = cv.getByRole("button", { name: "Mettre les cubes en pause" });
                await pause.focus();
                await page.keyboard.press("Enter");
                await cv.getByRole("button", { name: "Animer les cubes" }).waitFor();
                await page.emulateMedia({ reducedMotion: "reduce" });
                await cv.locator("canvas").waitFor({ state: "detached" });
                assert.equal(await cv.locator("img").count(), 5);
                assert.deepEqual(errors, []);
                console.log(name, width, "course and CV OK");
            } finally { await page.close(); }
        }
    } finally { await browser.close(); }
}
