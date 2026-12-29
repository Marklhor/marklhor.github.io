// Après les deux builds du workflow : node scripts/check-news.mjs msedge [dossier-captures]
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { news } from "../src/core/domain/news.content.js";

const channel = process.argv[2] ?? "msedge";
const captures = process.argv[3];
const seen = "marklhor.nouveautes.vue";
const requested = "marklhor.nouveautes.demandee";
const builds = ["dist-phimotion", "dist"].map(dir => ({
    dir, publication: JSON.parse(readFileSync(join(dir, "version.json"), "utf8")),
})).sort((a, b) => a.publication.version - b.publication.version);
const [older, newer] = builds;
assert.ok(older.publication.version < newer.publication.version, "Deux builds distincts sont nécessaires");

async function serve(build) {
    const server = await preview({
        build: { outDir: build.dir },
        preview: { host: "127.0.0.1", port: 0, open: false },
    });
    build.url = "http://127.0.0.1:" + server.httpServer.address().port;
    return server;
}

async function visitAsTab(context, url, width, height) {
    const tab = await context.newPage();
    await configureScreen(context, tab, width, height);
    const requests = [];
    tab.on("request", request => requests.push(request.url()));
    await tab.goto(url);
    await tab.waitForSelector("news-sheet:defined", { state: "attached" });
    assert.equal(await tab.evaluate(() => matchMedia("(display-mode: standalone)").matches), false);
    assert.equal(requests.some(url => url.endsWith("/version.json")), false);
    assert.equal(await tab.locator("news-sheet section").count(), 0);
    await tab.close();
}

async function checkLayer(page) {
    const layout = await page.locator("news-sheet section").evaluate(panel => {
        const rect = panel.getBoundingClientRect();
        const aboveNavigation = [".site-header", ".nav__burger", ".nav__menu", ".home-footer"]
            .map(selector => document.querySelector(selector))
            .filter(Boolean)
            .every(el => Number(getComputedStyle(el).zIndex) < Number(getComputedStyle(panel).zIndex));
        return {
            aboveNavigation,
            front: document.elementFromPoint(rect.x + rect.width / 2, rect.bottom - 20) === panel.getRootNode().host,
            fits: rect.left >= 0 && rect.right <= innerWidth && panel.scrollWidth <= panel.clientWidth,
            layer: getComputedStyle(panel).zIndex,
        };
    });
    assert.deepEqual(layout, { aboveNavigation: true, front: true, fits: true, layer: "60" });
}

