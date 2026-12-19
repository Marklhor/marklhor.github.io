<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { fibonacciControls as labels } from "../../domain/fibonacciControls";

defineProps({ data: { type: Object, required: true } });

const stage = ref(null);
const playing = ref(false);
const free = ref(false);
const reduced = ref(false);
const failed = ref(false);
const key = "pn.about.fibonacci.v1";
let engine, media, observer, pending;
let visible = false;
let generation = 0;

function remember() {
    try {
        sessionStorage.setItem(key, JSON.stringify({ playing: playing.value, free: free.value }));
    } catch { /* Storage is optional. */ }
}

function dispose() {
    generation++;
    pending = undefined;
    engine?.destroy();
    engine = undefined;
}

function applyChoices() {
    if (free.value) {
        engine.setInteractive(true);
        engine.setFreePlay(true);
    }
    if (playing.value !== (engine.getState() === "playing")) {
        if (playing.value) engine.play();
        else engine.pause();
    }
}

async function start() {
    if (engine || pending || !visible || reduced.value || failed.value ||
        (!playing.value && !free.value)) return;
    const token = ++generation;
    pending = token;
    const root = stage.value;
    const useFree = free.value;
    try {
        const [module] = await Promise.all([
            useFree ? import("../../../../../vendor/phimotion-course/src/index.js")
                : import("../composables/createFibonacciRhythm.js"),
            ...Array.from(root.querySelectorAll("img"), image => image.decode()),
        ]);
        if (token !== generation || !visible || free.value !== useFree || (!playing.value && !free.value)) return;
        const create = useFree ? module.createPhiMotion : module.createFibonacciRhythm;
        engine = create(root, {
            orderedCycle: true,
            fragmentPalette: ["#FA8A3C", "#C75B25", "#60BDF0", "#267AA8"],
            durationMs: 3300,
            spread: 1.35,
            streamSpread: 0.32,
            targetX: 0.89,
            targetY: 0.07,
            interactive: free.value,
            tolerancePx: 4,
            cloudInteraction: { enabled: true },
            fragmentReturn: { enabled: true },
        }, state => {
            if (token !== generation) return;
            if (state === "failed") {
                dispose();
                failed.value = true;
                playing.value = false;
                return;
            }
            playing.value = state === "playing";
            remember();
        });
        applyChoices();
    } catch {
        if (token === generation) {
            dispose();
            failed.value = true;
        }
    } finally {
        if (pending === token) pending = undefined;
    }
}

function toggle(game) {
    if (game) {
        free.value = !free.value;
        // Free play owns the native interaction surface. Release the previous
        // renderer before creating the next one.
        dispose();
    }
    else playing.value = !playing.value;
    remember();
    if (engine) applyChoices();
    else start();
}

function motionChanged() {
    reduced.value = media.matches;
    if (reduced.value) dispose();
    else start();
}

onMounted(() => {
    if (!window.IntersectionObserver || !window.ResizeObserver || !window.matchMedia) {
        failed.value = true;
        return;
    }
    try {
        const saved = JSON.parse(sessionStorage.getItem(key));
        playing.value = saved?.playing === true;
        free.value = saved?.free === true;
    } catch { /* Default to static tiles. */ }
    media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", motionChanged);
    motionChanged();
    // Delay the first import. Once mounted, the engine parks offscreen itself.
    observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
    });
    observer.observe(stage.value);
});

onBeforeUnmount(() => {
    visible = false;
    observer?.disconnect();
    media?.removeEventListener("change", motionChanged);
    dispose();
});
</script>

<template>
    <div class="about__fibonacci">
        <p class="about__fibonacci-label">{{ data.label }}</p>
        <div class="about__fibonacci-scene" aria-hidden="true">
            <div ref="stage" class="about__fibonacci-stage" :data-game="free">
                <img v-for="tile in data.tiles" :key="tile" :src="tile" alt=""
                    width="44" height="44" decoding="async" draggable="false">
            </div>
        </div>
        <div v-if="!reduced && !failed" class="fib-controls">
            <button type="button" class="fib-game" :aria-pressed="free"
                :aria-label="labels.game" :title="labels.game" @click="toggle(true)">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>
                </svg>
            </button>
            <button type="button" class="fib-play" :class="{ playing }"
                :aria-label="playing ? labels.pause : labels.play"
                :title="playing ? labels.pause : labels.play" @click="toggle(false)">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path v-if="playing" d="M6 4h3v16H6z M15 4h3v16h-3z"/>
                    <path v-else d="M6 3L20 12 6 21Z"/>
                </svg>
            </button>
        </div>
    </div>
