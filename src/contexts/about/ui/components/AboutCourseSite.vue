<script setup>
import AboutSectionTitle from "./AboutSectionTitle.vue";
import { onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { MarklhorActionButton, useTheme } from "../../../../core/ui";

import { courseMotion as controls } from "../../domain/courseMotion";

defineProps({ data: { type: Object, required: true } });
const { theme } = useTheme();
const root = ref(null);
const trigger = ref(null);
const open = ref(false);
const ready = ref(false);
const paused = ref(false);
const active = ref(false);
const speed = ref(controls.initialSpeed);
const controlsId = useId();
let scene, media, observer, activity, generation = 0;
let nearby = false;
let loading = false;

function dispose() {
    generation++;
    activity?.disconnect();
    active.value = false;
    loading = ready.value = open.value = paused.value = false;
    scene?.destroy();
    scene = undefined;
}

async function prepare() {
    if (!nearby || media.matches || loading || scene) return;
    const token = ++generation;
    loading = true;
    try {
        const { mountScene } = await import("../../infrastructure/phimotionCourseScene.js");
        if (token !== generation || !nearby || media.matches) return;
        scene = mountScene(root.value, { speedPercent: speed.value, dark: theme.value === "dark", electric: true });
        await scene.initialized;
        if (token !== generation) return;
        if (!scene.snapshot().ready) dispose();
        else {
            const surface = root.value.querySelector("[data-pm-surface]");
            const update = () => {
                active.value = surface.classList.contains("active");
                if (!active.value) paused.value = scene.snapshot().state === "paused";
            };
            activity = new MutationObserver(update);
            activity.observe(surface, { attributes: true, attributeFilter: ["class"] });
            update();
            ready.value = true;
        }
    } catch {
        if (token === generation) dispose();
    } finally {
        if (token === generation) loading = false;
    }
}

function preference() {
    if (media.matches) dispose();
    else prepare();
}
watch(theme, value => scene?.setDark(value === "dark"), { flush: "post" });
function play() { paused.value = false; scene?.play(); }
function restore() { paused.value = false; scene?.restore(); }
function changeSpeed(event) { scene?.setRate(event.target.valueAsNumber); }
function togglePause() {
    if (!active.value) return;
    paused.value = !paused.value;
    scene.pause(paused.value);
}
function close() {
    if (!open.value) return;
    open.value = false;
    trigger.value?.focus();
}
function read() {
    scene?.stop?.();
    paused.value = false;
}
onMounted(() => {
    if (!window.IntersectionObserver || !window.ResizeObserver || !window.matchMedia) return;
    media = matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", preference);
    observer = new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        if (nearby) prepare();
    }, { rootMargin: "240px 0px" });
    observer.observe(root.value);
});
onBeforeUnmount(() => {
    observer?.disconnect();
    media?.removeEventListener("change", preference);
    dispose();
});
</script>

<template>
    <div ref="root" class="course-scene" data-pm-scene="course" @keydown.esc="close">
        <div data-pm-surface class="course-stage">
            <section class="about__course" aria-labelledby="chapter-cours" data-pm-card>
                <AboutSectionTitle id="chapter-cours" class="about__course-title" @focus="read">{{ data.title }}</AboutSectionTitle>
                <div class="about__course-body">
                    <p v-for="paragraph in data.paragraphs" :key="paragraph">{{ paragraph }}</p>
                </div>
                <MarklhorActionButton class="about__course-link" data-pm-obstacle="course-link" :title="data.link.label"
                    :href="data.link.href">{{ data.link.label }}</MarklhorActionButton>
            </section>
            <canvas aria-hidden="true"></canvas>
        </div>
        <div class="course-tools">
            <button v-if="ready" type="button" class="course-toggle" ref="trigger" :aria-expanded="open"
                :aria-controls="controlsId" :aria-label="controls.toggle" :title="controls.toggle"
                @click="open = !open">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>
                </svg>
            </button>
            <div v-if="ready" v-show="open" :id="controlsId" role="group" :aria-label="controls.group" class="course-panel">
                <MarklhorActionButton data-command="play" :title="controls.play" @click="play">{{ controls.play }}</MarklhorActionButton>
                <MarklhorActionButton direction="left" :disabled="!active" @click="restore" :title="controls.restore">{{ controls.restore }}</MarklhorActionButton>
                <MarklhorActionButton :disabled="!active" :symbol="paused ? 'chevron' : 'pause'" @click="togglePause" :title="paused ? controls.resume : controls.pause">{{ paused ? controls.resume : controls.pause }}</MarklhorActionButton>
                <label>{{ controls.speed }}
                    <input type="range" :min="controls.min" :max="controls.max" :step="controls.step" v-model.number="speed"
                        @input="changeSpeed" />
                    <output>{{ speed }} %</output>
                </label>
            </div>
        </div>
    </div>
