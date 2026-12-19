<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

import StoryChapter from "./StoryChapter.vue";
import { arcLengthAtY, buildFlowGeometry, firstLineCenter, markerCenterOutsideCard } from "../composables/flowGeometry";

/* ==========================================================================
   Flux serpentin du parcours (desktop >= 1200px) : les cartes des chapitres
   et les jalons de la timeline sont fusionnés PAR DATE dans un seul flux,
   reliés par UNE ligne SVG qui serpente verticalement + horizontalement
   (alternance gauche/droite, courbes de Bézier lissées).
   La ligne se dessine au scroll (stroke-dashoffset piloté par --tl-progress)
   et chaque point s'allume quand la ligne l'atteint (.is-reached).
   ========================================================================== */
const props = defineProps({
    items: { type: Array, required: true }, // mergeParcoursByDate() : {kind, year, id, data}
});

const root = ref(null);
const pathRef = ref(null);

let raf = null;
let layoutRaf = null;
let mounted = false;
let visible = false;
let ro = null;
let totalLen = 1000;
let sampleLength = 0;
let samples = [];
let markers = [];
let lastProgress = null;

/* Repositionne chaque donut (style inline, ancré sur la 1re ligne de texte
   de sa carte) puis construit le chemin serpentin à partir de CES MÊMES
   points : les donuts sont ainsi toujours exactement SUR la ligne. */
function layout() {
    layoutRaf = null;
    visible = false;
    if (!root.value || !pathRef.value) return;
    if (getComputedStyle(root.value).display === "none") return; // masqué < 1200px
    const list = root.value.querySelector(".flow__list");
    if (!list) return;
    // Un espace d'un rem sépare le bord du repère de celui de la carte.
    const markerGap = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const rows = Array.from(root.value.querySelectorAll(".flow__row"));
    if (!rows.length) return;
    const rootRect = root.value.getBoundingClientRect();

    const geometry = rows.map((row) => {
        const dot = row.querySelector(".flow__dot");
        const card = row.querySelector(".flow__card, .flow__milestone") || row;
        const title = card.querySelector("h2, h3");
        const rowRect = row.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const titleRect = (title || card).getBoundingClientRect();
        const lineHeight = parseFloat(getComputedStyle(title || card).lineHeight);
        const rowPos = { x: rowRect.left - rootRect.left, y: rowRect.top - rootRect.top };
        const dotSize = dot ? dot.getBoundingClientRect().width || 24 : 24;
        const isLeft = row.classList.contains("is-left");
        const x = markerCenterOutsideCard(cardRect.left - rootRect.left, cardRect.width, dotSize, markerGap, isLeft);
        const y = firstLineCenter(titleRect.top - rootRect.top, titleRect.height, lineHeight);
        return { row, dot, dotSize, rowPos, x, y };
    });
    // Toutes les dimensions sont lues avant de modifier les styles.
    const previous = new Map(markers.map((marker) => [marker.row, marker.reached]));
    markers = geometry.filter((point) => point.dot).map((point) => ({
        row: point.row, y: point.y, reached: previous.get(point.row) ?? null,
    }));
    geometry.forEach(({ dot, dotSize, rowPos, x, y }) => {
        if (!dot) return;
        dot.style.left = `${x - rowPos.x - dotSize / 2}px`;
        dot.style.top = `${y - rowPos.y - dotSize / 2}px`;
        dot.style.right = "auto";
    });
    const flow = buildFlowGeometry(geometry);
    pathRef.value.setAttribute("d", flow.path);
    // La longueur native aligne le trait SVG, les échantillons servent au scroll.
    try {
        totalLen = pathRef.value.getTotalLength?.() || flow.length;
    } catch {
        totalLen = flow.length;
    }
    samples = flow.samples;
    sampleLength = flow.length;
    root.value.style.setProperty("--path-len", `${totalLen}px`);
    visible = true;
}

function scheduleLayout() {
    if (!mounted || layoutRaf !== null) return;
    layoutRaf = window.requestAnimationFrame(() => {
        layout();
        update();
    });
}

