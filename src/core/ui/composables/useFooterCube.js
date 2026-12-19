import { onBeforeUnmount, ref, useId } from "vue";

import { clamp, smooth, golden } from "../../../../vendor/phimotion-course/src/math.js";
import { createFrameLoop } from "../../../../vendor/phimotion-course/src/lifecycle.js";

const flightMs = 1650;
const assemblyMs = 1050;
const durationMs = assemblyMs + flightMs;

// Preserve the 8x8 flight layout and its original timing. At rest the same
// 64 pieces tile the SVG volume along its three projected axes.
const layer = Array.from({ length: 16 }, (_, index) => ({
    a: index % 4, b: Math.floor(index / 4),
})).sort((u, v) => (u.a - u.b) - (v.a - v.b));
const pieces = Array.from({ length: 64 }, (_, i) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    const y = (row + 0.5) / 8 - 0.5;
    const x = ((col + 0.5) / 8 - 0.5) * Math.min(1, (0.5 - Math.abs(y)) * 42 / 11);
    const angle = i * golden;
    const { a, b } = layer[2 * col + (row % 2)];
    const c = Math.floor(row / 2);
    const depth = a + b + 3 - c;
    const delay = 0.16 * (x + 0.5) + 0.28 * ((i * 37) % 64) / 64;
    const mergeMs = 350 + 200 * ((i * 23) % 64) / 63;
    // The front corner unlocks first and seats last. Even the deepest
    // pieces must be free by their original departure time.
    const launchMs = assemblyMs + delay * flightMs;
    const unlockMs = Math.min(assemblyMs * (1 - (depth / 9) ** 2), launchMs - mergeMs);
    return {
        x: x * 38, y: y * 42, launchMs, depth, mergeMs, unlockMs,
        homeX: (a - b) * 19 / 4,
        homeY: ((a + b) * 11 + c * 20 - 63) / 4,
        dx: Math.cos(angle), dy: Math.sin(angle),
    };
}).sort((first, second) => first.depth - second.depth);

export function useFooterCube() {
    const markId = useId();
    const wordmark = ref(null);
    const mark = ref(null);
    const trail = ref(null);
    let lastTime, geometry;
    const frames = createFrameLoop(tick, () => Boolean(geometry));
    let positionMs = 0;
    let direction = 1;
    let hovered = false;

    function measure() {
        const word = wordmark.value;
        const text = word.firstChild;
        const index = text?.textContent?.toLowerCase().lastIndexOf("o") ?? -1;
        if (index < 0 || !text || text.nodeType !== Node.TEXT_NODE) return null;
        const range = document.createRange();
        range.setStart(text, index);
        range.setEnd(text, index + 1);
        const letter = range.getBoundingClientRect();
        const origin = mark.value.getBoundingClientRect();
        if (!letter.width || !origin.width) return null;
        const tracking = parseFloat(getComputedStyle(word).letterSpacing) || 0;
        return {
            x: letter.left + (letter.width - tracking) / 2 - origin.left - origin.width / 2,
            y: letter.top + letter.height / 2 - origin.top - origin.height / 2,
            size: origin.width / 48,
        };
    }

    function reset() {
        frames.park();
        lastTime = geometry = undefined;
        positionMs = 0;
        mark.value?.style.removeProperty("fill-opacity");
        hovered = false;
        mark.value?.style.removeProperty("opacity");
        trail.value?.setAttribute("visibility", "hidden");
        window.removeEventListener("resize", reset);
    }

    function render() {
        const { x, y, size } = geometry;
        let closed = 1;
        mark.value.style.fillOpacity = "0";
        trail.value.setAttribute("visibility", "visible");
        for (const [i, piece] of pieces.entries()) {
            const node = trail.value.children[i];
            const t = clamp((positionMs - piece.launchMs) / (flightMs * 0.56));
            const travel = smooth(t);
            const spread = t === 1 ? 0 : Math.sin(Math.PI * t);
            const burst = spread * (1 - travel) * 20 * size;
            const phase = 1 - clamp((positionMs - piece.unlockMs) / piece.mergeMs);
            const fit = smooth(phase);
            closed = Math.min(closed, fit);

            const localX = piece.x + (piece.homeX - piece.x) * fit;
            const localY = piece.y + (piece.homeY - piece.y) * fit;
            const px = (1 - travel) * localX * size + travel * x + piece.dx * burst;
            const py = (1 - travel) * localY * size + travel * y
                + piece.dy * (burst + 7 * spread) - spread * Math.min(13, Math.abs(x) * 0.055);
            const snap = 0.025 * Math.sin(Math.PI * clamp((phase - 0.68) / 0.32));
            const scale = size * (0.115 + 0.135 * fit + 0.12 * spread)
                * (1 + snap) * (1 - travel ** 2);
            node.setAttribute("opacity", String(clamp((1 - t) * 8)));
            node.style.setProperty("--joint", String(1 - smooth(clamp((phase - 0.52) / 0.48))));
            node.setAttribute("transform",
                `translate(${px} ${py}) rotate(${piece.dy * 190 * travel}) scale(${scale}) translate(-24 -24)`);
        }
        // Only the perimeter and the three main edges come from the original
        // SVG during the final lock. Its solid faces stay hidden until reset.
        mark.value.style.opacity = String(smooth(clamp(closed * 2)));
    }

    function tick(now) {
        const elapsed = lastTime === undefined ? 0 : now - lastTime;
        lastTime = now;
        // The entire pose is a function of one clock, including partial turns.
        positionMs += direction * elapsed;
        if (positionMs >= durationMs) {
            if (hovered) {
                positionMs = durationMs;
                render();
                lastTime = undefined;
                return;
            }
            // Keep the excess frame time for an automatic tap/keyboard return.
            positionMs = 2 * durationMs - positionMs;
            direction = -1;
        }
        if (direction < 0 && positionMs <= 0) return reset();
        if (positionMs > 0) render();
        frames.wake();
    }

    function play(next) {
        if (!geometry) {
            if (next < 0 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
            geometry = measure();
            if (!geometry) return;
            window.addEventListener("resize", reset);
        }
        direction = next;
        frames.wake();
    }

    function enter(event) {
        if (event.pointerType !== "mouse") return;
        hovered = true;
        play(1);
    }

    function leave(event) {
        if (event.pointerType !== "mouse") return;
        hovered = false;
        play(-1);
    }

    function activate() {
        // A tap or keyboard activation plays a complete round trip.
        if (!hovered) play(1);
    }

    onBeforeUnmount(() => {
        reset();
        frames.dispose();
    });
    return { markId, mark, wordmark, trail, enter, leave, activate, reset };
}
