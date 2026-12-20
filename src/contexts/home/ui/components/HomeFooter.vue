<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { MarklhorActionButton, SiteFooter } from "../../../../core/ui";
import { site } from "../../../../core/domain";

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
const drawerPresented = computed(() => expanded.value || closing.value);
const minimumDrawerHeight = 180;
const inFlow = computed(() => availableHeight.value !== null && availableHeight.value < minimumDrawerHeight);
const useDocumentFlow = computed(() => drawerPresented.value && (inFlow.value || !fitsViewport.value || drawerInFlow.value));
const lockPage = computed(() => !drawerPresented.value && fitsViewport.value);
let sizeObserver;
let measureFrame;
let mounted = false;
let lastDrawerHeight = null;

function measureDrawerFit() {
    const inner = footerRoot.value?.querySelector(".site-footer__inner");
    if (expanded.value && inner?.scrollHeight) lastDrawerHeight = inner.scrollHeight;
    if (lastDrawerHeight === null || availableHeight.value === null) return;
    const maximum = Math.min(window.innerHeight * 0.65, availableHeight.value);
    drawerFits.value = lastDrawerHeight <= maximum + 1;
    if (pinned.value && !drawerFits.value) drawerInFlow.value = true;
}

function measureAvailableHeight() {
    measureFrame = undefined;
    const stage = document.querySelector(".skills-stage");
    const icons = stage?.querySelector(".tech-icons");
    const toggle = toggleButton.value?.$el;
    if (!stage || !icons || !toggle || !footerRoot.value) return;
    // Reserve the entire flight area declared by the scene before placing the drawer.
    const flight = parseFloat(getComputedStyle(icons).getPropertyValue("--pm-rise")) || 0;
    const stageBottom = stage.getBoundingClientRect().bottom + window.scrollY;
    const safeBottom = parseFloat(getComputedStyle(footerRoot.value).paddingBottom) || 0;
    const room = window.innerHeight - stageBottom - flight - toggle.getBoundingClientRect().height - safeBottom - 32;
    availableHeight.value = Math.max(0, Math.floor(room));
    measureDrawerFit();
    // Keep native scrolling available if enlarged text or a very short viewport
    // makes essential content taller than the screen.
    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const pitch = document.querySelector(".home__pitch");
    const action = document.querySelector(".home__cta");
    const normalBottom = Math.max(...[pitch, action].filter(Boolean).map(
        (element) => element.getBoundingClientRect().bottom + window.scrollY,
    ));
    // On wide, low screens, keep the scene in place and use the space beneath it.
    compactLayout.value = document.documentElement.clientWidth >= 1200 && window.innerHeight <= 700
        && normalBottom > window.innerHeight + 1 && stageBottom <= window.innerHeight - 4.25 * rootSize
        && (window.visualViewport?.scale ?? 1) <= 1.01;
    const content = [...document.querySelectorAll(compactLayout.value
        ? ".home__identity, .home__hero .skills-stage"
        : ".home__identity, .home__hero .skills-stage, .home__pitch, .home__cta .btn-more")];
    const compactPitch = document.querySelector(".home__pitch-text:not(.home__pitch-reserve)");
    const compactAction = document.querySelector(".home__cta .btn-more");
    const compactFits = !compactLayout.value || expanded.value || !compactPitch || !compactAction || (() => {
        const text = compactPitch.getBoundingClientRect();
        const button = compactAction.getBoundingClientRect();
        return text.top >= stageBottom && text.bottom <= window.innerHeight
            && button.top >= stageBottom && button.bottom <= window.innerHeight;
    })();
    fitsViewport.value = (window.visualViewport?.scale ?? 1) <= 1.01 && compactFits && content.every((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top + window.scrollY >= -1 && bounds.bottom + window.scrollY <= window.innerHeight + 1;
    });
    const cta = document.querySelector(".home__cta .btn-more");
    if (cta) {
        const bounds = cta.getBoundingClientRect();
        const button = toggle.getBoundingClientRect();
        const left = (document.documentElement.clientWidth - button.width) / 2;
        const top = window.innerHeight - safeBottom - rootSize / 2 - button.height;
        placeAtSide.value = !compactLayout.value && document.documentElement.clientWidth < 900
            && bounds.left < left + button.width && bounds.right > left
            && bounds.top + window.scrollY < top + button.height && bounds.bottom + window.scrollY > top;
    }
}

watch(compactLayout, scheduleMeasurement, { flush: "post" });

function scheduleMeasurement() {
    if (mounted && measureFrame === undefined) measureFrame = window.requestAnimationFrame(measureAvailableHeight);
}

