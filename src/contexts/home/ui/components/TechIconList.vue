<script setup>
import {
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
  ref,
} from "vue";
import { useTheme } from "../../../../core/ui";
import { iconLayout } from "../../domain/iconLayout";
import { motionControls } from "../../domain/home.content";
const { theme } = useTheme();
const props = defineProps({
  preference: { type: Object, default: () => ({ state: "playing" }) },
  icons: { type: Array, required: true },
  interactive: { type: Boolean, default: true },
});
const layout = ref(iconLayout(320, props.icons.length));
// Keep the last visual order when capacity changes. Vue still owns the nodes.
const visibleSources = ref([]);
// Use a stable revision for the SVGs that formerly had no intrinsic size.
// PhiMotion returns the rendered src when preserving order across breakpoints.
function textureUrl(path) {
  return path?.startsWith("/assets/img/pn-") ? path + "?v=64x64" : path;
}
const textures = computed(() => props.icons.map((icon) => ({
  ...icon,
  src: textureUrl(icon.src),
  lightSrc: textureUrl(icon.lightSrc),
})));
const orderedIcons = computed(() => {
  const remaining = new Map(textures.value.map((icon) => [icon.src, icon]));
  const leading = [];
  for (const src of visibleSources.value) {
    if (remaining.has(src)) leading.push(remaining.get(src));
    remaining.delete(src);
  }
  return leading.concat([...remaining.values()]);
});
let resize, resizeFrame;
const free = ref(false),
  list = ref(null),
  running = ref(false),
  playing = ref(false),
  limited = ref(false);
let engine,
  observer,
  destroyed = false;
const controller = new AbortController();
watch(
  () => props.interactive,
  (value) => {
    if (!value) free.value = false;
    engine?.setInteractive(value);
  },
);
function update(state, slow) {
  playing.value = state === "playing";
  limited.value = slow;
}
watch(free, (value) => engine?.setFreePlay(value));
let resetTimer,
  resetFired = false;
function clearReset() {
  clearTimeout(resetTimer);
}
function resetAnimation() {
  engine?.stop();
}
function armReset(event) {
  if (!event.isPrimary || event.button !== 0) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  clearReset();
  resetFired = false;
  resetTimer = setTimeout(() => {
    resetFired = true;
    resetAnimation();
  }, 650);
}
function toggle(event) {
  if (resetFired && event.detail) {
    resetFired = false;
    return;
  }
  resetFired = false;
  if (!engine) return;
  playing.value ? engine.pause() : engine.play();
  remember(engine.getState());
}
onMounted(() => {
  if (
    !window.matchMedia ||
    !window.IntersectionObserver ||
    !window.ResizeObserver
  )
    return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let entered = false,
    firstStart = true;
  let createPhiMotion,
    loading = false,
    visible = false;
  async function start() {
    if (reduced.matches) {
      engine?.destroy();
      free.value = false;
      engine = null;
      running.value = false;
      return;
    }
    if (!entered || !visible || engine || loading || destroyed) return;
    loading = true;
    try {
      if (!createPhiMotion) {
        const imgs = [...list.value.querySelectorAll("img")];
        const [module] = await Promise.all([
          import("../../../../../vendor/phimotion-course/src/index.js"),
          ...imgs.map(async (el) => {
            try {
              await el.decode();
            } catch (error) {
              if (!el.hasAttribute("data-pm-reserve")) throw error;
            }
          }),
        ]);
        createPhiMotion = module.createPhiMotion;
      }
      if (destroyed || reduced.matches || !visible) return;
      engine = createPhiMotion(
        list.value,
        {
          tolerancePx: 4,
          interactive: props.interactive,
          fragmentReturn: { enabled: true },
          cloudInteraction: { enabled: true },
          autoplayDelayMs: firstStart ? 3000 : 0,
        },
        (state, slow) => {
          remember(state);
          update(state, slow);
        },
      );
      engine.setFreePlay(free.value);
      if (props.preference.state === "paused") engine.pause();
      else if (props.preference.state === "stopped") engine.stop();
      else update("playing", false);
      firstStart = false;
      running.value = true;
    } catch (error) {
      console.warn("Animation unavailable", error);
    } finally {
      loading = false;
    }
  }
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  let entranceVersion = 0;
  async function finishEntrance(version) {
    await nextTick();
    if (destroyed || version !== entranceVersion) return;
    const animations = list.value.getAnimations?.({ subtree: true }) ?? [];
    await Promise.allSettled(
      animations
        .filter((a) => a.animationName === "byBottom")
        .map((a) => a.finished),
    );
    if (destroyed || version !== entranceVersion) return;
    entered = true;
    start();
  }
  function applyLayout(next) {
    const changed = next.visible !== layout.value.visible;
    layout.value = next;
    if (!entered) finishEntrance(++entranceVersion);
    if (changed && engine) {
      const current = engine.getDisplayOrder();
      const seen = new Set(current);
      visibleSources.value = [
        ...current,
        ...visibleSources.value.filter((src) => !seen.has(src)),
      ];
      engine.destroy();
      engine = null;
      running.value = false;
      nextTick(start);
    }
  }
  resize = new ResizeObserver(([entry]) => {
    const next = iconLayout(entry.contentRect.width, props.icons.length);
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    if (!engine) applyLayout(next);
    else if (next.visible !== layout.value.visible)
      resizeFrame = requestAnimationFrame(() => applyLayout(next));
  });
  resize.observe(list.value);
  observer.observe(list.value);
  reduced.addEventListener("change", start, { signal: controller.signal });
});
onBeforeUnmount(() => {
  destroyed = true;
  clearReset();
  controller.abort();
  if (resizeFrame) cancelAnimationFrame(resizeFrame);
  resize?.disconnect();
  observer?.disconnect();
  engine?.destroy();
});
function remember(state) {
  props.preference.state = state;
}
</script>
<template>
  <div class="skills-stage">
    <ul
      :data-free="free && interactive"
      :data-interactive="interactive"
      ref="list"
      class="tech-icons"
      :style="{ '--columns': layout.columns }"
      :aria-label="motionControls.label"
    >
      <li
        v-for="(icon, i) in orderedIcons"
        :key="icon.src"
        class="tech-icons__box"
        v-show="i < layout.visible"
      >
        <img
          draggable="false"
          data-pm-fit="contain"
          :data-pm-effect="icon.effect"
          :data-pm-reserve="i >= layout.visible ? '' : null"
          class="tech-icons__icon"
          :srcset="theme === 'light' ? icon.lightSrc : undefined"
          :src="icon.src"
          :alt="icon.alt"
          :style="{ '--i': i }"
        />
      </li>
    </ul>
    <div class="pm-controls">
      <button
        v-if="running && interactive"
        type="button"
        class="pm-game"
        :aria-pressed="free"
        :aria-label="motionControls.game"
        :title="motionControls.draw"
        @click="free = !free"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10" />
        </svg>
      </button>
      <button
        v-if="running"
        type="button"
        :title="limited && playing ? motionControls.wait : motionControls.reset"
        :aria-label="playing ? motionControls.pause : motionControls.play"
        :class="{ play: !playing }"
        aria-keyshortcuts="Home"
        @keydown.home.prevent="resetAnimation"
        @pointerdown="armReset"
        @pointerup="clearReset"
        @pointercancel="clearReset"
        @lostpointercapture="clearReset"
        @contextmenu.prevent
        @click="toggle"
      >
        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
          <path v-if="playing" d="M6 4h3v16H6z M15 4h3v16h-3z" />
          <path v-else d="M6 3L20 12 6 21Z" />
        </svg>
      </button>
    </div>
  </div>