</template>

<style scoped>
.course-scene {
    width: 100%;
    min-width: 0;
    --edge: color-mix(in srgb, var(--color-accent) 70%, var(--color-accent-2));
    --paper: var(--color-surface);
    --rim: var(--color-border);
    margin: var(--about-space-section) auto;
}
.course-stage {
    position: relative;
    isolation: isolate;
    padding-block: clamp(2.5rem, 7vw, 6rem);
    width: 100%;
    max-width: 66rem;
    margin-inline: auto;
}
.course-stage .about__course { margin-block: 0; }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.course-stage:not(.active) canvas { visibility: hidden; }
.course-stage.active { user-select: none; }
.active .about__course { opacity: 1; background: transparent; border-color: transparent; }
/* Mouse focus on the hidden heading would stop the scene via read(). */
.active .about__course-body, .active h2 { opacity: 0; pointer-events: none; }
.about__course-link { position: relative; z-index: 1; background: var(--color-surface); border-radius: .8rem; }
.course-tools {
    --course-toggle-size: 44px;
    width: min(calc(100% - 2 * var(--gutter)), 68ch);
    margin-inline: auto;
    display: grid;
    justify-items: end;
    gap: .75rem;
}
/* Réserver la commande avant le chargement différé de la scène. */
@media screen and (prefers-reduced-motion: no-preference) {
    .course-tools { min-block-size: var(--course-toggle-size); }
}
.course-toggle {
    display: grid; place-items: center; padding: 0;
    width: var(--course-toggle-size); height: var(--course-toggle-size);
    color: #8dbcf4; background: linear-gradient(145deg, #292d36, #15161a);
    border: 1px solid currentColor; border-radius: 11px; cursor: pointer;
}
.course-toggle[aria-expanded="true"] { background: #8dbcf4; color: #14161a; }
.course-toggle:focus-visible { outline: 2px solid var(--color-text); outline-offset: 3px; }
.course-toggle svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 1.6; }
.course-panel {
    box-sizing: border-box; width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: .75rem;
    padding: 1rem; border: 1px solid var(--color-border);
    background: var(--color-surface); border-radius: .8rem; color: var(--color-text);
}
.course-panel :disabled { opacity: .55; cursor: default; }
.course-panel label { display: flex; gap: .5rem; align-items: center; flex: 1 1 100%; min-width: 0; }
.course-panel input { min-width: 0; flex: 1; width: 100%; accent-color: var(--color-accent); }
.course-panel output { white-space: nowrap; min-width: 3.5em; text-align: end; }
@media (max-width: 42rem) {
    .course-toggle { margin-inline-end: 3.5rem; }
    .course-panel { padding-inline-end: 3.75rem; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; }
    .course-panel label { width: 100%; flex-wrap: wrap; }
    .course-panel input { min-width: 4rem; }
}
@media print {
    canvas, .course-tools { display: none; }
    .active .about__course-body, .active h2 { opacity: 1; }
}
</style>
