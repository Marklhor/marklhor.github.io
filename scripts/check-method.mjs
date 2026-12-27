// node scripts/check-method.mjs msedge
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createServer } from "vite";

async function verifyCube(page) {
    const faces = new Set();
    const dialog = page.locator("#trophy8");
    const box = await dialog.boundingBox();
    for (let i = 0; i < 6; i++) {
        faces.add(await page.locator("#detail8 [aria-hidden=false] h3").innerText());
        await page.locator("#stage8").press("ArrowRight");
        assert.deepEqual(await dialog.boundingBox(), box);
    }
    assert.equal(faces.size, 6);
}
async function checkWorkshop(p, width, path) {
    for (const mode of ["discover", "challenge"]) {
        const outcome = await p.evaluate(async (mode) => {
            const root = document.querySelector('[aria-label="À vous de jouer"]');
            const click = async (sel) => {
                const el = root.querySelector(sel);
                if (!el || el.disabled)
                    throw Error(sel + " " + root.querySelector("#panel").innerText.slice(0, 120));
                el.click();
                await Promise.resolve();
                if (root.textContent.includes("[object Object]")) throw Error("obj " + sel);
                if (document.documentElement.scrollWidth > innerWidth + 1) throw Error("overflow " + sel);
            };
            const c = (t) => click('[data-cmd="' + t + '"]'),
                a = (g, v) => click('[data-group="' + g + '"][data-value="' + v + '"]');
            await click("[data-mode=" + mode + "]");
            for (let i = 0; i < 6; i++) {
                await click('[data-lab="' + i + '"]');
                for (let j of [
                    [0, 1],
                    [0, 1, 2],
                    [0, 2, 3],
                    [0, 1, 2],
                    [0, 1],
                    [0, 1, 2],
                ][i])
                    await click('[data-action="' + j + '"]');
                await a("h", [1, 0, 2, 1, 1, 2][i]);
                await c("probe");
                await c("build");
                await a("m", [1, 2, 0, 1, 2, 3][i]);
                await a("p", 0);
                await c("run");
                await c("review");
                await a("reason", [1, 2, 0, 2, 2, 2][i]);
                await c("confirm");
                if (i === 5) {
                    await click('[data-arch="0"]');
                    await click('[data-arch="1"]');
                    await click('[data-adopt="1"]');
                }
                await c("start");
                await a("expect", [1, 0, 2, 1, 1, 1][i]);
                await c("target");
                await a("patch", [1, 2, 0, 1, 1, 2][i]);
                await c("bench");
                await c("handoff");
                await a("approval", [0, 1, 0, 1, 1, 0][i]);
                await a("message", [0, 1, 2, 1, 2, 0][i]);
                await c("award");
            }
            return root.querySelector("#counter9").textContent;
        }, mode);
        assert.match(outcome, /6\s*\/\s*6/);
        console.log(width, mode, outcome);
        if (mode === "discover") {
            const tabs = p.locator("#tabs9 button");
            await tabs.nth(2).click();
            await p.locator("#preferences10 summary").click();
            await p.locator("#remember9").check();
            await p.locator("#preferences10 summary").click();
            await p.locator("#trophy8").evaluate((d) => (d.scrollTop = 0));

            await p.evaluate((path) => {
                const key = "marklhor.pdca.v17.atelier";
                const saved = JSON.parse(localStorage.getItem(key));
                saved.files9[0].path = path;
                localStorage.setItem(key, JSON.stringify(saved));
            }, path);
            await p.reload();
            await p.locator("#cubeBtn").click();
            await verifyCube(p);
            await tabs.nth(2).click();
            await p.waitForTimeout(500);
            const complete = async (documentsOnly) =>
                p.evaluate(async (documentsOnly) => {
                    const root = document.querySelector('[aria-label="À vous de jouer"]');
                    const trophy = root.querySelector("#trophy8");
                    let n = 0;
                    const frames = new Set(),
                        tabs = new Set(),
                        scrolls = new Set(),
                        pageYs = new Set(),
                        phases = {};
                    let phase = "docs";
                    function measure() {
                        const r = trophy.getBoundingClientRect(),
                            t = trophy.querySelector("#tabs9").getBoundingClientRect(),
                            head = trophy.querySelector(".top8").getBoundingClientRect();
                        const fmt = (...v) => v.map((x) => +x.toFixed(2)).join("/");
                        frames.add(fmt(r.x, r.y, r.width, r.height));
                        tabs.add(fmt(t.x, t.y, t.width, t.height, head.y));
                        pageYs.add(scrollY);
                        scrolls.add(trophy.scrollTop);
                        n++;
                        phases[phase] = (phases[phase] || 0) + 1;
                        if (trophy.scrollWidth > trophy.clientWidth + 1) throw Error("overflow " + phase);
                    }
                    measure();
                    async function tick() {
                        await new Promise(requestAnimationFrame);
                        measure();
                    }
                    const hit = async (q, v) => {
                        const sel = v === undefined ? "[data-" + q + "]" : "[data-" + q + '="' + v + '"]';
                        const el = root.querySelector(sel);
                        if (!el || el.disabled) throw Error(sel + " " + trophy.innerText.slice(-570));
                        if (q === "pick") phase = "plan";
                        if (q === "task") phase = "action" + v;
                        if (q === "release") phase = "pilot";
                        if (q === "doc10") phase = "doc" + v;
                        el.click();
                        await tick();
                        if (trophy.textContent.includes("[object Object]")) throw Error("obj " + q);
                        if (trophy.scrollWidth > trophy.clientWidth + 1)
                            throw Error("overflow " + q + " " + trophy.innerText.slice(-120));
                    };
                    const set = async (q, v) => {
                        const x = root.querySelector("[data-" + q + "]");
                        x.value = v;
                        x.dispatchEvent(new Event("change", { bubbles: true }));
                        await tick();
                    };
                    const data = JSON.parse(localStorage.getItem("marklhor.pdca.v17.atelier"));
                    const f = data.files9[Number(data.challengeMode)];
                    if (documentsOnly) {
                        for (let i = 0; i < 7; i++) {
                            await hit("doc10", i);
                            if (i === 5) {
                                for (let k = 0; k < 2; k++) {
                                    await hit("view10", k);
                                    for (let t = 0; t < 3; t++) await hit("flow");
                                }
                                await hit("fix");
                                for (let k = 0; k < 3; k++) {
                                    await hit("view10", k);
                                    await hit("check");
                                }
                                await hit("extra");
                            } else {
                                for (let k = 0; k < [4, 3, 2, 2, 2, 3, 3][i]; k++) await hit("view10", k);
                            }
                            if (i === 2) {
                                await set('time="start"', 4);
                                await set('time="testDay"', 5);
                            }
                            await hit("answer10", [1, 0, 1, 0, 1, 0, f.path][i]);
                        }
                        await hit("doc10", 7);
                        await hit("decision10", f.path + 1);
                        await hit("why10", f.path);
                        await hit("doc10", 8);
                    }
                    if (!documentsOnly) {
                        for (let j of [6, 7, 8, 2, 4, 5]) await hit("pick", j);
                        await hit("build");
                        if (JSON.parse(localStorage.getItem("marklhor.pdca.v17.atelier")).files9[0].built)
                            throw Error("wrong plan");
                        for (let j of [6, 7, 8, 0, 1, 3]) await hit("pick", j);
                        await hit("build");
                        for (let i = 0; i < 6; i++) {
                            await hit("task", i);
                            for (const [j, v] of [i, [0, 1, 0, 2, 1, 2][i], i].entries())
                                await set('field="' + j + '"', v);
                            if (i === 1) {
                                await hit("layer0", 0);
                                await hit("layer0", 1);
                                await hit("layer1", 2);
                                await hit("layer2", 0);
                            }
                            if (i === 3) {
                                await hit("proof", 1);
                                await hit("proof", 0);
                                for (let m of [1, 0, 2]) await hit("log13", m);
                                await hit("cause", 0);
                                if (root.querySelector("[data-retest]")) throw Error("wrong cause");
                                await hit("cause", 1);
                                await hit("retest");
                            }
                            await hit("proof", 1);
                        }
                        await hit("release", 1);
                        for (let j of [1, 3, 2, 0]) await hit("ask", j);
                        await hit("act13", "story");
                        await hit("word0", 1);
                        await hit("word1", 0);
                        await hit("word2", 1);
                        for (let j of [2, 0, 3]) await hit("criterion", j);
                        await hit("act13", "spec");
                        await hit("act13", "baseline");
                        for (let i = 0; i < 3; i++) await set('entry="' + i + '"', 1);
                        await hit("act13", "baseline");

                        const lab = (x) => hit("pilot-action", x),
                            rule = (x) => hit("rule", x);
                        await rule("refresh");
                        await rule("identity");
                        await rule("unique");
                        await rule("confirm");
                        await lab("prototype");
                        await lab("suite");
                        await hit("scenario", 1);
                        await lab("run");
                        if (root.querySelector("[data-pilot-action=accept]")) throw Error("bypass");
                        await lab("suite");
                        await hit("row", 12);
                        await hit("labcause", 4);
                        await lab("block");
                        await lab("save");
                        await lab("suite");
                        await hit("row", 12);
                        await hit("labcause", 4);
                        await lab("revise");
                        await rule("latest");
                        await lab("prototype");
                        await lab("replay-0");
                        await lab("suite");
                        await hit("scenario", 2);
                        await lab("save");
                        await lab("suite");
                        await hit("row", 13);
                        await hit("labcause", 5);
                        await lab("revise");
                        await rule("shared");
                        await lab("prototype");
                        await lab("suite");
                        await lab("accept");
                        await lab("feedback");
                        if (!root.querySelector("[data-pilot-action=sign]").disabled) throw Error("refusal");
                        await lab("revise");
                        await rule("receiptVisible");
                        await lab("prototype");
                        await lab("suite");
                        await lab("accept");
                        await lab("feedback");
                        await lab("sign");
                        await lab("measure");
                        await lab("assess");
                        if (!root.querySelector('[data-pilot-action="standard"]').disabled)
                            throw Error("pilot");
                        await lab("interview");
                        await lab("readability");
                        await rule("accessible");
                        await lab("prototype");
                        await lab("suite");
                        await lab("accept");
                        await lab("feedback");
                        await lab("sign");
                        await lab("measure");
                        await lab("assess");
                        await lab("standard");
                        await lab("retain-0");
                        await hit("labpriority", 2);
                        if (!root.querySelector("#month12").innerText.includes("J+60")) throw Error("day");
                        if (!root.querySelector(".labAwards").innerText.includes("Prévention"))
                            throw Error("rewards");
                    }
                    await tick();
                    if ([frames, tabs, pageYs].some((s) => s.size !== 1))
                        throw Error(JSON.stringify([[...frames], [...tabs], [...pageYs]]));
                    return JSON.stringify({
                        n,
                        frames: [...frames],
                        tabs: [...tabs].slice(0, 6),
                        countTabs: tabs.size,
                        page: [...pageYs],
                        scrolls: scrolls.size,
                        phases: Object.keys(phases),
                    });
                }, documentsOnly);
            console.log("documents", path, await complete(true));
            await p.reload();
            await p.locator("#cubeBtn").click();
            await tabs.nth(2).click();
            await p.locator("[data-pick]").first().waitFor();
            console.log("plan", path, await complete(false));
            await p.reload();
            await p.locator("#cubeBtn").click();
            await tabs.nth(2).click();
            assert.match(await p.locator("#month12").innerText(), /J\+60/);
            assert.equal(await p.locator(".workshop .wrap > [role=alert]").count(), 0);
        }
        await p.locator("#tabs9 button").nth(1).click();
        const firstName = mode === "discover" ? "Éloïse" : "";
        await p.locator("#name8").fill(firstName);
        const [dl] = await Promise.all([p.waitForEvent("download"), p.locator("#pdf8").click()]);
        const pdf = (await readFile(await dl.path())).toString("latin1");
        const saved = await p.evaluate(() => localStorage.getItem("marklhor.pdca.v17.atelier"));
        assert.ok(!saved.includes("Éloïse"));
        assert.ok(pdf.startsWith("%PDF-"));
        assert.equal(pdf.match(/\/Type \/Page\b/g)?.length, 6);
        const readHex = hex => Buffer.from(hex, "hex").toString("latin1");
        const text = Array.from(pdf.matchAll(/<([a-f0-9]+)> Tj/g), match => readHex(match[1])).join(" ");
        assert.ok(text.includes(firstName || "Six défis"));
        assert.doesNotMatch(text, /undefined|NaN|\[object Object\]/);
        assert.ok(text.includes("Pourquoi le lot est-il en retard ?"));
        assert.doesNotMatch(text, /\?\?/);
        assert.equal(readHex(pdf.match(/\/Title <([a-f0-9]+)>/)[1]), "Mon carnet de compétences - Marklhor");
        assert.equal(readHex(pdf.match(/\/URI <([a-f0-9]+)>/)[1]), "https://marklhor.github.io/#/github");
        await p.locator("#close8").click();
    }
}
const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "silent" });
let browser;
try {
    await server.listen();
    browser = await chromium.launch({ channel: process.argv[2] || "chrome" });
    for (const [width, path] of [
        [1366, 0],
        [390, 1],
        [1366, 1],
        [390, 0],
    ]) {
        const mobile = width < 900;
        const p = await browser.newPage({
            viewport: { width, height: mobile ? 844 : 768 },
            isMobile: mobile,
            hasTouch: mobile,
        });
        const errors = [];
        p.on("pageerror", (error) => errors.push(error.message));
        await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/#/ma-methode");
        await p.locator("#cases").waitFor({ state: "attached" });
        await checkWorkshop(p, width, path);
        assert.deepEqual(errors, []);
        await p.close();
    }
} finally {
    await browser?.close();
    await server.close();
}
