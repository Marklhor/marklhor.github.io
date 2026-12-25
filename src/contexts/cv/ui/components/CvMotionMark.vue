<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

defineProps({ data: { type: Object, required: true } });
const stage = ref(null);
const playing = ref(true);
const available = ref(false);
let engine, observer, media;
let visible = false;
let loading = false;
let disposed = false;

function release() {
    engine?.destroy();
    engine = undefined;
}

async function sync() {
    if (disposed || !available.value) return;
    if (!visible || !playing.value || media.matches) {
        engine?.pause();
        return;
    }
    if (engine) {
        engine.play();
        return;
    }
    if (loading) return;
    loading = true;
    try {
        const root = stage.value;
        const [module] = await Promise.all([
            import("../../../../../vendor/phimotion-course/src/index.js"),
            ...Array.from(root.querySelectorAll("img"), image => image.decode()),
        ]);
        if (disposed || !visible || !playing.value || media.matches) return;
        engine = module.createPhiMotion(root, {
            interactive: false,
            orderedCycle: true,
            durationMs: 3400,
            targetX: 0.86,
            targetY: 0.08,
            spread: 1.15,
            fragmentPalette: ["#FA8A3C", "#C75B25", "#60BDF0", "#267AA8"],
            cloudInteraction: { enabled: false },
            fragmentReturn: { enabled: false },
        }, state => {
            if (state === "failed") {
                available.value = false;
                release();
            }
        });
    } catch {
        release();
        available.value = false;
    } finally {
        loading = false;
    }
}

function toggle() {
    playing.value = !playing.value;
    sync();
}

function motionChanged() {
    available.value = !media.matches;
    if (media.matches) release();
    else sync();
}

onMounted(() => {
    if (!window.matchMedia || !window.IntersectionObserver || !window.ResizeObserver) return;
    media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", motionChanged);
    observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    });
    observer.observe(stage.value);
    motionChanged();
});

onBeforeUnmount(() => {
    disposed = true;
    observer?.disconnect();
    media?.removeEventListener("change", motionChanged);
    release();
});
</script>

<template>
    <div class="cv-motion">
        <div class="cv-motion__flight" aria-hidden="true">
            <div ref="stage" class="cv-motion__stage">
                <img v-for="tile in data.tiles" :key="tile" :src="tile" alt="" width="64" height="64" draggable="false">
            </div>
        </div>
        <button v-if="available" type="button" class="cv-motion__toggle" :class="{ playing }"
            :aria-label="playing ? data.pause : data.play" :title="playing ? data.pause : data.play"
            @click="toggle">
            <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
                <path v-if="playing" d="M6 4h3v16H6z M15 4h3v16h-3z" />
                <path v-else d="M6 3L20 12 6 21Z" />
            </svg>
        </button>
    </div>
</template>

<style scoped>
.cv-motion {
    --pm-rise: 84px;
    min-width: 0;
    width: min(100%, 24rem);
    margin-inline: auto;
}
.cv-motion__toggle {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-inline-start: auto;
    padding: 0;
    background: linear-gradient(145deg, #292d36, #15161a);
    border: 1px solid currentColor;
    border-radius: 11px;
    color: #afca91;
    box-shadow: 0 0 14px #e9823224, inset 0 1px #ffffff18;
    cursor: pointer;
}
.cv-motion__toggle.playing { color: #ffab65; }
.cv-motion__toggle:is(:hover, :focus-visible) {
    outline: 2px solid var(--color-accent-2);
    outline-offset: 3px;
}
.cv-motion__toggle:active { transform: scale(0.95); }
.cv-motion__toggle svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linejoin: round;
}
.cv-motion__flight { padding-block: var(--pm-rise) 1rem; }
.cv-motion__stage {
    position: relative;
    display: flex;
    justify-content: space-between;
    gap: 0.25rem;
    padding-inline: 14px;
    user-select: none;
}
.cv-motion__stage img { display: block; width: min(18%, 60px); height: auto; aspect-ratio: 1; }
.cv-motion__stage.pm-active:not(.pm-lost) img { opacity: 0; }
.cv-motion__stage :deep(canvas) {
    pointer-events: none;
    mask-image: linear-gradient(transparent, #000 18px),
        linear-gradient(to right, transparent, #000 12px, #000 calc(100% - 12px), transparent);
    mask-composite: intersect;
}
@media (prefers-reduced-motion: reduce) {
    .cv-motion__flight { padding-block: 0.75rem; }
}
</style>
