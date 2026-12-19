import { options } from "../../../../../vendor/phimotion-course/src/domain.js";
import { render } from "../../../../../vendor/phimotion-course/src/render.js";
import { fibonacciPhases } from "../../domain/fibonacciRhythm";

// PhiMotion draws each texture with its own phase. The shared canvas keeps
// the five flights in the same coordinate system.
export function createFibonacciRhythm(root, settings, onState = () => {}) {
    const images = [...root.querySelectorAll("img")];
    if (images.length !== 5 || images.some(image => !image.naturalWidth)) {
        throw new Error("Five decoded Fibonacci textures are required");
    }
    const config = options(settings);
    const canvas = document.createElement("canvas");
    const buffer = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const bufferContext = buffer.getContext("2d");
    if (!context || !bufferContext) throw new Error("Canvas unavailable");
    canvas.className = "pm-surface";
    canvas.setAttribute("aria-hidden", "true");
    const scenes = images.map(image => ({
        config, images: [image], order: [0], next: [0], mode: "auto",
        origins: [{ x: 0.5, y: 0.5, energy: 1, finished: -500 }],
        egg: { ids: new Set(), strength: 0, level: 0 },
        progress: new Float64Array(1), offsets: new Float32Array(50),
        reverse: 0, active: -1, pressed: -1, detail: 0,
    }));
    let state = "playing";
    let elapsed = 0;
    let previous = null;
    let frame = 0;
    let visible = true;
    let disposed = false;
    let width, height, ratio;

    function paint(delta = 0) {
        if (disposed || !width || !height) return;
        const phases = fibonacciPhases(elapsed, scenes.length);
        context.clearRect(0, 0, width, height);
        scenes.forEach((scene, index) => {
            scene.phase = phases[index];
            scene.clock = elapsed;
            scene.delta = delta;
            render(bufferContext, scene);
            context.drawImage(buffer, 0, 0, width, height);
        });
        root.classList.add("pm-active");
        root.classList.remove("pm-lost");
    }

    function cancelFrame() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
    }

    function fail() {
        destroy();
        root.classList.add("pm-lost");
        state = "failed";
        onState(state);
    }

    function tick(now) {
        frame = 0;
        if (disposed || !visible || document.hidden || state !== "playing") return;
        const delta = previous === null ? 0 : Math.min(100, now - previous);
        previous = now;
        elapsed += delta;
        try { paint(delta); } catch { fail(); return; }
        frame = requestAnimationFrame(tick);
    }

    function wake() {
        if (!disposed && visible && !document.hidden && state === "playing" && !frame) {
            frame = requestAnimationFrame(tick);
        }
    }

    function measure() {
        if (disposed) return;
        const area = root.getBoundingClientRect();
        if (!area.width || !area.height) return;
        const rise = parseFloat(getComputedStyle(root).getPropertyValue("--pm-rise")) || 38;
        width = area.width;
        height = area.height + rise + 10;
        ratio = Math.min(window.devicePixelRatio || 1, 2);
        for (const surface of [canvas, buffer]) {
            surface.width = Math.ceil(width * ratio);
            surface.height = Math.ceil(height * ratio);
        }
        canvas.style.cssText = "position:absolute;pointer-events:none;left:0;top:-" +
            rise + "px;width:" + width + "px;height:" + height + "px";
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        bufferContext.setTransform(ratio, 0, 0, ratio, 0, 0);
        scenes.forEach((scene, index) => {
            const rect = images[index].getBoundingClientRect();
            scene.width = width;
            scene.height = height;
            scene.ratio = ratio;
            scene.boxes = [{ x: rect.left - area.left, y: rect.top - area.top + rise,
                w: rect.width, h: rect.height, contain: false }];
        });
        paint();
    }

    function onVisibilityChange() {
        if (document.hidden || !visible) cancelFrame();
        else wake();
    }

    const resize = new ResizeObserver(() => {
        try { measure(); } catch { fail(); }
    });
    const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        onVisibilityChange();
    });

    function destroy() {
        if (disposed) return;
        disposed = true;
        cancelFrame();
        resize.disconnect();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        canvas.removeEventListener("contextlost", fail);
        buffer.removeEventListener("contextlost", fail);
        canvas.remove();
        root.classList.remove("pm-active", "pm-lost");
    }

    try {
        measure();
        root.append(canvas);
        resize.observe(root);
        intersection.observe(root);
        document.addEventListener("visibilitychange", onVisibilityChange);
        canvas.addEventListener("contextlost", fail);
        buffer.addEventListener("contextlost", fail);
        wake();
    } catch (error) {
        destroy();
        throw error;
    }

    return {
        getState: () => state,
        play() {
            if (disposed || state === "playing") return;
            state = "playing";
            onState(state);
            wake();
        },
        pause() {
            if (disposed || state === "paused") return;
            state = "paused";
            cancelFrame();
            onState(state);
        },
        destroy,
    };
}