</template>

<style scoped>
.about__fibonacci {
    --fibonacci-control-size: 44px;
    --fibonacci-scene-bottom: 10px;
    gap: 0.4rem clamp(6px, 2vw, 14px);
}
.about__fibonacci-label {
    position: relative;
    z-index: 1;
    text-shadow: 0 0 2px var(--color-background), 0 1px 3px var(--color-background);
}
.about__fibonacci-scene {
    /* The canvas reaches behind the label without increasing the layout gap. */
    --pm-rise: 84px;
    --flight-spacing: 48px;
    --flight-gutter: 14px;
    overflow: visible;
    padding-block: var(--flight-spacing) var(--fibonacci-scene-bottom);
    margin-inline: calc(-1 * var(--flight-gutter)) calc(8px - var(--flight-gutter));
    max-width: calc(100% + 2 * var(--flight-gutter) - 8px);
}
.about__fibonacci-stage {
    padding-inline: var(--flight-gutter);
    gap: clamp(2px, 1vw, 5px);
    user-select: none;
}
.about__fibonacci-stage img {
    flex: 0 0 var(--fibonacci-control-size);
    width: var(--fibonacci-control-size);
    height: var(--fibonacci-control-size);
    aspect-ratio: 1;
}
.about__fibonacci-stage :deep(canvas) {
    /* Soften the canvas edges as fragments leave the visible flight area. */
    -webkit-mask-image: linear-gradient(to bottom, transparent, #000 18px),
        linear-gradient(to right, transparent, #000 12px, #000 calc(100% - 12px), transparent);
    mask-image: linear-gradient(to bottom, transparent, #000 18px),
        linear-gradient(to right, transparent, #000 12px, #000 calc(100% - 12px), transparent);
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
}
.about__fibonacci-stage.pm-active:not(.pm-lost) img {
    opacity: 0;
    pointer-events: none;
}
.about__fibonacci-stage.pm-active[data-game="true"] {
    touch-action: pan-y pinch-zoom;
}
.about__fibonacci-stage.pm-cloud[data-game="true"]::before {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--pm-rise)) 0 100%;
}
.fib-controls {
    position: relative;
    display: flex;
    gap: 8px;
    margin-bottom: var(--fibonacci-scene-bottom);
}
.about__fibonacci-scene:has(.pm-lost) + .fib-controls {
    visibility: hidden;
}
.fib-controls button {
    display: grid;
    place-items: center;
    width: var(--fibonacci-control-size);
    height: var(--fibonacci-control-size);
    padding: 0;
    color: #8dbcf4;
    background: linear-gradient(145deg, #292d36, #15161a);
    border: 1px solid currentColor;
    border-radius: 11px;
    cursor: pointer;
}
.fib-controls button:focus-visible {
    outline: 2px solid var(--color-text, currentColor);
    outline-offset: 3px;
}
.fib-controls .fib-game[aria-pressed="true"] {
    background: #8dbcf4;
    color: #15161a;
}
.fib-controls .fib-play { color: #afca91; }
.fib-controls .playing { color: #ffab65; }
.fib-controls svg {
    width: 21px;
    height: 21px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linejoin: round;
}
/* Keep the viewport and canvas in sync through the stage ResizeObserver. */
@media (min-width: 400px) {
    .about__fibonacci-scene { --pm-rise: 96px; --flight-spacing: 60px; --flight-gutter: 22px; }
}
@media (min-width: 768px) {
    .about__fibonacci-scene { --pm-rise: 112px; --flight-spacing: 76px; --flight-gutter: 34px; }
}
@media (min-width: 1600px) {
    .about__fibonacci-scene { --pm-rise: 132px; --flight-spacing: 96px; --flight-gutter: 44px; }
}
@media (prefers-reduced-motion: reduce) {
    .about__fibonacci-scene { --pm-rise: 52px; --flight-spacing: 16px; }
    .fib-controls { display: none; }
}
</style>