function update() {
    if (!root.value || !pathRef.value || !visible || !markers.length) return;
    const rootTop = root.value.getBoundingClientRect().top;
    const pointer = window.innerHeight * 0.7 - rootTop; // position de lecture, coordonnées root
    // progression en LONGUEUR D'ARC le long du chemin : la pointe de la ligne
    // dessinée est exactement à la hauteur du pointer -> synchro avec les donuts
    const progress = sampleLength > 0 ? Math.min(1, Math.max(0, arcLengthAtY(samples, pointer) / sampleLength)) : 0;
    const value = progress.toFixed(4);
    if (value !== lastProgress) {
        // La variable reste sur le tracé pour limiter la propagation des styles.
        pathRef.value.style.setProperty("--tl-progress", value);
        lastProgress = value;
    }
    markers.forEach((marker) => {
        const reached = marker.y <= pointer;
        if (reached === marker.reached) return;
        marker.row.classList.toggle("is-reached", reached);
        marker.reached = reached;
    });
}

function onScroll() {
    if (raf !== null) return;
    raf = window.requestAnimationFrame(() => {
        raf = null;
        update();
    });
}

function onResize() {
    scheduleLayout();
}

onMounted(() => {
    mounted = true;
    scheduleLayout();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", scheduleLayout); // après chargement des images
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleLayout);
    // toute variation de taille (images, fontes, resize) -> on recalcule le tracé
    if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(scheduleLayout);
        ro.observe(root.value);
        root.value.querySelectorAll(".flow__row").forEach((row) => ro.observe(row));
    }
});

onBeforeUnmount(() => {
    mounted = false;
    if (raf !== null) window.cancelAnimationFrame(raf);
    if (layoutRaf !== null) window.cancelAnimationFrame(layoutRaf);
    if (ro) ro.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("load", scheduleLayout);
});
</script>

<template>
    <div ref="root" class="about__flow">
        <svg class="flow__svg" aria-hidden="true" preserveAspectRatio="none">
            <defs>
                <linearGradient id="flow-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--color-accent)" />
                    <stop offset="55%" stop-color="var(--color-accent-soft)" />
                    <stop offset="100%" stop-color="var(--color-accent-2)" />
                </linearGradient>
            </defs>
            <path ref="pathRef" class="flow__path" fill="none" />
        </svg>

        <ol class="flow__list">
            <li
                v-for="(item, i) in items"
                :key="item.kind + '-' + item.id"
                class="flow__row"
                :class="[i % 2 === 0 ? 'is-left' : 'is-right', 'flow__row--' + item.kind]"
            >
                <span class="flow__dot" aria-hidden="true"><span class="flow__dot-inner"></span></span>

                <StoryChapter v-if="item.kind === 'chapter'" :chapter="item.data" class="flow__card" />

                <div v-else class="flow__milestone reveal">
                    <h3 class="flow__milestone-title" :class="item.data.type">
                        <a v-if="item.data.href" :href="item.data.href" target="_blank" rel="noopener noreferrer">{{ item.data.title }}</a>
                        <template v-else>{{ item.data.title }}</template>
                        <span class="flow__milestone-year">{{ item.data.year }}</span>
                    </h3>
                    <p v-for="(line, li) in item.data.lines" :key="li" class="flow__milestone-line">
                        <a v-if="item.data.rncpHref && line.includes('RNCP')" class="link--effect" :href="item.data.rncpHref" target="_blank" rel="noopener noreferrer">
                            {{ line }} <span class="link-symbol" aria-hidden="true">&#x1F517;</span>
                        </a>
                        <template v-else>{{ line }}</template>
                    </p>
                    <img
                        v-if="item.data.img"
                        class="flow__milestone-img"
                        :src="item.data.img.src"
                        :alt="item.data.img.alt"
                        loading="lazy"
                        decoding="async"
                    >
                </div>
            </li>
        </ol>
    </div>
</template>