async function exercise(page, width) {
    const sheet = page.locator("news-sheet");
    const panel = sheet.locator("section");
    const read = key => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    const check = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    const button = name => sheet.getByRole("button", { name });
    const current = older.publication;
    const next = newer.publication;
    const prior = { ...current, version: current.version - 1, items: [] };
    const write = data => page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [seen, data]);
    const open = async () => {
        await panel.waitFor();
        await page.waitForTimeout(400);
        await checkLayer(page);
    };
    await page.waitForFunction(k => localStorage.getItem(k), seen);
    assert.equal(await page.evaluate(() => matchMedia("(display-mode: standalone)").matches), true);
    assert.deepEqual(await read(seen), current);
    assert.equal(await panel.count(), 0);

    // Rester sur la même origine, comme lors d'une publication GitHub Pages.
    let online = current;
    let updated = false;
    await page.route(older.url + "/**", async route => {
        const url = route.request().url();
        if (url === older.url + "/version.json") {
            if (!online) return route.abort("internetdisconnected");
            return route.fulfill({ json: online });
        }
        if (!updated) return route.continue();
        const response = await route.fetch({ url: url.replace(older.url, newer.url) });
        return route.fulfill({ response });
    });

    online = null;
    const offline = page.waitForEvent("requestfailed", r => r.url().endsWith("/version.json"));
    await check();
    await offline;
    assert.equal(await panel.count(), 0);
    assert.deepEqual(await read(seen), current);
    online = { ...current, version: current.version + 1 };
    await Promise.all([page.waitForResponse(older.url + "/version.json"), check()]);
    await page.waitForTimeout(300);
    assert.equal(await panel.count(), 0);

    online = current;
    await write(prior);
    await page.goto(older.url + "/patricknardi/#/ma-methode");
    await page.waitForSelector("#cases", { state: "attached" });
    assert.equal(await sheet.evaluate(el => el.paused), true);
    assert.equal(await panel.count(), 0);
    assert.deepEqual(await read(seen), prior);
    await page.goto(older.url + "/patricknardi/#/ma-methode/mission-07");
    await page.waitForSelector("#game");
    assert.equal(await sheet.evaluate(el => el.paused), true);
    await page.goto(older.url + "/patricknardi/#/a-propos");
    await open();
    assert.deepEqual(await panel.locator("a").evaluateAll(links => links.map(a => a.getAttribute("href"))),
        news.items.map(item => "/#" + item.path));
    await button("Compris").click();
    assert.deepEqual(await read(seen), current);

    await write(prior);
    await page.locator(".nav__burger").click();
    await page.locator("#nav-menu").waitFor();
    online = next;
    await check();
    await open();
    await button("Plus tard").click();
    await Promise.all([page.waitForResponse(older.url + "/version.json"), page.reload()]);
    await page.waitForSelector("news-sheet:defined", { state: "attached" });
    assert.equal(await panel.count(), 0);
    assert.equal(await page.evaluate(k => sessionStorage.getItem(k + ".plus-tard"), seen), String(next.version));

    // Nouvelle session, même historique, ancien code toujours servi.
    const resume = async (beforeCheck) => {
        await page.evaluate(k => sessionStorage.removeItem(k + ".plus-tard"), seen);
        await write(prior);
        online = null;
        const failed = page.waitForEvent("requestfailed", r => r.url().endsWith("/version.json"));
        await page.reload();
        await failed;
        await beforeCheck?.();
        online = next;
        await check();
        await open();
    };
    await resume(async () => {
        await page.locator(".home-footer__toggle").click();
        await page.locator(".home-footer__drawer").waitFor();
    });
    await button("Plus tard").click();
    await resume();
    for (const theme of ["dark", "light"]) {
        if (await page.locator("html").getAttribute("data-theme") !== theme) {
            await page.evaluate(() => document.querySelector(".theme-toggle").click());
        }
        await page.waitForTimeout(600);
        assert.deepEqual(await panel.locator(".lines .item").allTextContents(), next.items.map(item => item.title));
        if (captures) await page.screenshot({ path: join(captures, "nouveautes-" + width + "-" + theme + ".png") });
    }
    const update = () => Promise.all([page.waitForEvent("load"), button("Mettre à jour").click()]);
    await update();
    await panel.locator(".help").waitFor();
    assert.equal(await read(requested), null);
    await button("Compris").click();
    await resume();
    updated = true;
    await update();
    await page.waitForFunction(([k, v]) => JSON.parse(localStorage.getItem(k))?.version === v, [seen, next.version]);
    assert.equal(await read(requested), null);
    assert.equal(await panel.count(), 0);
}

async function configureScreen(context, page, width, height) {
    if (width >= 600) return;
    const client = await context.newCDPSession(page);
    await client.send("Emulation.setDeviceMetricsOverride", { width, height, mobile: true, deviceScaleFactor: 2 });
    await client.send("Emulation.setTouchEmulationEnabled", { enabled: true });
}

async function verify(width, height) {
    const context = await chromium.launchPersistentContext("", {
        channel, headless: true, viewport: { width, height }, args: ["--app=" + older.url + "/#/a-propos"],
    });
    try {
        const page = context.pages()[0] ?? await context.waitForEvent("page");
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        await configureScreen(context, page, width, height);
        await exercise(page, width);
        await visitAsTab(context, newer.url, width, height);
        assert.deepEqual(errors, []);
        console.log(width, "px · onglet et application autonome OK");
    } finally {
        await context.close();
    }
}

const servers = [];
try {
    for (const build of builds) servers.push(await serve(build));
    await verify(1366, 850);
    await verify(390, 844);
} finally {
    for (const server of servers) await server.close();
}
