import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const base = new URL(process.env.PN_URL || "http://127.0.0.1:4417/");
assert.equal(base.hostname, "127.0.0.1");
const browser = await chromium.launch({channel: "chrome"});
try {
    for (const width of [320, 390, 1440]) {
        const page = await browser.newPage({viewport: {width, height: 900}, hasTouch: width < 500});
        const errors = [];
        page.on("pageerror", e => errors.push(e.message));
        page.setDefaultTimeout(7500);
        await page.goto(base.href + "#/mon-parcours");
        const stage = page.locator(".about__fibonacci-stage");
        await stage.scrollIntoViewIfNeeded();
        await stage.evaluate(el => Promise.all(Array.from(el.querySelectorAll("img"), img => img.decode())));
        const tiles = await stage.locator("img").evaluateAll(images => images.map(img => {
            const {width, height} = img.getBoundingClientRect();
            return [img.src.split("/").pop(), width, height];
        }));
        assert.deepEqual(tiles, ["one-a","one-b","two","three","five"].map(name => [name+".svg",44,44]));
        const play = page.locator(".fib-play");
        const game = page.locator(".fib-game");
        const surface = stage.locator("canvas");
        assert.equal(await surface.count(), 0);
        if (process.env.PN_SAMPLE) {
            // Drive the real Vue player with fixed frame times in this test page only.
            await page.evaluate(() => {
                const request = window.requestAnimationFrame.bind(window);
                const cancel = window.cancelAnimationFrame.bind(window);
                const pending = new Map();
                let id = -1;
                window.requestAnimationFrame = callback => {
                    if (callback.name !== "tick") return request(callback);
                    pending.set(--id, callback);
                    return id;
                };
                window.cancelAnimationFrame = key => pending.delete(key) || cancel(key);
                window.stepFibonacci = ms => {
                    const jobs = [...pending.values()];
                    pending.clear();
                    for (const job of jobs) job(ms);
                };
            });
        }
        await play.click();
        await stage.locator("canvas").waitFor();
        await page.locator(".about__fibonacci-stage.pm-active").waitFor();
        if (process.env.PN_SAMPLE) {
            const samples = await surface.evaluate(canvas => {
                const results = [];
                for (let time = 0; time <= 26400; time += 100) {
                    window.stepFibonacci(time);
                    if ([0,900,2200,3500,4400,6500,9700,11600,15100,17600,26400].includes(time))
                        results.push(canvas.toDataURL());
                }
                return results;
            });
            assert.ok(new Set(samples).size >= 6);
            console.log("frames",width,samples.map(s => createHash("sha256").update(s).digest("hex").slice(0,16)).join(" "));
            await page.close();
            continue;
        }
        await page.waitForTimeout(500);
        await play.click();
        const pixels = () => surface.evaluate(c => c.toDataURL());
        const paused = await pixels();
        await page.waitForTimeout(180);
        assert.equal(await pixels() === paused,true);
        await play.click();
        await page.waitForTimeout(350);
        assert.equal(await pixels() === paused,false);
        await play.click();
        await game.click();
        await page.locator(".about__fibonacci-stage[data-game=true] canvas").waitFor();
        assert.equal(await surface.count(),1);
        assert.equal(await game.getAttribute("aria-pressed"),"true");
        const first = await stage.locator("img").first().boundingBox();
        const last = await stage.locator("img").last().boundingBox();
        const resting = await pixels();
        await page.mouse.move(first.x+22,first.y+22);
        await page.mouse.down();
        await page.mouse.move(last.x+22,last.y+22,{steps:10});
        await page.mouse.up();
        await page.waitForTimeout(230);
        assert.equal(await pixels() === resting,false,"free play");
        await page.reload();
        await page.locator(".about__fibonacci-stage[data-game=true] canvas").waitFor();
        assert.equal(await play.evaluate(el=>el.classList.contains("playing")),false);
        await game.click();
        await surface.waitFor({state:"detached"});
        await play.click();
        await surface.waitFor();
        await page.emulateMedia({reducedMotion:"reduce"});
        await surface.waitFor({state:"detached"});
        assert.equal(await stage.locator("img").count(),5);
        assert.deepEqual(errors,[]);
        console.log(width,"OK");
        await page.close();
    }
} finally { await browser.close(); }
