import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = new URL(process.env.PN_URL || "http://127.0.0.1:4417/");
assert.equal(base.hostname, "127.0.0.1");
const browser = await chromium.launch({channel: "chrome"});
try {
 for (const width of [1440,320,390]) {
    const page = await browser.newPage({ viewport:{width,height:900},hasTouch:width<500 });
    page.setDefaultTimeout(7500);
    const errors=[];
    page.on("pageerror", e=>{console.log(e.message);errors.push(e.message)});
    page.on("console", m=>{if(m.type()==="error")console.log(m.text().slice(0,150))});
    await page.goto(base.href+"#/mon-parcours");
    const root=page.locator("[data-pm-scene=course]");
    await root.waitFor();
    await root.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await root.locator(".active").waitFor();
    const card=root.locator("[data-pm-card]");
    const link=card.getByRole("link");
    assert.equal(await link.getAttribute("href"),"https://timmyweatherhead.github.io/site-cours/");
    await link.click({trial:true});
    const toggle=root.locator(".course-toggle");
    await toggle.click();
    await root.getByRole("button",{name:"Décomposer"}).click();
    await root.getByRole("slider").press("End");
    await page.waitForTimeout(4100);
    await root.getByRole("button",{name:"Pause",exact:true}).click();
    const pixels=()=>root.locator("canvas").evaluate(el=>el.toDataURL());
    await root.getByRole("button",{name:"Reprendre"}).waitFor();
    const frame=await pixels();
    assert.ok(frame.length>12000);
    await page.waitForTimeout(150);
    assert.equal((await pixels())===frame,true,"pause");
    await page.locator(".theme-toggle").click();
    await page.waitForTimeout(300);
    assert.ok(await root.locator(".active").count());
    assert.notEqual((await pixels())===frame,true,"theme repaints paused scene");
    await link.click({trial:true});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if (process.env.PN_SHOTS) await root.screenshot({path:process.env.PN_SHOTS+"/course"+width+".png"});
    console.log(width,await card.boundingBox(),frame.length);
    await root.getByRole("button",{name:"Recomposer"}).click();
    await root.locator(".active").waitFor({state:"detached"});
    await page.locator(".site-footer__cube").first().scrollIntoViewIfNeeded();
    const cube=page.locator(".site-footer__cube").first();
    await cube.focus();
    await page.keyboard.press("Enter");
    await page.locator('.site-footer__trail[visibility=visible]').first().waitFor({state:'attached'});
    assert.equal(await cube.locator("use").count(),64);
    await page.emulateMedia({reducedMotion:"reduce"});
    await toggle.waitFor({state:"detached"});
    await link.click({trial:true});
    assert.deepEqual(errors,[]);
    await page.close();
 }
} finally { await browser.close(); }
