<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { MarklhorActionButton } from "../../../../core/ui";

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
        <MarklhorActionButton v-if="available" :symbol="playing ? 'pause' : 'chevron'" @click="toggle">
            {{ playing ? data.pause : data.play }}
        </MarklhorActionButton>
    </div>
</template>

<style scoped>
.cv-motion { --pm-rise: 60px; min-width: 0; }
.cv-motion__flight { padding: 4.5rem 0.25rem 0.5rem; overflow: hidden; }
.cv-motion__stage {
    position: relative;
    display: flex;
    justify-content: space-between;
    gap: 0.25rem;
    max-width: 24rem;
    margin-inline: auto;
    user-select: none;
}
.cv-motion__stage img { display: block; width: min(18%, 60px); height: auto; aspect-ratio: 1; }
.cv-motion__stage.pm-active:not(.pm-lost) img { opacity: 0; }
.cv-motion__stage :deep(canvas) { pointer-events: none; }
</style>
