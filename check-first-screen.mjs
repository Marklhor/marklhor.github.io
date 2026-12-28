// node check-first-screen.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "vite";

function firstScreenIssues() {
    const visible = element => element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const controls = [...document.querySelectorAll(".theme-toggle, .home-footer__toggle, .back-to-top")]
        .filter(visible).map(element => element.getBoundingClientRect());
    const issues = [];
    const targets = "p, h1, h2, h3, a, button, input, select, [data-keep-whole]:not([data-control-row]), [data-keep-rows] > *";
    for (const element of document.querySelector("main").querySelectorAll(targets)) {
        const box = element.getBoundingClientRect();
        if (!box.height || box.top >= innerHeight || !visible(element)) continue;
        const overlaps = controls.some(control => box.bottom > control.top && box.top < control.bottom
            && box.right > control.left && box.left < control.right);
        if (box.bottom > innerHeight + 0.5 || overlaps) issues.push(element.className || element.tagName);
    }
    return issues;
}

const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "silent" });
let browser;
try {
    await server.listen();
    const base = `http://127.0.0.1:${server.httpServer.address().port}/#/`;
    browser = await chromium.launch({ channel: process.argv[2] || "chrome" });
    for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1366, 768], [1920, 1080]]) {
        const mobile = width < 900;
        const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        const routes = ["", "a-propos", "mon-parcours", "ma-methode", "ma-methode/mission-07", "cv", "github", "mentions-legales"];
        for (const route of routes) {
            const previous = await page.locator("main > *").first().elementHandles();
            await page.goto(base + route);
            if (previous.length) await previous[0].waitForElementState("hidden");
            await page.locator("main h1").waitFor();
            await page.evaluate(() => document.fonts.ready);
            await page.waitForFunction(() => !document.querySelector(".page-transition")?.getAnimations({ subtree: true }).length);
            await page.waitForFunction(() => window.scrollY === 0);
            await page.waitForFunction(() => document.querySelector("main h1").checkVisibility({ opacityProperty: true }));
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            assert.deepEqual(await page.evaluate(firstScreenIssues), [], `${width}×${height} /${route}`);
            if (route === "cv") {
                assert.equal(await page.locator("main").getByText("Patrick Nardi", { exact: true }).count(), 0);
                await page.locator(".cv-motion__toggle").waitFor();
            }
            const readFlow = () => page.evaluate(() => {
                const blocks = document.querySelectorAll("[data-keep-whole], [data-keep-rows] > *");
                return [...blocks].map(block => block.offsetTop);
            });
            const initial = await readFlow();
            await page.evaluate(() => window.scrollTo({ top: 80, behavior: "instant" }));
            if (await page.evaluate(() => scrollY > 0)) {
                await page.waitForFunction(() => !document.querySelector("[data-first-screen-pending]"));
                assert.deepEqual(await readFlow(), initial, `Déplacement au défilement /${route}`);
            }
            if (route === "mon-parcours") {
                const recommendations = page.locator(".about__reco");
                const position = () => recommendations.evaluate(element => element.offsetTop);
                const before = await position();
                const toggle = page.locator(".course-toggle");
                assert.equal(await toggle.count(), 0);
                await page.locator(".course-stage").evaluate(element =>
                    element.scrollIntoView({ block: "center", behavior: "instant" }));
                await toggle.waitFor();
                assert.equal(await position(), before, "La commande de la scène décale les recommandations");
            }
            if (route === "a-propos") {
                const gaps = await page.evaluate(() => {
                    const grid = document.querySelector(".site-about__principles");
                    const rows = new Map([...grid.children].map(card => [card.offsetTop, card.offsetHeight]));
                    const positions = [...rows.keys()];
                    return positions.slice(1).map((top, index) =>
                        top - positions[index] - rows.get(positions[index]) - parseFloat(getComputedStyle(grid).rowGap));
                });
                assert.ok(gaps.every(delta => Math.abs(delta) <= 1), "Espacement irrégulier entre les cartes");
            }
        }
        assert.deepEqual(errors, []);
        console.log(`${width}×${height} · ${routes.length} pages OK`);
        await page.close();
    }
} finally {
    await browser?.close();
    await server.close();
}
