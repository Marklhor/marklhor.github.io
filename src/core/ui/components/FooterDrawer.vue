<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import MarklhorActionButton from "./MarklhorActionButton.vue";
import SiteFooter from "./SiteFooter.vue";
import { site } from "../../domain";

// On reading pages the drawer scrolls independently of the document.
const props = defineProps({ layout: Object, nearEndOnly: Boolean });
const overlay = computed(() => !props.layout);
const nearEnd = ref(!props.nearEndOnly);
const showDistance = 220;
const hideDistance = 300;
const footerRoot = ref(null);
const toggleButton = ref(null);
const availableHeight = ref(null);
const fitsViewport = ref(true);
const placeAtSide = ref(false);
const compactLayout = ref(false);
const drawerFits = ref(true);
const drawerInFlow = ref(false);
const hovered = ref(false);
const pinned = ref(false);
const dismissed = ref(false);
const focusInPanel = ref(false);
const expanded = computed(() => pinned.value || (!dismissed.value && (hovered.value || focusInPanel.value)));
const closing = ref(false);
// Keep the last completed direction when the drawer reverses mid-transition.
const settledOpen = ref(false);
let cancelScrollWatch;
const drawerPresented = computed(() => expanded.value || closing.value);
// Preview in the available space. Pinning a taller drawer still uses document flow.
const minimumDrawerHeight = 96;
const inFlow = computed(() => availableHeight.value !== null && availableHeight.value < minimumDrawerHeight);
const useDocumentFlow = computed(() => drawerPresented.value && (inFlow.value || !fitsViewport.value || drawerInFlow.value));
const lockPage = computed(() => !overlay.value && !drawerPresented.value && fitsViewport.value);
let sizeObserver;
let measureFrame;
let mounted = false;
let lastDrawerHeight = null;
let returnScrollY = 0;

function measureDrawerFit() {
    if (overlay.value) return;
    const inner = footerRoot.value?.querySelector(".site-footer__inner");
    if (expanded.value && inner?.scrollHeight) lastDrawerHeight = inner.scrollHeight;
    if (lastDrawerHeight === null || availableHeight.value === null) return;
    const maximum = Math.min(window.innerHeight * 0.65, availableHeight.value);
    drawerFits.value = lastDrawerHeight <= maximum + 1;
    if (pinned.value && !drawerFits.value) drawerInFlow.value = true;
}

function measureAvailableHeight() {
    measureFrame = undefined;
    if (props.nearEndOnly) {
        const remaining = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
        // Keep the previous state between the two thresholds.
        if (remaining <= showDistance) nearEnd.value = true;
        else if (remaining >= hideDistance) {
            nearEnd.value = false;
            if (expanded.value) close();
        }
        return;
    }
    const root = footerRoot.value;
    const toggle = toggleButton.value?.$el;
    if (!root || !toggle || !props.layout) return;
    const size = props.layout.measure({ root, toggle, expanded: expanded.value });
    if (!size) return;
    availableHeight.value = size.availableHeight;
    compactLayout.value = size.compactLayout;
    fitsViewport.value = size.fitsViewport;
    placeAtSide.value = size.placeAtSide;
    measureDrawerFit();
}

watch(compactLayout, scheduleMeasurement, { flush: "post" });

function scheduleMeasurement() {
    if (mounted && measureFrame === undefined) measureFrame = window.requestAnimationFrame(measureAvailableHeight);
}

// A route change can place a new button under a stationary mouse and fire
// pointerenter. Only actual movement over the control should start a preview.
function onTogglePointerMove(event) {
    if (hovered.value || dismissed.value || event.pointerType === "touch" || event.buttons || inFlow.value || !fitsViewport.value) return;
    hovered.value = true;
}

function onPointerLeave(event) {
    if (event.pointerType === "touch") return;
    hovered.value = false;
    dismissed.value = false;
}

function close() {
    pinned.value = false;
    focusInPanel.value = false;
    dismissed.value = true;
}

function closeForNavigation() {
    if (!drawerPresented.value) return;
    close();
    // A second navigation can arrive while a pointer-initiated leave is running.
    if (closing.value) {
        return new Promise(resolve => {
            watch(closing, () => resolve(), { once: true, flush: "post" });
        });
    }
}

defineExpose({ closeForNavigation });

function onPanelFocusIn() {
    focusInPanel.value = true;
}

function onPanelFocusOut(event) {
    focusInPanel.value = event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget);
}

function toggle() {
    if (pinned.value) close();
    else {
        const alreadyOpen = expanded.value;
        dismissed.value = false;
        pinned.value = true;
        if (!drawerFits.value) {
            drawerInFlow.value = true;
            if (alreadyOpen) nextTick(scrollToDrawer);
        }
    }
}