</template>
<style>
.skills-stage {
  position: relative;
  width: 100%;
  min-width: 0;
}
@media (prefers-reduced-motion: reduce) {
  .skills-stage .tech-icons,
  .skills-stage .tech-icons__icon {
    animation: none;
    transform: none;
  }
}
.skills-stage .tech-icons {
  --pm-rise: 60px;
  margin-top: 30px;
  flex-wrap: nowrap;
  justify-content: center;
}
@media (max-width: 899px) {
  .home .skills-stage .tech-icons {
    width: calc(100% + 8vw);
    margin-inline: -4vw;
    padding-inline: 0;
  }
}
@media (min-width: 900px) {
  .skills-stage .tech-icons {
    --pm-rise: 88px;
    margin-top: 56px;
  }
}
.skills-stage .tech-icons__box {
  flex: 0 0 calc(100% / var(--columns));
  display: grid;
  place-items: center;
  height: clamp(52px, 3.8vw, 72px);
}
.skills-stage .tech-icons__icon {
  margin: 0;
  object-fit: contain;
  width: min(80%, clamp(36px, 3vw, 56px));
  height: auto;
  aspect-ratio: 1;
}
.skills-stage .tech-icons.pm-active {
  position: relative;
  overflow: visible;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  animation: none;
  transform: none;
}
.tech-icons.pm-active.pm-cloud::before {
  content: "";
  position: absolute;
  inset: calc(-1 * var(--pm-rise)) 0 100%;
}
.pm-active:not(.pm-lost) img {
  opacity: 0 !important;
  animation: none !important;
  pointer-events: none;
}
/* Keep the existing SVG row in place during a graphics outage. */
.skills-stage .tech-icons.pm-lost img {
  animation: none;
  transform: none;
}
.tech-icons.pm-lost + .pm-controls {
  visibility: hidden;
}
.pm-controls {
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: flex-end;
  height: 46px;
  margin-top: 8px;
}
.pm-controls button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  background: linear-gradient(145deg, #292d36, #15161a);
  border: 1px solid currentColor;
  color: #ffab65;
  border-radius: 11px;
  box-shadow:
    0 0 14px #e9823224,
    inset 0 1px #ffffff18;
  cursor: pointer;
}
.pm-controls button.play {
  color: #afca91;
}
.skills-stage .tech-icons.pm-active[data-interactive="false"] {
  touch-action: auto;
}
.home__hero:has(.tech-icons.pm-active[data-interactive="true"]) {
  touch-action: pan-y pinch-zoom;
}
.skills-stage:has(.tech-icons.pm-active:not(.pm-lost)[data-free="true"]),
.skills-stage .tech-icons.pm-active:not(.pm-lost)[data-free="true"] {
  touch-action: pinch-zoom;
}
.pm-controls button.pm-game {
  color: #8dbcf4;
}
.pm-controls button.pm-game[aria-pressed="true"] {
  background: #8dbcf4;
  color: #15161a;
  box-shadow:
    inset -2px -3px 6px #ffab65,
    0 0 14px #8dbcf442;
}
.pm-game svg {
  transition: transform 230ms ease;
}
.pm-game[aria-pressed="true"] svg {
  transform: rotate(18deg);
}
.pm-controls button:hover,
.pm-controls button:focus-visible {
  outline: 2px solid #8dbcf4;
  outline-offset: 3px;
}
.pm-controls button:active {
  transform: scale(0.95);
}
.pm-controls svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linejoin: round;
}
@media (max-width: 600px) {
  .home .home__identity .identity__line {
    display: block;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .home .home__identity .identity__subtitle {
    font-size: clamp(11px, 3vw, 16px);
  }
  .home .home__identity .identity__subtitle a {
    font-size: clamp(14px, 4vw, 20px);
    margin-right: 0.4em;
  }
}
</style>
