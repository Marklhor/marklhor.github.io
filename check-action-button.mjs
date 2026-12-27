// Verify the shared button in a browser: node check-action-button.mjs chrome|firefox
import assert from "node:assert/strict";
import { chromium, firefox } from "playwright-core";
import { createServer } from "vite";

const engine = process.argv[2] || "chrome";
if (!["chrome", "firefox"].includes(engine)) throw new Error("Choose chrome or firefox");

// Firefox arrondit les coordonnées du viewport après un défilement au survol.
function assertStableLayout(actual, expected, label) {
    const tolerancePx = 0.001;
    for (const [index, axis] of ["x", "y", "width", "height"].entries()) {
        assert.ok(Math.abs(actual[index] - expected[index]) <= tolerancePx,
            `${label} ${axis}: ${expected[index]} → ${actual[index]}`);
    }
}

const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "silent" });
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
let browser;

try {
    browser = engine === "firefox"
        ? await firefox.launch({ headless: true })
        : await chromium.launch({ channel: "chrome", headless: true });

    for (const width of [320, 390, 768, 1440]) {
        for (const [route, selector] of [
            ["/", ".home__cta .btn-more"],
            ["/mon-parcours", ".about__navigation-toggle"],
            ["/a-propos", ".site-about .btn-more"],
        ]) {
            const page = await browser.newPage({ viewport: { width, height: 900 } });
            try {
                const errors = [];
                page.on("pageerror", error => errors.push(error.message));
                await page.goto(base + "#" + route);
                await page.evaluate(() => document.fonts.ready);
                const button = page.locator(selector).first();
                await button.waitFor({ state: "visible" });
                await button.scrollIntoViewIfNeeded();

                if (engine === "chrome" && route === "/mon-parcours" && width < 700) {
                    for (const selector of [".theme-toggle", ".back-to-top", ".home-footer__toggle"]) {
                        const control = page.locator(selector);
                        await control.waitFor({ state: "attached" });
                        const highlights = await control.evaluate(element =>
                            [element, element.querySelector("svg")].map(node => getComputedStyle(node).webkitTapHighlightColor));
                        assert.deepEqual(highlights, ["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)"],
                            `Unexpected tap highlight on ${selector} at ${width}px`);
                    }
                }

                const read = () => button.evaluate(element => {
                    const box = element.getBoundingClientRect();
                    const text = element.querySelector(".btn-more__text").getBoundingClientRect();
                    const contour = element.querySelector(".btn-more__contour");
                    const arrow = getComputedStyle(element.querySelector(".btn-more__arrow"));
                    return {
                        box: [box.x + scrollX, box.y + scrollY, box.width, box.height],
                        text: [text.x + scrollX, text.y + scrollY, text.width, text.height],
                        contour: getComputedStyle(contour).d,
                        opacity: arrow.opacity,
                        arrowShift: new DOMMatrixReadOnly(arrow.transform).m41,
                    };
                });
                const settle = () => button.evaluate(async element => {
                    const paths = [...element.querySelectorAll(".btn-more__contour, .btn-more__arrow")];
                    for (const path of paths) getComputedStyle(path).d;
                    const transitions = paths.flatMap(path => path.getAnimations());
                    await Promise.race([
                        Promise.all(transitions.map(transition => transition.finished.catch(() => {}))),
                        new Promise((_, reject) => setTimeout(() => reject(new Error("Button transition timed out")), 5000)),
                    ]);
                });
                const rest = await read();
                if (route === "/") {
                    await page.waitForFunction(() => {
                        const [action, footer, theme] = [".home__cta .btn-more", ".home-footer__toggle", ".theme-toggle"]
                            .map(selector => document.querySelector(selector).getBoundingClientRect());
                        return action.right <= footer.left && footer.right <= theme.left
                            && [action, footer].every(box => Math.abs(box.top - theme.top) <= 1
                                && Math.abs(box.bottom - theme.bottom) <= 1);
                    }, null, { timeout: 5000 });
                }
                if (route === "/mon-parcours") {
                    const layout = await button.evaluate(element => {
                        const label = element.querySelector(".about__navigation-label");
                        const copy = element.querySelector(".about__navigation-copy").getBoundingClientRect();
                        const period = element.querySelector(".about__navigation-period");
                        const fractal = element.querySelector(".about__navigation-fractal").getBoundingClientRect();
                        return {
                            whiteSpace: getComputedStyle(label).whiteSpace,
                            labelFits: label.scrollWidth <= label.clientWidth + 1,
                            copyRight: copy.right,
                            periodRight: getComputedStyle(period).position === "static"
                                ? period.getBoundingClientRect().right : null,
                            fractalLeft: fractal.left,
                        };
                    });
                    assert.equal(layout.whiteSpace, "nowrap");
                    assert.ok(layout.labelFits, "The summary label must fit at normal text size");
                    assert.ok(layout.copyRight <= layout.fractalLeft + 1, "Text must leave space for the fractal");
                    if (layout.periodRight !== null) {
                        assert.ok(layout.periodRight <= layout.copyRight + 1, "The period must fit in the text area");
                    }
                }
                await button.evaluate(element => {
                    window.actionContours = [];
                    const sample = () => {
                        const contour = element.querySelector(".btn-more__contour");
                        const arrow = getComputedStyle(element.querySelector(".btn-more__arrow"));
                        window.actionContours.push({
                            contour: getComputedStyle(contour).d,
                            opacity: Number(arrow.opacity),
                            shift: new DOMMatrixReadOnly(arrow.transform).m41,
                        });
                        if (window.actionContours.length < 60) requestAnimationFrame(sample);
                    };
                    requestAnimationFrame(sample);
                });
                await button.hover();
                await settle();
                const open = await read();
                const frames = await page.evaluate(() => [...window.actionContours]);
                assertStableLayout(open.box, rest.box, `${engine} ${width} ${route} button layout`);
                assertStableLayout(open.text, rest.text, `${engine} ${width} ${route} text layout`);
                assert.notEqual(open.contour, rest.contour, "The contour must open");
                assert.ok(new Set(frames.map(frame => frame.contour)).size > 2, "The contour must interpolate");
                assert.equal(open.opacity, "0");
                assert.equal(rest.arrowShift, 0);
                assert.equal(open.arrowShift, 5);
                assert.ok(frames.some(frame =>
                    frame.shift > 0 && frame.shift < 5 && frame.opacity > 0 && frame.opacity < 1
                ), "The inner chevron must move while fading");

                await page.mouse.move(0, 0);
                await settle();
                const back = await read();
                assert.equal(back.contour, rest.contour, "The contour must return");
                assert.equal(back.arrowShift, rest.arrowShift, "The inner chevron must return");

                await page.keyboard.press("Tab");
                await button.evaluate(element => element.focus({ preventScroll: true }));
                await settle();
                assert.ok(await button.evaluate(element => element.matches(":focus-visible")));
                assert.equal((await read()).contour, open.contour, "Keyboard focus must open the contour");
                assert.deepEqual(errors, []);
            } finally {
                await page.close();
            }
        }
    }

    // Isolate sustained contact from a click, which advances the carousel.
    for (const touch of [false, true]) {
        if (touch && engine !== "chrome") continue; // Touch hold uses CDP.
        const page = await browser.newPage({
            viewport: { width: touch ? 390 : 1366, height: 844 },
            hasTouch: touch, isMobile: touch, reducedMotion: "reduce",
        });
        try {
            await page.goto(base + "#/mon-parcours");
            const next = page.locator('.about__reco-arrow[data-direction="right"]');
            await next.scrollIntoViewIfNeeded();
            const appearance = () => next.evaluate(async element => {
                // The reduced-motion reset still allows sub-frame transitions.
                await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished));
                return {
                    opacity: getComputedStyle(element.querySelector(".btn-more__arrow")).opacity,
                    background: getComputedStyle(element).backgroundImage,
                    stroke: getComputedStyle(element.querySelector(".btn-more__graphic")).stroke,
                };
            });
            const rest = await appearance();
            assert.equal(rest.opacity, "1");
            const box = await next.boundingBox();
            const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
            const session = touch && await page.context().newCDPSession(page);
            if (touch) {
                await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
                await page.locator(".about__reco-arrow[data-touching]").waitFor();
            } else {
                await next.hover();
                const hover = await appearance();
                assert.equal(hover.opacity, "0");
                assert.equal(hover.background, rest.background);
                await page.mouse.down();
            }
            const pressed = await appearance();
            assert.notEqual(pressed.background, rest.background);
            assert.notEqual(pressed.stroke, rest.stroke);
            assert.deepEqual(await next.boundingBox(), box);
            if (touch) {
                await session.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
                await page.locator(".about__reco-arrow[data-touching]").waitFor({ state: "detached" });
            } else {
                await page.mouse.move(0, 0);
                await page.mouse.up();
            }
            assert.deepEqual(await appearance(), rest);
        } finally {
            await page.close();
        }
    }

    // The deployed tip must retract before the direction changes.
    const rotation = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    try {
        await rotation.goto(base + "#/mon-parcours");
        const button = rotation.locator(".about__navigation-toggle");
        await button.waitFor();
        const restContour = await button.locator(".btn-more__contour")
            .evaluate(element => getComputedStyle(element).d);
        await button.hover();
        await button.evaluate(async element => {
            const paths = [...element.querySelectorAll(".btn-more__contour, .btn-more__arrow")];
            for (const path of paths) getComputedStyle(path).d;
            await Promise.all(paths.flatMap(path => path.getAnimations()).map(animation => animation.finished.catch(() => {})));
        });
        await button.evaluate(element => {
            window.turnFrames = [];
            const circle = element.querySelector(".btn-more__circle");
            const contour = element.querySelector(".btn-more__contour");
            const sample = () => {
                window.turnFrames.push({
                    angle: parseFloat(getComputedStyle(circle).rotate),
                    contour: getComputedStyle(contour).d,
                });
                if (window.turnFrames.length < 100) requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
        });
        await button.click();
        await rotation.waitForFunction(() => document.querySelector(".about__navigation-toggle .btn-more__circle").dataset.turning === "true");
        await rotation.waitForFunction(() => !document.querySelector(".about__navigation-toggle .btn-more__circle").hasAttribute("data-turning"));
        const frames = await rotation.evaluate(() => window.turnFrames);
        const turningFrames = frames.filter(frame => frame.angle > -89 && frame.angle < 89);
        assert.ok(turningFrames.length > 0, "The direction must rotate progressively");
        assert.ok(turningFrames.every(frame => frame.contour === restContour), "The tip must stay retracted during rotation");
    } finally {
        await rotation.close();
    }

    const reduced = await browser.newPage({ reducedMotion: "reduce" });
    try {
        await reduced.goto(base + "#/mon-parcours");
        const button = reduced.locator(".about__navigation-toggle");
        await button.waitFor();
        await button.hover();
        const duration = await button.locator(".btn-more__contour")
            .evaluate(element => getComputedStyle(element).transitionDuration);
        // The global reduced-motion reset may use 0.01ms instead of 0s.
        assert.ok(duration.split(",").every(value => parseFloat(value) <= 0.0001));
    } finally {
        await reduced.close();
    }
    const navigation = await browser.newPage();
    try {
        await navigation.goto(base + "#/mon-parcours");
        const button = navigation.locator(".about__navigation-toggle");
        await button.waitFor();
        for (const width of [320, 480, 520, 600, 900]) {
            await navigation.setViewportSize({ width, height: 900 });
            for (const fontSize of ["100%", "200%"]) {
                await navigation.evaluate(size => { document.documentElement.style.fontSize = size; }, fontSize);
                const layout = await button.evaluate(element => {
                    const copy = element.querySelector(".about__navigation-copy").getBoundingClientRect();
                    const fractal = element.querySelector(".about__navigation-fractal").getBoundingClientRect();
                    const label = element.querySelector(".about__navigation-label");
                    return { gap: fractal.left - copy.right, whiteSpace: getComputedStyle(label).whiteSpace };
                });
                assert.equal(layout.whiteSpace, "nowrap");
                assert.ok(layout.gap >= -1, `Text overlaps the fractal at ${width}px / ${fontSize}`);
            }
        }
    } finally {
        await navigation.close();
    }
console.log(`MarklhorActionButton ${engine} · responsive, transitions, clavier et mouvement réduit OK`);
} finally {
    await browser?.close();
    await server.close();
}