function scrollBehavior() {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

function scrollToDrawer() {
    if (!mounted || !expanded.value || !useDocumentFlow.value) return;
    const footer = footerRoot.value;
    const block = footer.offsetHeight > window.innerHeight ? "start" : "end";
    const behavior = scrollBehavior();
    const bounds = footer.getBoundingClientRect();
    const distance = block === "start" ? bounds.top : bounds.bottom - window.innerHeight;
    cancelScrollWatch?.();
    if (behavior === "smooth" && Math.abs(distance) > 1) {
        // The home page reveals tall drawers by scrolling after Vue's enter hook.
        // Fall back to scroll inactivity when scrollend is unavailable or no scroll starts.
        let timer;
        const finish = () => {
            cancelScrollWatch?.();
            settledOpen.value = true;
        };
        const onScroll = () => {
            clearTimeout(timer);
            timer = setTimeout(finish, 120);
        };
        cancelScrollWatch = () => {
            clearTimeout(timer);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("scrollend", finish);
            cancelScrollWatch = undefined;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("scrollend", finish);
        onScroll();
    } else settledOpen.value = true;
    footer.scrollIntoView?.({
        block,
        behavior,
    });
}

function onOutsidePointerDown(event) {
    // A touch may start a scroll. Wait for a confirmed tap outside the drawer.
    if (event.pointerType === "touch") return;
    dismissOutside(event);
}

function dismissOutside(event) {
    if (event.target instanceof Node && footerRoot.value?.contains(event.target)) return;
    if (expanded.value) close();
}

function onKeydown(event) {
    if (event.key !== "Escape" || !expanded.value) return;
    const restoreFocus = footerRoot.value?.contains(document.activeElement);
    close();
    if (restoreFocus) toggleButton.value?.$el?.focus();
}

// Keep the drawer in the same layout until Vue finishes its leave transition.
watch(expanded, (open, wasOpen) => {
    cancelScrollWatch?.();
    if (scrollBehavior() === "instant") settledOpen.value = open;
    // A reversal is part of the same interaction, not a new reading position.
    if (open && !closing.value) returnScrollY = window.scrollY;
    closing.value = !open && wasOpen;
}, { flush: "sync" });

function onDrawerBeforeLeave() {
    // Return while the drawer still occupies space, before the page locks.
    if (!useDocumentFlow.value || scrollBehavior() === "instant") return;
    window.scrollTo({ top: fitsViewport.value ? 0 : returnScrollY, behavior: "smooth" });
}

function onDrawerAfterLeave() {
    if (expanded.value) return;
    const target = fitsViewport.value ? 0 : returnScrollY;
    if (useDocumentFlow.value && window.scrollY !== target) {
        window.scrollTo({ top: target, behavior: "instant" });
    }
    settledOpen.value = false;
    closing.value = false;
    drawerInFlow.value = false;
}

function onDrawerAfterEnter() {
    if (!expanded.value) return;
    if (pinned.value && useDocumentFlow.value) scrollToDrawer();
    else settledOpen.value = true;
}

watch(expanded, (open) => {
    if (open) measureDrawerFit();
}, { flush: "post" });

onMounted(() => {
    mounted = true;
    window.addEventListener("pointerdown", onOutsidePointerDown, { passive: true });
    window.addEventListener("click", dismissOutside, true);
    window.addEventListener("keydown", onKeydown);
    if (overlay.value && !props.nearEndOnly) return;
    window.addEventListener("resize", scheduleMeasurement);
    window.visualViewport?.addEventListener("resize", scheduleMeasurement);
    measureAvailableHeight();
    if (props.nearEndOnly) {
        window.addEventListener("scroll", scheduleMeasurement, { passive: true });
        if (typeof ResizeObserver !== "undefined") {
            sizeObserver = new ResizeObserver(scheduleMeasurement);
            sizeObserver.observe(document.body);
        }
        return;
    }
    if (typeof ResizeObserver !== "undefined") {
        sizeObserver = new ResizeObserver(scheduleMeasurement);
        for (const element of props.layout.observedElements()) sizeObserver.observe(element);
        const inner = footerRoot.value?.querySelector(".site-footer__inner");
        if (inner) sizeObserver.observe(inner);
    }
    document.fonts?.ready.then(scheduleMeasurement);
});

onBeforeUnmount(() => {
    cancelScrollWatch?.();
    mounted = false;
    window.removeEventListener("pointerdown", onOutsidePointerDown);
    window.removeEventListener("click", dismissOutside, true);
    window.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", scheduleMeasurement);
    window.visualViewport?.removeEventListener("resize", scheduleMeasurement);
    sizeObserver?.disconnect();
    window.removeEventListener("scroll", scheduleMeasurement);
    if (measureFrame !== undefined) window.cancelAnimationFrame(measureFrame);
});
</script>
<template>
    <div v-if="overlay" class="footer-clearance" aria-hidden="true"></div>
    <div
        ref="footerRoot"
        class="home-footer"
        :inert="!nearEnd"
        :class="{
            'home-footer--open': drawerPresented,
            'home-footer--flow': useDocumentFlow,
            'home-footer--locked': lockPage,
            'home-footer--temporary-scroll': !overlay && drawerPresented && fitsViewport,
            'home-footer--overlay': overlay,
            'home-footer--side': placeAtSide,
            'home-footer--compact': compactLayout,
        }"
        :style="availableHeight === null ? undefined : { '--home-footer-room': availableHeight + 'px' }"
        @pointerleave="onPointerLeave"
        @pointerover.self="onPointerLeave"
    >
        <MarklhorActionButton
            ref="toggleButton"
            class="home-footer__toggle"
            icon-only
            :class="{ 'home-footer__toggle--moving': closing || (expanded && !settledOpen) }"
            :direction="settledOpen ? 'down' : 'up'"
            :aria-expanded="expanded"
            aria-controls="home-footer-content"
            :aria-label="expanded ? site.footer.hide : site.footer.show"
            @pointermove="onTogglePointerMove"
            @click="toggle"
        >
        </MarklhorActionButton>
        <Transition name="footer-drawer" @after-enter="onDrawerAfterEnter" @before-leave="onDrawerBeforeLeave" @after-leave="onDrawerAfterLeave">
            <div v-show="expanded" class="home-footer__drawer" :inert="!expanded">
                <div class="home-footer__clip">
                    <div class="home-footer__content">
                        <SiteFooter
                            id="home-footer-content"
                            :aria-hidden="!expanded"
                            @focusin="onPanelFocusIn"
                            @focusout="onPanelFocusOut"
                        />
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>

<style scoped>
:global(html.menu-has-scrollbar:has(.home-footer)) {
    scrollbar-gutter: stable;
}

.home-footer[inert] {
    visibility: hidden;
    opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
    .home-footer--overlay {
        transition: opacity 180ms ease-out, visibility 180ms;
    }
}

:global(html:has(.home-footer--locked)) {
    overflow-y: hidden;
    overscroll-behavior-y: none;
}

/* Keep the same viewport width as the locked page while the drawer scrolls.
   Pages that already need scrolling keep their normal scrollbar. */
:global(html:has(.home-footer--temporary-scroll)) {
    scrollbar-width: none;
}

:global(html:has(.home-footer--temporary-scroll)::-webkit-scrollbar) {
    width: 0;
}

.home-footer {
    position: fixed;
    inset: auto 0 0;
    z-index: 18;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-bottom: env(safe-area-inset-bottom, 0px);
    pointer-events: none;
}

.home-footer--open {
    z-index: 18;
    background: var(--color-footer);
    /* Catch clicks above the page even when the pointer leaves the button. */
    pointer-events: auto;
}

.footer-clearance {
    height: calc(var(--round-control-size) + var(--control-bottom));
}

.home-footer--overlay {
    --home-footer-room: 65dvh;
}

.home-footer__drawer {
    order: 1;
    display: grid;
    grid-template-rows: 1fr;
    width: 100%;
    /* Keep the page behind the drawer covered until the closing animation ends. */
    background: var(--color-footer);
    pointer-events: auto;
}

.home-footer__clip {
    min-height: 0;
    overflow: hidden;
}

.home-footer__content {
    max-height: 65vh;
    max-height: 65dvh;
    max-height: min(65dvh, var(--home-footer-room, 22dvh));
    overflow: auto;
    overscroll-behavior: contain;
}

.home-footer__content :deep(.site-footer__inner) {
    padding: 0.65rem 1rem 0.35rem;
}

.home-footer__content :deep(.site-footer__signature) {
    margin-bottom: 0.4rem;
}

.home-footer__content :deep(.site-footer__wordmark) {
    font-size: clamp(1.15rem, 2vw, 1.75rem);
}

.home-footer__content :deep(.site-footer__description) {
    margin-top: 0.1rem;
    font-size: 0.75rem;
}

.home-footer__content :deep(.site-footer__index-title) {
    padding-bottom: 0.3rem;
    font-size: 0.65rem;
}

.home-footer__content :deep(.site-footer__mark) {
    width: 1.75rem;
    height: 1.75rem;
}

.home-footer__content :deep(.site-footer__group) {
    padding-block: 0.2rem;
}

.home-footer__content :deep(.site-footer__heading) {
    margin-bottom: 0;
    font-size: 0.85rem;
}

.home-footer__content :deep(.site-footer__link) {
    padding-block: 0.15rem;
    font-size: 0.8rem;
}

.home-footer__content :deep(.site-footer__meta) {
    padding: 0.3rem 0 0;
    font-size: 0.7rem;
}

@media (min-width: 700px) {
    .home-footer__content :deep(.site-footer__inner) {
        padding-inline: var(--gutter);
    }

    .home-footer__content :deep(.site-footer__signature > div) {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0.25rem 1rem;
    }
}

@media (pointer: coarse) {
    .home-footer__content :deep(.site-footer__link) {
        min-height: 2.75rem;
    }
}

.home-footer__toggle {
    order: 2;
    position: relative;
    z-index: 1;
    margin-block-end: var(--toggle-gap);
    white-space: nowrap;
    pointer-events: auto;
}

/* Keep the tip extended even when the pointer has left the button. */
.home-footer__toggle--moving :deep(.btn-more__graphic) {
    --action-contour-current: var(--action-contour-open);
    --action-inner-opacity: 0;
    --action-inner-shift: 5px;
    --action-contour-rest-display: none;
    --action-contour-open-display: inline;
}

.home-footer--flow {
    position: relative;
    inset: auto;
    pointer-events: auto;
    overflow-anchor: none;
}

/* Keep padding-bottom reserved for the safe-area measurement. */
.home-footer--flow::after {
    content: "";
    order: 2;
    height: calc(var(--round-control-size) + var(--toggle-gap));
}

/* Keep the same hit target while the document scrolls or reverses direction. */
.home-footer--flow .home-footer__toggle {
    position: fixed;
    bottom: env(safe-area-inset-bottom, 0px);
}

.home-footer--flow .home-footer__content {
    max-height: none;
    overflow: visible;
}

/* Move the control beside the theme switch when the CTA occupies the centre. */
.home-footer--side .home-footer__toggle {
    align-self: flex-end;
    margin-inline-end: calc(1.25rem + var(--round-control-size) + 0.5rem);
}

.home-footer--compact .home-footer__toggle {
    position: fixed;
    inset: auto auto var(--control-bottom) 42%;
    margin: 0;
    transform: translateX(-50%);
}

.footer-drawer-enter-active,
.footer-drawer-leave-active {
    transition: grid-template-rows 350ms ease-out;
}

/* In document flow, the scroll itself reveals the drawer. Give it its
   final height immediately so the browser can scroll in one motion. */
.home-footer--flow .footer-drawer-enter-active {
    transition: none;
}

.home-footer--flow .footer-drawer-leave-active {
    transition-timing-function: ease-in-out;
}

.home-footer:not(.home-footer--flow) .footer-drawer-enter-from,
.footer-drawer-leave-to {
    grid-template-rows: 0fr;
}

@media (max-width: 699px), (pointer: coarse) {
    .home-footer:not(.home-footer--flow) {
        background: transparent;
    }

    .home-footer:not(.home-footer--flow)::before {
        content: "";
        position: absolute;
        inset: auto 0 0;
        height: calc(var(--round-control-size) + var(--control-bottom));
        background: var(--color-footer);
        opacity: 0;
        pointer-events: none;
    }

    .home-footer:has(.home-footer__toggle[aria-expanded="true"])::before {
        opacity: 1;
    }

    .home-footer__toggle {
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
    }
}

@media (hover: none) {
    .home-footer .home-footer__toggle:hover:not(:active, :focus-visible) {
        --action-border-color: var(--color-border);
    }
}

/* Slide a fully laid-out panel, clipping its lower edge above the controls. */
@media (max-width: 699px) and (prefers-reduced-motion: no-preference),
       (pointer: coarse) and (prefers-reduced-motion: no-preference) {
    .home-footer::before {
        transition: opacity 180ms ease-out;
    }

    .home-footer:not(.home-footer--flow) .home-footer__drawer {
        grid-template-rows: 1fr;
        clip-path: inset(0);
    }

    .home-footer:not(.home-footer--flow) :is(.footer-drawer-enter-active, .footer-drawer-leave-active) {
        transition: transform 350ms ease-out, clip-path 350ms ease-out;
    }

    .home-footer:not(.home-footer--flow) :is(.footer-drawer-enter-from, .footer-drawer-leave-to) {
        transform: translateY(100%);
        clip-path: inset(0 0 100%);
    }
}

@media (prefers-reduced-motion: reduce) {
    .footer-drawer-enter-active,
    .footer-drawer-leave-active {
        transition: none;
    }
}
</style>
