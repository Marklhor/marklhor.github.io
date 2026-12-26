<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { MarklhorActionButton } from "../../../../core/ui";
import { useNavigationFractal } from "../composables/useNavigationFractal";

const props = defineProps({
    data: { type: Object, required: true },
});

// Each generation splits into two smaller isometric cubes.
const branches = [
    [10, 17, 1], [29, 9, 0.65], [29, 25, 0.65],
    [43, 5, 0.4], [43, 13, 0.4], [43, 21, 0.4], [43, 29, 0.4],
];

const route = useRoute();
const desktopMedia = typeof window === "undefined" ? null : window.matchMedia?.("(min-width: 900px)");
// Choose the initial state once, preserving the reader’s choice on resize.
const expanded = ref(desktopMedia?.matches ?? false);
const current = ref(null);
const fractal = ref(null);
const hovered = ref(false);
const keyboardFocused = ref(false);
const canHover = ref(true);
const preview = computed(() => hovered.value || keyboardFocused.value || (!canHover.value && expanded.value));
useNavigationFractal(fractal, preview);
let hoverMedia;
let frame = null;

function updateHoverCapability() {
    canHover.value = hoverMedia?.matches ?? true;
    if (!canHover.value) hovered.value = false;
}

function onPointerEnter(event) {
    if (canHover.value && event.pointerType !== "touch") hovered.value = true;
}

function onFocusIn(event) {
    keyboardFocused.value = event.currentTarget.matches(":focus-visible");
}

function heading(entry) {
    return document.getElementById(entry.heading);
}

function selectedEntry(value) {
    return props.data.entries.find((entry) => entry.id === value);
}

async function visit(value, initial = false) {
    const entry = selectedEntry(value);
    const target = entry && heading(entry);
    if (!target) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Un lien direct conserve le point de lecture sans simuler une navigation clavier.
    if (initial) {
        target.setAttribute("data-initial-focus", "");
        target.addEventListener("blur", () => target.removeAttribute("data-initial-focus"), { once: true });
    }
    target.focus({ preventScroll: true });
    if (initial && document.fonts) {
        // La mise en page de l’introduction change avec les polices du site.
        await document.fonts.ready;
        if (!target.isConnected || route.query.section !== value) return;
    }
    target.scrollIntoView?.({ behavior: initial || reduced ? "instant" : "smooth", block: "start" });
    current.value = entry.id;
}

function updateCurrent() {
    frame = null;
    const readingLine = window.innerHeight * 0.3;
    let active = null;
    for (const entry of props.data.entries) {
        const target = heading(entry);
        if (target && target.getBoundingClientRect().top <= readingLine) active = entry.id;
    }
    current.value = active;
}

function onScroll() {
    if (frame === null) frame = window.requestAnimationFrame(updateCurrent);
}

function onSelect(entry) {
    if (!desktopMedia?.matches) expanded.value = false;
    if (route.query.section === entry.id) nextTick(() => visit(entry.id));
}

watch(() => route.query.section, async (value) => {
    await nextTick();
    if (value) visit(value);
});

onMounted(async () => {
    hoverMedia = window.matchMedia?.("(hover: hover)");
    updateHoverCapability();
    hoverMedia?.addEventListener?.("change", updateHoverCapability);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    await nextTick();
    if (route.query.section) visit(route.query.section, true);
    else updateCurrent();
});

onBeforeUnmount(() => {
    hoverMedia?.removeEventListener?.("change", updateHoverCapability);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (frame !== null) window.cancelAnimationFrame(frame);
});
</script>

<template>
    <nav class="about__navigation" :class="{ 'is-open': expanded }" :aria-label="data.label">
        <MarklhorActionButton
            class="about__navigation-toggle"
            :class="{ 'is-previewing': preview }"
            :direction="expanded ? 'up' : 'down'"
            :aria-expanded="expanded"
            aria-controls="about-navigation-list"
            :aria-label="data.label"
            aria-describedby="about-navigation-period"
            @pointerenter="onPointerEnter"
            @pointerleave="hovered = false"
            @pointercancel="hovered = false"
            @pointerdown="keyboardFocused = false"
            @focusin="onFocusIn"
            @focusout="keyboardFocused = false"
            @click="expanded = !expanded"
        >
            <span class="about__navigation-copy">
                <span class="about__navigation-label">{{ data.label }}</span>
                <span id="about-navigation-period" class="about__navigation-period">
                    {{ data.periodLabel }}
                </span>
            </span>
            <svg ref="fractal" class="about__navigation-fractal" viewBox="0 0 48 34" aria-hidden="true" focusable="false">
                <g v-for="([x, y, scale], i) in branches" :key="i"
                    :transform="`translate(${x} ${y}) scale(${scale})`">
                    <g>
                        <path fill="currentColor" d="M0-10 9-5V5L0 10-9 5V-5Z" />
                        <path fill="#fff" opacity=".34" d="M0-10 9-5 0 0-9-5Z" />
                        <path fill="#000" opacity=".24" d="M0 0 9-5V5L0 10Z" />
                    </g>
                </g>
            </svg>
        </MarklhorActionButton>
        <ol id="about-navigation-list" class="about__navigation-list" :hidden="!expanded">
            <li v-for="entry in data.entries" :key="entry.id">
                <router-link
                    :to="{ path: '/mon-parcours', query: { section: entry.id } }"
                    :aria-current="current === entry.id ? 'location' : undefined"
                    @click="onSelect(entry)"
                >
                    {{ entry.label }}
                </router-link>
            </li>
        </ol>
    </nav>
</template>