function onPointerEnter(event) {
    if (event.pointerType === "touch" || event.buttons || inFlow.value || !fitsViewport.value) return;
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

function scrollToDrawer() {
    if (!mounted || !expanded.value || !useDocumentFlow.value) return;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    toggleButton.value?.$el?.scrollIntoView?.({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
}

function onOutsidePointerDown(event) {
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
    closing.value = !open && wasOpen;
}, { flush: "sync" });

function onDrawerAfterLeave() {
    if (expanded.value) return;
    closing.value = false;
    drawerInFlow.value = false;
    if (fitsViewport.value && window.scrollY) {
        window.scrollTo({ top: 0, behavior: "instant" });
    }
}

function onDrawerAfterEnter() {
    if (pinned.value) scrollToDrawer();
}

watch(expanded, async (open) => {
    await nextTick();
    if (!mounted || expanded.value !== open) return;
    if (open) {
        measureDrawerFit();
        // Hover can preview the drawer without moving the page. Explicit
        // activation places oversized content in the document flow.
        if (pinned.value && !drawerFits.value) drawerInFlow.value = true;
        await nextTick();
        if (!mounted || !expanded.value) return;
    }
});

onMounted(() => {
    mounted = true;
    window.addEventListener("pointerdown", onOutsidePointerDown, { passive: true });
    window.addEventListener("keydown", onKeydown);
    window.addEventListener("resize", scheduleMeasurement);
    window.visualViewport?.addEventListener("resize", scheduleMeasurement);
    measureAvailableHeight();
    if (typeof ResizeObserver !== "undefined") {
        sizeObserver = new ResizeObserver(scheduleMeasurement);
        for (const element of document.querySelectorAll(".home__article, .home__identity, .skills-stage, .home__pitch, .home__cta, .home-footer .site-footer__inner")) {
            sizeObserver.observe(element);
        }
    }
    document.fonts?.ready.then(scheduleMeasurement);
});

onBeforeUnmount(() => {
    mounted = false;
    window.removeEventListener("pointerdown", onOutsidePointerDown);
    window.removeEventListener("keydown", onKeydown);
    window.removeEventListener("resize", scheduleMeasurement);
    window.visualViewport?.removeEventListener("resize", scheduleMeasurement);
    sizeObserver?.disconnect();
    if (measureFrame !== undefined) window.cancelAnimationFrame(measureFrame);
});
</script>
<template>
    <div
        ref="footerRoot"
        class="home-footer"
        :class="{ 'home-footer--open': drawerPresented, 'home-footer--flow': useDocumentFlow, 'home-footer--locked': lockPage, 'home-footer--side': placeAtSide, 'home-footer--compact': compactLayout }"
        :style="availableHeight === null ? undefined : { '--home-footer-room': availableHeight + 'px' }"
        @pointerenter="onPointerEnter"
        @pointerleave="onPointerLeave"
    >
        <MarklhorActionButton
            ref="toggleButton"
            class="home-footer__toggle"
            icon-only
            :direction="expanded ? 'down' : 'up'"
            :aria-expanded="expanded"
            aria-controls="home-footer-content"
            :aria-label="expanded ? site.footer.hide : site.footer.show"
            @click="toggle"
        >
        </MarklhorActionButton>
        <Transition name="footer-drawer" @after-enter="onDrawerAfterEnter" @after-leave="onDrawerAfterLeave">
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
:global(html:has(.home-footer--locked)) {
    overflow-y: hidden;
    overscroll-behavior-y: none;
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
    pointer-events: auto;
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
    margin-block-end: 0.5rem;
    white-space: nowrap;
    pointer-events: auto;
}

.home-footer--flow {
    position: relative;
    inset: auto;
    pointer-events: auto;
}

.home-footer--flow .home-footer__toggle { order: 1; }
.home-footer--flow .home-footer__drawer { order: 2; }
.home-footer--flow .home-footer__content {
    max-height: none;
    overflow: visible;
}

/* Move the control beside the theme switch when the CTA occupies the centre. */
.home-footer--side:not(.home-footer--flow) .home-footer__toggle {
    align-self: flex-end;
    margin-inline-end: calc(1.25rem + var(--round-control-size) + 0.5rem);
    margin-block-end: 1.25rem;
}

@media (max-width: 430px) and (max-height: 520px) {
    .home-footer--side:not(.home-footer--flow) .home-footer__toggle {
        margin-block-end: 0.75rem;
    }
}

.home-footer--compact:not(.home-footer--open) .home-footer__toggle {
    position: fixed;
    inset: auto auto 1.25rem 42%;
    margin: 0;
    transform: translateX(-50%);
}

.footer-drawer-enter-active,
.footer-drawer-leave-active {
    transition: grid-template-rows calc(var(--dur-med) + 150ms) var(--ease-out);
}

.footer-drawer-enter-from,
.footer-drawer-leave-to {
    grid-template-rows: 0fr;
}

@media (prefers-reduced-motion: reduce) {
    .footer-drawer-enter-active,
    .footer-drawer-leave-active {
        transition: none;
    }
}
</style>
