<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import { useMediaQuery } from "../composables/useMediaQuery";

const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
const layer = ref(null);
// Demi-cycle de la planche Fibonacci, joué en sens inverse pour révéler la page.
const assemblyMs = 305;
const settlingMs = 188.5;
const halfDuration = assemblyMs + settlingMs;
// Courbe échantillonnée de la planche. La stabilisation commence à 90 % du trajet.
const rhythm = `linear(
    0, 0.00603, 0.02424, 0.05466, 0.09703, 0.15067, 0.21436, 0.28634,
    0.36429, 0.44545, 0.52692, 0.60591, 0.68002, 0.74746, 0.80702, 0.85813,
    0.90066 ${100 * assemblyMs / halfDuration}%,
    0.94264, 0.96952, 0.98552, 0.99414, 0.99817, 0.99964, 0.99998, 1
)`;
const satellites = [
    { x: 60, y: -90, scale: 0.35 },
    { x: -90, y: 54, scale: 0.43 },
    { x: 78, y: 70, scale: 0.25 },
];
let motions = [];
let midpoint = null;

function stop() {
    midpoint?.marker.cancel();
    midpoint = null;
    for (const motion of motions) motion.cancel();
    motions = [];
}

watch(reducedMotion, stop);
onBeforeUnmount(stop);

function createMotions() {
    const easing = globalThis.CSS?.supports?.("animation-timing-function", rhythm) ? rhythm : "ease-in-out";
    // Un seul mouvement aller-retour : aucune relance du calque au changement de page.
    const options = { duration: halfDuration, easing, iterations: 2, direction: "alternate", fill: "both" };
    const root = layer.value;
    // Le palier opaque masque le changement de page et la restauration du défilement.
    const fade = root.animate([{ opacity: 0 }, { opacity: 1, offset: 0.82 }, { opacity: 1 }], options);
    const parts = Array.from(root.querySelectorAll("[data-start]"), part =>
        part.animate([
            { transform: part.dataset.start },
            { transform: "none", offset: 0.96 },
            { transform: "none" },
        ], options));
    return [fade, ...parts];
}

function cover() {
    if (reducedMotion.value || document.hidden || !layer.value?.animate) return;
    // Plusieurs gardes peuvent attendre le même point de bascule.
    if (midpoint) return midpoint.ready;
    if (!motions.length) {
        motions = createMotions();
        const [fade] = motions;
        fade.onfinish = () => {
            if (motions[0] === fade && fade.playState === "finished") stop();
        };
    } else {
        // Revenir au point symétrique sans saut si une navigation interrompt la dispersion.
        const elapsed = Math.max(0, 2 * halfDuration - motions[0].currentTime);
        for (const motion of motions) motion.currentTime = elapsed;
    }
    // Ce repère suit l'horloge du navigateur sans modifier l'opacité ni le SVG.
    const marker = layer.value.animate([], { duration: halfDuration });
    if (motions[0].currentTime > 0) marker.currentTime = motions[0].currentTime;
    const ready = marker.finished.catch(ignoreCancellation).finally(() => {
        if (midpoint?.marker === marker) midpoint = null;
    });
    midpoint = { marker, ready };
    return ready;
}

function ignoreCancellation(error) {
    if (error.name !== "AbortError") throw error;
}

defineExpose({ cover });
</script>

<template>
    <Teleport to="body">
        <div ref="layer" class="page-transition" aria-hidden="true">
            <svg viewBox="-120 -120 240 240" focusable="false">
                <defs>
                    <g id="transition-cube">
                        <path fill="#fc8b41" d="M0 -56 50 -28 0 0 -50 -28Z" />
                        <path fill="#f77118" d="M-50 -28 0 0 0 56 -50 28Z" />
                        <path fill="#65c6fa" d="M50 -28 0 0 0 56 50 28Z" />
                    </g>
                </defs>
                <g fill="none" stroke="var(--color-accent-2)" stroke-width="1.6"
                    stroke-dasharray="5 9" data-start="rotate(-30deg) scale(1.6)">
                    <circle r="83" />
                    <circle r="106" />
                </g>
                <g data-start="scale(0.1)">
                    <use href="#transition-cube" transform="scale(1.18)" />
                </g>
                <g v-for="(cube, index) in satellites" :key="cube.x"
                    :data-start="`rotate(-${65 + index * 10}deg) translate(${cube.x}px, ${cube.y}px) scale(0.2)`">
                    <use href="#transition-cube" :transform="`translate(${cube.x} ${cube.y}) scale(${cube.scale})`" />
                </g>
            </svg>
        </div>
    </Teleport>
</template>

<style scoped>
.page-transition {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: grid;
    place-items: center;
    background: var(--color-background);
    pointer-events: none;
    opacity: 0;
}

.page-transition svg {
    width: 42vmin;
    overflow: visible;
}

/* La barre d'adresse mobile peut revenir pendant la restauration du défilement. */
@media (pointer: coarse) {
    .page-transition svg {
        position: absolute;
        bottom: 50svh;
        translate: 0 50%;
        width: 42svmin;
    }
}

.page-transition [data-start] {
    /* Le viewBox est centré sur l'origine du dessin. */
    transform-origin: 0 0;
}
</style>
