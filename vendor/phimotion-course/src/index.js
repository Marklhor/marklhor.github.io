// SPDX-License-Identifier: MPL-2.0
import { createFrameLoop } from "./lifecycle.js";
import {
  cycleProgress,
  updateTurn,
  rewardLevel,
  options,
  crossedIcons,
  brake,
  planReturn,
  fragmentPhase,
  dragProgress,
  sweepProgress,
  Motion,
  AdaptiveQualityController,
  clamp,
  random,
  level,
  smooth,
} from "./domain.js";
import { Cloud } from "./cloud.js";
import { render, releaseSurfaces } from "./render.js";
export { MarklhorTheme, MarklhorPreset } from "./domain.js";
// A shared pointerdown event can cross several hosts. Never retain hosts
// or pointer IDs globally. The first row entered owns that gesture.
const claimedStarts = new WeakSet();
const recoveryWindowMs = 30_000;
// Keep detached methods safe even when the host retains the public handle.
// This scope must not capture the factory's DOM, callbacks or drawing state.
function publicHandle(live) {
  let state, interactive, performance;
  const command = (key) => (...args) => live?.[key](...args);
  return {
    play: command("play"),
    pause: command("pause"),
    stop: command("stop"),
    reverse: command("reverse"),
    release: command("release"),
    getState: () => live ? live.getState() : state,
    getDisplayOrder: command("getDisplayOrder"),
    setInteractive: command("setInteractive"),
    setFreePlay: command("setFreePlay"),
    isInteractive: () => live ? live.isInteractive() : interactive,
    getPerformance: () => live ? live.getPerformance() : { ...performance },
    destroy() {
      if (!live) return;
      const current = live;
      state = current.getState();
      interactive = current.isInteractive();
      performance = current.getPerformance();
      live = null;
      current.destroy();
    },
  };
}

export function createPhiMotion(root, settings = {}, onState = () => {}) {
  if (typeof onState !== "function") throw new TypeError("onState");
  const config = options(settings),
    seeded = Object.hasOwn(settings, "seed"),
    images = [...root.querySelectorAll("img:not([data-pm-reserve])")],
    reserve = [...root.querySelectorAll("img[data-pm-reserve]")].filter(
      (img) => img.naturalWidth && img.naturalHeight,
    ),
    count = images.length;
  const motion = new Motion(count, config),
    quality = new AdaptiveQualityController(config);
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx || images.some((img) => !img.naturalWidth || !img.naturalHeight))
    throw Error("Missing canvas or textures");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "pm-surface";
  const abort = new AbortController(),
    listen = (el, key, fn) =>
      el.addEventListener(key, fn, { signal: abort.signal });
  const labels = images.map((img) => img.getAttribute?.("aria-label"));
  let labelOrder,
    lost = false,
    previousLoss = -Infinity,
    disabled = false,
    painted = false;
  function restoreLabels() {
    images.forEach((img, i) =>
      labels[i] == null
        ? img.removeAttribute?.("aria-label")
        : img.setAttribute("aria-label", labels[i]),
    );
    labelOrder = null;
  }
  const displaySources = [];
  function incomingVisible() {
    return scene.mode === "auto" && scene.phase > 0.5;
  }
  function syncLabels() {
    const next = incomingVisible();
    const layout = next ? scene.next : scene.order;
    if (layout === labelOrder) return;
    labelOrder = layout;
    layout.forEach((slot, id) => {
      const texture =
        (next || (scene.base?.mode === "auto" && scene.order === scene.next)) &&
        scene.incoming?.id === id
          ? scene.incoming.image
          : scene.images[id];
      displaySources[slot] = texture.getAttribute?.("src");
      images[slot].setAttribute?.("aria-label", texture.alt);
    });
  }
  let stable = 0;
  // Initial page composition can span several refreshes. Start measuring
  // sustained playback only after the first five frames, without delaying input.
  let startupFrames = 5;
  let last = null,
    visible = true,
    state = "playing",
    gesture,
    hoverPoint,
    outside,
    interactive = config.interactive,
    manualPlay = false,
    hold,
    tap,
    pendingTap,
    guardedSlot = -1,
    free = false,
    rewind,
    cycle = 0,
    idle = 0,
    cooldown = 0,
    settle = 0;
  const ids = images.map((_, i) => i),
    hits = new Map();
  let remaining = reserve.length;
  const cloud = new Cloud(count, config);
  const sequence = [];
  const scene = {
    cloud,
    config,
    detail: 0,
    images: images.slice(),
    progress: motion.progress,
    rates: motion.rate,

    offsets: new Float32Array(count * 50),
    clock: 0,
    delta: 0,
    reverse: 0,
    egg: { ids: new Set(), strength: 0, level: 0 },
  };
  function shuffle() {
    const next = [...scene.order];
    if (config.orderedCycle) {
      scene.next = next;
      return;
    }
    const selected = ids.slice();
    for (let i = selected.length - 1; i > 0; i--) {
      const j = Math.floor(random(config.seed + cycle * count + i) * (i + 1));
      [selected[i], selected[j]] = [selected[j], selected[i]];
    }
    const batch = selected.slice(0, stable < 2000 ? 2 : 4);
    batch.forEach(
      (id, i) => (next[id] = scene.order[batch[(i + 1) % batch.length]]),
    );
    scene.next = next;
    // Draw without replacement. Only completed cycles consume a reserve image.
    if (reserve.length && batch.length > 1) {
      const pick = seeded
        ? random(config.seed + cycle * count + count)
        : Math.random();
      const index = Math.floor(pick * remaining);
      scene.incoming = { id: batch[0], image: reserve[index], index };
    }
  }
  function acceptIncoming() {
    const incoming = scene.incoming;
    if (!incoming) return;
    const { id, image, index } = incoming;
    // Exhaust the current pool in random order before recycling outgoing logos.
    remaining--;
    reserve[index] = reserve[remaining];
    reserve[remaining] = scene.images[id];
    if (!remaining) remaining = reserve.length;
    scene.images[id] = image;
    scene.origins[id].ranks = null;
    scene.incoming = null;
  }
  // Only untouched neighbours keep their frozen clock. Once transferred,
  // a slot belongs to the live scene for the rest of the session.
  function beginLocalPlay() {
    const automatic = scene.mode === "auto";
    if (
      scene.base ||
      manualPlay ||
      (!automatic && (state !== "paused" || !motion.progress.some(Boolean)))
    )
      return;
    if (automatic && !scene.phase) {
      scene.incoming = null;
      scene.mode = "manual";
      return;
    }
    scene.base = {
      touched: new Set(),
      order: scene.order,
      mode: scene.mode,
      phase: scene.phase,
      reverse: scene.reverse,
      clock: scene.clock,
      progress: motion.progress.slice(),
      rates: motion.rate.slice(),
      origins: scene.origins,
      egg: scene.egg,
      active: scene.active,
      busy:
        scene.mode === "manual" && motion.progress.filter(Boolean).length > 3,
    };
    if (incomingVisible()) scene.order = scene.next;

    scene.egg = { ids: new Set(), strength: 0, level: 0 };
    scene.mode = "manual";
    scene.reverse = 0;
    scene.active = motion.active = -1;
    motion.progress.fill(0);
    motion.rate.fill(0);
    hits.clear();
    if (automatic) {
      // Keep neighbouring fragments on the original side of the swap.
      const base = scene.base;
      for (const id of ids) {
        const phase = cycleProgress(base.phase, id, config.orderedCycle ? count : 0);
        if (
          (!config.orderedCycle && base.order[id] === scene.next[id]) ||
          phase === 0 || phase === 1
        )
          base.touched.add(id);
      }
      if (base.touched.size === count) finishBase();
      else if (state === "playing") base.returnStart = scene.clock;
    }
  }
  function finishBase() {
    if (scene.order === scene.next) {
      acceptIncoming();
      cycle++;
    }
    scene.incoming = null;
    scene.base = null;
    scene.phase = 0;
  }
  function adopt(id) {
    const b = scene.base;
    if (!b || b.touched.has(id)) return;
    b.touched.add(id);
    const o = b.origins[id];
    if (b.mode === "manual") {
      const elapsed = scene.clock - b.clock;
      for (const key of ["launch", "landing", "bridge", "finished"])
        if (o[key] != null) o[key] += elapsed;
      o.delay = (o.delay ?? 0) + elapsed;
      motion.progress[id] = b.progress[id];
      motion.rate[id] = b.rates[id];
      if (b.active === id && o.dragRate) {
        const ms = finishContact(id);
        motion.rate[id] = -motion.progress[id] / ms;
      }
    } else if (config.orderedCycle || b.order[id] !== scene.next[id]) {
      const phase = cycleProgress(b.phase, id, config.orderedCycle ? count : 0);
      const left =
        b.returnStart == null
          ? 1
          : 1 - smooth(clamp((scene.clock - b.returnStart) / config.returnMs));
      motion.progress[id] = 2 * Math.min(phase, 1 - phase) * left;
      o.bridge = scene.clock;
    }

    if (b.touched.size === count) finishBase();
  }
  function resumeNeighbours() {
    const b = scene.base;
    if (!b) return;
    if (b.mode === "manual") for (const id of ids) adopt(id);
    else b.returnStart ??= scene.clock;
  }
  // Commit only the visible side of a swap. A local handover may already
  // have committed its incoming texture in finishBase().
  function parkVisible() {
    if (incomingVisible()) {
      scene.order = scene.next;
      acceptIncoming();
      cycle++;
    } else if (scene.base) finishBase();
    reset(true);
  }
  function reset(keepOrder = false) {
    scene.base = null;
    scene.incoming = null;
    guardedSlot = -1;
    cloud.clear();
    sequence.length = 0;
    manualPlay = false;
    scene.origins = ids.map(() => ({
      x: 0.5,
      y: 0.5,
      energy: 1,
      finished: -500,
    }));
    motion.enter(-1);
    motion.progress.fill(0);
    motion.rate.fill(0);
    scene.offsets.fill(0);
    hits.clear();
    scene.egg = { ids: new Set(), strength: 0, level: 0 };
    Object.assign(scene, {
      phase: 0,
      mode: "auto",
      order: keepOrder ? scene.order : [...ids],
      reverse: 0,
      pointer: null,
      active: -1,
    });
    shuffle();
  }
  reset();
  let pixelCeiling = 2;
  function measure(redraw = true) {
    if (lost || abort.signal.aborted) return;
    const area = root.getBoundingClientRect(),
      width = area.width,
      rise =
        parseFloat(getComputedStyle(root).getPropertyValue("--pm-rise")) ||
        Math.min(92, Math.max(38, width * 0.115)),
      height = area.height + rise + 10;
    if (!width || !area.height) return;
    pixelCeiling = Math.min(
      devicePixelRatio,
      4096 / width,
      4096 / height,
      Math.sqrt(2400000 / (width * height)),
    );
    const ratio = Math.min(quality.resolution.ratio, pixelCeiling);
    const pixelsX = Math.ceil(width * ratio),
      pixelsY = Math.ceil(height * ratio);
    if (canvas.width !== pixelsX) canvas.width = pixelsX;
    if (canvas.height !== pixelsY) canvas.height = pixelsY;
    canvas.style.cssText =
      "position:absolute;pointer-events:none;left:0;top:-" +
      rise +
      "px;width:" +
      width +
      "px;height:" +
      height +
      "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const boxes = images.map((img) => {
      const r = img.getBoundingClientRect();
      const cell = img.closest("[data-pm-cell]")?.getBoundingClientRect();
      const hit = cell
        ? {
            x: cell.left - area.left,
            y: cell.top - area.top + rise,
            w: cell.width,
            h: cell.height,
          }
        : null;
      return {
        x: r.left - area.left,
        y: r.top - area.top + rise,
        hit,
        contain: img.dataset.pmFit === "contain",
        w: r.width,
        h: r.height,
      };
    });
    Object.assign(scene, { width, height, boxes, rise, ratio });
    if (redraw) {
      draw();
      cloud.grip?.previous?.set(cloud.centers);
    }
  }
  function draw() {
    if (abort.signal.aborted) return;
    if (lost) return;
    syncLabels();
    if (!scene.width) return;
    try {
      if (ctx.isContextLost?.() === true) {
        fallback();
        return;
      }
      render(ctx, scene);
      if ((!painted || canvas.hidden) && ctx.isContextLost?.() === true) {
        fallback();
        return;
      }
    } catch (error) {
      if (!painted && !mounted) throw error;
      fallback(true);
      console.warn("PhiMotion rendering unavailable", error);
      return;
    }
    if (!painted || canvas.hidden) {
      painted = true;
      root.classList.add("pm-active");
      root.classList.remove("pm-lost");
      canvas.hidden = false;
    }
    root.classList.toggle?.(
      "pm-cloud",
      interactive && cloud.centers.some(Number.isFinite),
    );
    if (scene.brush?.released && scene.delta > 0) scene.brush = null;
    if (scene.brush) {
      scene.brush.startX = scene.brush.x;
      scene.brush.startY = scene.brush.y;
    }
    // Resize and control redraws cannot integrate a previous frame twice.
    scene.delta = 0;
  }
  function emit() {
    try {
      onState(state, quality.autoplaySuspended);
    } catch (error) {
      // Report a faulty host once without stopping the animation.
      onState = () => {};
      if (typeof globalThis.reportError === "function")
        globalThis.reportError(error);
      else console.error(error);
    }
  }
  const frames = createFrameLoop(
    step,
    () => !lost && visible && !document.hidden && !abort.signal.aborted,
  );
  const { wake } = frames;
  let autoplayTimer;
  function clearDelay() {
    clearTimeout(autoplayTimer);
    autoplayTimer = null;
  }
  function set(value) {
    clearDelay();
    state = value;
    emit();
    wake();
  }
  function stop() {
    cancel();
    settle = 0;
    reset();
    quality.clear();
    set("stopped");
    draw();
  }
  function play() {
    if (gesture?.grabbing) lockLayout(cloud.grip);
    resumeNeighbours();
    idle = scene.clock;
    clearTap();
    if (state === "stopped") reset();
    set("playing");
  }
  function pause() {
    if (state === "paused") return;
    quality.clear();
    clearTap();
    manualPlay = false;
    settle = 0;
    set("paused");
  }
  function reverse() {
    if (rewind) return;
    if (gesture?.grabbing) cancel();
    resumeNeighbours();
    rewind = {
      elapsed: 0,
      phase: scene.phase,
      progress: motion.progress.slice(),
      start: scene.reverse,
      egg: scene.egg.strength,
    };
    wake();
  }
  function release() {
    if (!rewind) return;
    // Playback commands received during rewind remain authoritative.
    rewind = null;
    if (scene.reverse >= 1) parkVisible();
    if (state !== "playing") manualPlay = false;
    set(state);
  }
  function step(now) {
    if (autoplayTimer && !gesture && !rewind) {
      draw();
      last = null;
      return;
    }
    const ms = last === null ? 0 : now - last;
    last = now;
    const wasSuspended = quality.autoplaySuspended;
    if (startupFrames > 0) startupFrames--;
    // Redrawing a paused cloud must preserve the original faces and resolution.
    else if (
      ms > 0 &&
      (!scene.base || state === "playing") &&
      (state === "playing" || manualPlay || rewind)
    )
      quality.sample(ms);
    const changed = scene.detail !== quality.level;
    scene.detail = quality.level;
    const blocked = quality.autoplaySuspended;
    if (blocked !== wasSuspended) emit();
    // A user gesture always takes precedence. Only the unattended loop may
    // park at rest. Keep sampling rAF so recovery never needs a retry timer.
    if (
      blocked &&
      scene.mode === "auto" &&
      !gesture &&
      !cloud.owned.size &&
      !rewind &&
      state === "playing"
    ) {
      if (!wasSuspended || scene.phase || changed) {
        parkVisible();
        if (!wasSuspended && quality.commitResolution(pixelCeiling)) measure(false);
        draw();
      }
      wake();
      return;
    }
    stable += ms;
    scene.delta =
      state === "paused" &&
      !manualPlay &&
      !gesture &&
      settle <= 0 &&
      !scene.brush &&
      !cloud.grip &&
      !cloud.owned.size &&
      !rewind
        ? 0
        : Math.min(100, ms);
    const dt = scene.delta;
    settle -= Math.min(100, ms);
    cloud.tick(dt);
    const transport =
      gesture?.grabbing && cloud.grip?.active && !rewind ? cloud.grip : null;

    if (rewind) {
      rewind.elapsed += dt;
      const f = clamp(rewind.elapsed / config.reverseMs);
      scene.reverse = rewind.start + (1 - rewind.start) * f;
      // Stay on the visible half of the swap, even for frozen neighbours.
      const goal = rewind.phase > 0.5 ? 1 : 0;
      scene.phase = rewind.phase + (goal - rewind.phase) * f;
      if (scene.base) scene.base.phase = scene.phase;
      scene.egg.strength = rewind.egg * (1 - f);
      motion.progress.set(rewind.progress.map((v) => v * (1 - f)));
    } else if (
      (!gesture?.grabbing || (transport && scene.mode === "manual")) &&
      !(scene.mode === "auto" && cloud.owned.size) &&
      (state === "playing" || (scene.mode === "manual" && manualPlay))
    ) {
      // A grip locks the layout. Only explicit pause parks unrelated returns.
      if (state === "paused" && scene.base?.returnStart != null)
        scene.base.returnStart += dt;
      scene.clock += dt;
      if (scene.reverse)
        scene.reverse = Math.max(0, scene.reverse - dt / config.reverseMs);
      if (scene.mode === "auto") {
        scene.phase += dt / (config.durationMs * 2);
        if (scene.phase >= 1) {
          scene.phase -= 1;
          acceptIncoming();
          scene.order = scene.next;
          cycle++;
          if (!gesture && !cloud.grip && !cloud.owned.size &&
              quality.commitResolution(pixelCeiling)) measure(false);
          shuffle();
        }
      } else {
        motion.tick(dt);
        motion.progress.forEach((v, i) => {
          if (!v && motion.rate[i] < 0) {
            idle = scene.clock;
            motion.rate[i] = 0;
            scene.origins[i] = {
              x: 0.5,
              y: 0.5,
              energy: 1,
              finished: scene.clock,
            };
          }
        });
        // Count quiet time only after the last visible return.
        if (
          gesture ||
          motion.active >= 0 ||
          motion.progress.some(Boolean) ||
          scene.base ||
          cloud.grip ||
          cloud.owned.size
        )
          idle = scene.clock;
        else if (state === "playing" && scene.clock - idle >= config.idleMs)
          reset(true);
      }
      const egg = scene.egg;
      if (egg.level) {
        const t = (scene.clock - egg.start) / egg.duration;
        egg.strength =
          config.rewardStrength * smooth(clamp(Math.min(t * 4, (1 - t) * 4)));
        if (t >= 1 || (motion.active < 0 && !motion.progress.some(Boolean))) {
          if (egg.level >= 8)
            cooldown = performance.now() + config.rewardCooldownMs;
          egg.strength = egg.level = 0;
          egg.ids.clear();
        }
      }
    }
    const base = scene.base;
    const settling =
      state === "playing" &&
      base?.returnStart != null &&
      scene.clock - base.returnStart < config.returnMs;
    if (state === "playing" && base?.returnStart != null && !settling) {
      finishBase();
    }
    const local =
      manualPlay &&
      scene.mode === "manual" &&
      (motion.active >= 0 ||
        settling ||
        motion.progress.some(Boolean) ||
        // Let the last local brightness pulse fade before parking in pause.
        (state === "paused" &&
          scene.detail < 2 &&
          scene.origins.some((o) => scene.clock - o.finished < 377)) ||
        scene.egg.level ||
        gesture);
    // Keep completed local icons assembled until playback actually resumes.
    if (state !== "playing" && !local) manualPlay = false;
    draw();
    if (transport && config.cloudInteraction.enabled)
      updateImpacts(transport, dt);
    if (
      gesture?.waiting &&
      !gesture.drag &&
      !gesture.grabbing &&
      !gesture.selection
    )
      intercept(true);
    const running = rewind
      ? scene.reverse < 1
      : (state === "playing" && (count > 1 || scene.mode !== "auto")) || local;
    if (
      running ||
      cloud.owned.size ||
      settle > 0 ||
      gesture?.drag ||
      gesture?.grabbing
    )
      wake();
    else last = null;
  }
  function slotAt(pt) {
    return (
      scene.boxes?.findIndex((box) => {
        const b = box.hit ?? box;
        return (
          pt.x >= b.x && pt.x < b.x + b.w && pt.y >= b.y && pt.y < b.y + b.h
        );
      }) ?? -1
    );
  }
  function clearPress() {
    scene.pressed = -1;
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, time: e.timeStamp };
  }
  // A short crossing may start and finish between two animation frames.
  function finishContact(id = motion.active) {
    if (id < 0) return config.returnMs;
    const origin = scene.origins[id];
    const duration = brake(origin, motion.progress[id], scene.clock, config);
    motion.progress[id] = Math.max(motion.progress[id], 0.04);
    return duration + origin.settleMs;
  }
  function sweep(crossed, from, to) {
    // Reconstruct relative contact times only within a coalesced segment.
    const ms = Math.min(100, Math.max(0, to.time - from.time || 0));
    for (const pt of crossed) {
      pt.wave = ((pt.t - 1) * ms) / 100;
      drag(pt);
    }
  }
  function startContact(id, pt, b) {
    const origin = scene.origins[id];
    const returning = origin.launch != null;
    const startAt = returning
      ? sweepProgress(origin, scene.clock, config.returnMs, config.coastMs)
      : motion.progress[id];
    const keepPose = returning || startAt > 0;
    scene.origins[id] = {
      x: keepPose ? origin.x : clamp((pt.x - b.x) / b.w),
      y: keepPose ? origin.y : clamp((pt.y - b.y) / b.h),
      energy: keepPose ? origin.energy : 1.08,
      dragRate: motion.rate[id],
      startAt,
      delay: origin.delay,
      bridge: origin.bridge,
      tiles: origin.tiles,
      resume:
        returning && origin.settleMs != null
          ? Float64Array.from({ length: 25 }, (_, rank) =>
              fragmentPhase(origin, startAt, rank, scene.clock, config),
            )
          : null,
      ranks: keepPose ? origin.ranks : null,
      wave: keepPose ? origin.wave : (pt.wave ?? 0),
      finished: -500,
    };
    motion.progress[id] = 0;
  }
  function releaseImpact(g, id) {
    const duration = finishContact(id);
    motion.rate[id] = -motion.progress[id] / duration;
    manualPlay = true;
    g.active.delete(id);
  }
  function updateImpacts(g, dt) {
    const settings = config.cloudInteraction;
    const enabled = free
      ? settings.duringFreePlay
      : state === "playing"
        ? settings.duringPlayback
        : state === "paused" && settings.duringPause;
    if (!enabled && !g.active.size) {
      g.previous.set(cloud.centers);
      return;
    }
    const hits = cloud.contacts();
    // Bridge small gaps between orbiting fragments without repeated impulses.
    for (const [id, gap] of g.active) {
      if (!enabled || (!hits.has(id) && gap + dt >= 96)) releaseImpact(g, id);
      else g.active.set(id, hits.has(id) ? 0 : gap + dt);
    }
    if (!enabled) return;
    // Give each crossing a short impulse, even across several slots in one frame.
    for (const [id, pt] of [...hits].sort((a, b) => a[1].t - b[1].t)) {
      if (g.active.has(id)) continue;
      if (g.active.size >= settings.maxAffectedIcons) {
        for (const active of g.active.keys())
          if (!g.overlap.has(active)) {
            releaseImpact(g, active);
            break;
          }
        if (g.active.size >= settings.maxAffectedIcons) continue;
      }
      beginLocalPlay();
      adopt(id);
      manualPlay = true;
      motion.rate[id] = config.dragRate / config.durationMs;
      startContact(id, pt, g.surfaces[id]);
      g.active.set(id, 0);
      if (!g.overlap.has(id)) releaseImpact(g, id);
    }
  }
  function drag(pt) {
    if (autoplayTimer) clearDelay();
    beginLocalPlay();
    scene.pointer = pt;
    manualPlay = true;
    const slot = slotAt(pt);
    const id = scene.order.indexOf(slot);
    if (motion.active === id) return;
    if (id >= 0) adopt(id);
    motion.enter(id, true, finishContact());
    scene.trailId = -1;
    scene.active = id;
    if (id < 0) return;
    startContact(id, pt, scene.boxes[slot]);
    const now = performance.now();
    hits.set(id, now);
    // A small screen can reach the same levels by crossing the row repeatedly.
    while (sequence.length && now - sequence[0].at > 8000) sequence.shift();
    if (sequence.at(-1)?.id !== id) sequence.push({ id, at: now });
    if (sequence.length > 13) sequence.shift();
    let n = level(hits, now);
    if (
      free &&
      count < 13 &&
      new Set(sequence.map((item) => item.id)).size === count
    ) {
      if (sequence.length >= 13) n = 13;
      else if (sequence.filter((item) => now - item.at < 5000).length >= 8)
        n = Math.max(n, 8);
    }
    n = rewardLevel(n, free, now, cooldown);
    if (n > scene.egg.level)
      scene.egg = {
        level: n,
        start: scene.clock,
        strength: 0,
        duration: { 3: 610, 5: 987, 8: 4181, 13: 5000 }[n],
        ids: new Set(
          free && n >= 8 ? sequence.map((item) => item.id) : hits.keys(),
        ),
      };
  }
  function singleTap(g) {
    const pt = g.first;
    if (g.slot < 0) {
      if (g.inCloud) {
        cloud.pulse(pt);
        settle = 1250;
        wake();
      }
      return;
    }
    beginLocalPlay();
    let id = scene.order.indexOf(g.slot);
    if (id < 0) return;
    const origin = scene.origins[id];
    const returning = origin.clicked && origin.landing > scene.clock;
    // A hover may precede the very first click. Only deliberate taps toggle.
    drag(pt);
    id = motion.active;
    if (id < 0) return;
    motion.enter(-1);
    scene.active = -1;
    scene.pointer = null;
    const o = scene.origins[id];
    const from = dragProgress(o, motion.progress[id]);
    const riseMs = returning ? 0 : Math.max(180, config.tapRiseMs * (1 - from));
    Object.assign(o, {
      clicked: true,
      launch: scene.clock,
      launchFrom: from,
      peak: returning ? from : Math.max(from, 0.9348),
      riseMs: riseMs || 1,
      landing: scene.clock + riseMs,
    });
    motion.progress[id] = 0.04;
    planReturn(o, config);
    motion.rate[id] = -0.04 / (o.settleMs + riseMs);
    if (!returning) cloud.pulse(pt);
    idle = scene.clock;
    wake();
  }
  function clearTap() {
    clearTimeout(tap);
    tap = pendingTap = null;
  }
  function commitTap() {
    const g = pendingTap;
    clearTap();
    if (g) singleTap(g);
  }
  function grab(pt, selection) {
    cloud.reserved = null;
    cloud.begin(pt, gesture.touch, free, selection);
    gesture.grabbing = true;
    const g = cloud.grip;
    if (state === "playing") lockLayout(g);
  }
  function lockLayout(g) {
    if (g?.surfaces && g.members.size && scene.mode === "auto")
      beginLocalPlay();
  }
  function intercept(swept) {
    const g = gesture;
    const selection = cloud.intercept(g.pt, g.touch, swept);
    if (!selection) return;
    g.selection = selection;
    g.slot = -1;
    g.inCloud = true;
    clearPress();
    // Keep a touch provisional while native vertical scrolling can win.
    if (
      g.touch &&
      !g.long &&
      getComputedStyle(root).touchAction.includes("pan-y")
    ) {
      cloud.reserved = new Set(selection.map(({ id }) => id));
      return;
    }
    clearTimeout(hold);
    g.drag = true;
    grab(g.pt, selection);
  }
  function cancel() {
    cloud.reserved = null;
    guardedSlot = -1;
    if (cloud.grip?.release === null) {
      const g = cloud.grip;
      if (g.active) for (const id of g.active.keys()) releaseImpact(g, id);
      if (state === "playing") lockLayout(g);
      if (free && state === "paused" && g.members.size) {
        beginLocalPlay();
        for (const cell of g.members.keys()) {
          const id = Math.floor(cell / 25);
          if (!scene.base || scene.base.touched.has(id)) continue;
          adopt(id);
          motion.rate[id] = -motion.progress[id] / config.returnMs;
          manualPlay = true;
        }
      }
      cloud.release();
    }
    clearTap();
    clearTimeout(hold);
    clearPress();
    gesture = null;
    outside = null;
    hoverPoint = null;
    scene.pointer = null;
    motion.enter(-1, false, finishContact());
    scene.active = -1;
    idle = scene.clock;
    settle = Math.max(
      settle,
      cloud.grip || cloud.owned.size ? config.throwMs + 1250 : 610,
    );
    release();
    wake();
  }
  function setInteractive(value) {
    if (typeof value !== "boolean") throw new TypeError("interactive");
    if (interactive === value || abort.signal.aborted) return;
    interactive = value;
    if (!value) {
      clearBrush();
      const id = gesture?.id;
      if (gesture || hoverPoint || outside || tap) cancel();
      if (!cloud.owned.size) cloud.clear();
      scene.offsets.fill(0);
      if (id != null && root.hasPointerCapture?.(id))
        root.releasePointerCapture(id);
      // Cancel the gesture, not the frozen neighbours or their clocks.
      draw();
    }
  }
  // Touch input can remain implicitly captured by its original target.
  // Observe only the primary contact, without taking clicks or scroll from it.
  function observeOutside(type, fn) {
    document.addEventListener(type, fn, {
      capture: true,
      passive: true,
      signal: abort.signal,
    });
  }
  function park() {
    frames.park();
    last = null;
  }
  function clearBrush() {
    if (!scene.brush) return;
    scene.brush = null;
    settle = Math.max(settle, 1250);
    wake();
  }
  let size,
    observer,
    mounted = false;
  // One recovery in a rolling 30s window. Never recreate the host or its SVGs.
  function fallback(permanent = false) {
    if (lost || abort.signal.aborted) return;
    const now = performance.now();
    disabled = permanent || now - previousLoss < recoveryWindowMs;
    previousLoss = now;
    lost = true;
    park();
    const id = gesture?.id;
    cancel();
    if (id != null && root.hasPointerCapture?.(id))
      root.releasePointerCapture(id);
    scene.brush = null;
    parkVisible();
    releaseSurfaces(scene);
    restoreLabels();
    root.classList.remove("pm-cloud");
    root.classList.add("pm-lost");
    canvas.hidden = true;
  }
  function dispose() {
    if (abort.signal.aborted) return;
    frames.dispose();
    abort.abort();
    clearDelay();
    park();
    clearTimeout(tap);
    clearTimeout(hold);
    size?.disconnect();
    observer?.disconnect();
    releaseSurfaces(scene);
    canvas.width = 0;
    canvas.remove();
    restoreLabels();
    root.classList.remove("pm-active", "pm-cloud", "pm-lost");
  }
  try {
    size = new ResizeObserver(() => measure());
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
    observeOutside("pointerdown", (e) => {
      if (
        lost ||
        !interactive ||
        !visible ||
        !scene.width ||
        gesture ||
        outside ||
        !e.isPrimary ||
        e.button !== 0 ||
        e
          .composedPath()
          .some((el) => el === root || el.classList?.contains("pm-active"))
      )
        return;
      const pt = point(e);
      outside = {
        id: e.pointerId,
        startEvent: e,
        pt,
        first: pt,
        entered: false,
        pan:
          e.pointerType === "touch" &&
          getComputedStyle(root).touchAction.includes("pan-y"),
      };
    });
    function verticalPan(start, end) {
      const dx = Math.abs(end.x - start.x),
        dy = Math.abs(end.y - start.y);
      return dy >= dx && Math.hypot(dx, dy) >= config.tolerancePx;
    }
    function claimedElsewhere() {
      return (
        outside && !outside.entered && claimedStarts.has(outside.startEvent)
      );
    }
    function followOutside(e) {
      if (!outside || outside.id !== e.pointerId || claimedElsewhere()) return;
      const pt = point(e);
      const from = outside.pt;
      if (!outside.entered && outside.pan && verticalPan(outside.first, pt)) {
        outside = null;
        clearBrush();
        return;
      }
      const crossed = crossedIcons(scene.boxes, from, pt);
      outside.pt = pt;
      if (!crossed.length && slotAt(pt) < 0 && motion.active < 0) return;
      if (!outside.entered) {
        claimedStarts.add(outside.startEvent);
        outside.entered = true;
        hits.clear();
        hoverPoint = null;
      }
      sweep(crossed, from, pt);
      drag(pt);
      wake();
    }
    // The cloud extends above the list. Observe it without capturing page input.
    observeOutside("pointermove", (e) => {
      if (
        !lost &&
        interactive &&
        visible &&
        e.isPrimary &&
        scene.width &&
        (!e.buttons || gesture || outside) &&
        !claimedElsewhere() &&
        (!gesture || gesture.id === e.pointerId)
      ) {
        const pt = point(e);
        if (
          pt.x >= 0 &&
          pt.x <= scene.width &&
          pt.y >= 0 &&
          pt.y <= scene.height &&
          // A first contact seeds the brush for fragments about to detach.
          (scene.brush ||
            slotAt(pt) >= 0 ||
            cloud.centers.some(Number.isFinite))
        ) {
          const previous =
            scene.brush?.id === e.pointerId && !scene.brush.released
              ? scene.brush
              : outside?.id === e.pointerId
                ? { startX: outside.pt.x, startY: outside.pt.y }
                : null;
          scene.brush = {
            ...pt,
            id: e.pointerId,
            startX: previous?.startX ?? pt.x,
            startY: previous?.startY ?? pt.y,
            radius:
              e.pointerType === "touch"
                ? config.touchRepelRadius
                : config.repelRadius,
          };
          settle = Math.max(settle, 180);
          wake();
        } else clearBrush();
      }
      if (outside?.id !== e.pointerId) return;
      if (e.pointerType === "mouse" && !(e.buttons & 1)) return endOutside(e);
      for (const sample of e.getCoalescedEvents?.() ?? [])
        followOutside(sample);
      followOutside(e);
    });
    function endOutside(e) {
      if (scene.brush?.id === e.pointerId) {
        if (e.type === "pointerup") {
          scene.brush.released = true;
          settle = Math.max(settle, 1250);
          wake();
        } else clearBrush();
      }
      if (outside?.id !== e.pointerId) return;
      if (e.type === "pointerup") followOutside(e);
      if (outside?.entered) cancel();
      outside = null;
    }
    observeOutside("scroll", clearBrush);
    observeOutside("pointerup", endOutside);
    observeOutside("pointercancel", endOutside);
    listen(root, "pointerdown", (e) => {
      if (
        lost ||
        !interactive ||
        gesture ||
        outside ||
        e.button !== 0 ||
        !e.isPrimary
      )
        return;
      guardedSlot = -1;
      if (hoverPoint && motion.active >= 0) cancel();
      hoverPoint = null;
      const pt = point(e);
      const candidate = slotAt(pt);
      const direct =
        candidate >= 0 &&
        !scene.origins[scene.order.indexOf(candidate)]?.clicked &&
        cloud.hit(pt);
      const slot = direct ? -1 : candidate;
      const touch = e.pointerType === "touch";
      const inCloud =
        slot < 0 &&
        cloud.hit(pt, touch ? config.touchGrabRadius : config.grabRadius);
      const second =
        !!pendingTap &&
        pendingTap.slot === slot &&
        pendingTap.touch === touch &&
        Math.hypot(pt.x - pendingTap.first.x, pt.y - pendingTap.first.y) <
          (touch ? 32 : 18);
      if (tap && !second) commitTap();
      clearTap();
      scene.pressed = slot;
      gesture = {
        id: e.pointerId,
        second,
        slot,
        touch,
        inCloud,
        direct,
        pt,
        first: pt,
        start: e.timeStamp,
        turn: 0,
      };
      root.setPointerCapture(e.pointerId);
      gesture.waiting =
        slot < 0 &&
        config.fragmentReturn.enabled &&
        config.fragmentReturn.interception &&
        cloud.owned.size > 0;
      intercept(false);
      if (gesture.grabbing) {
        wake();
        return;
      }
      hold = setTimeout(() => {
        clearPress();
        gesture.long = true;
        if (
          gesture.waiting &&
          !gesture.selection &&
          !cloud
            .near(pt, touch ? config.touchGrabRadius : config.grabRadius)
            .some(({ id }) => !cloud.owned.has(id))
        )
          return;
        if (gesture.inCloud) {
          grab(pt, gesture.selection);
          wake();
        } else if (slot >= 0) reverse();
      }, config.holdMs);
      wake();
    });

    function move(e) {
      const g = gesture;
      if (!g && e.pointerType === "mouse" && !e.buttons && e.isPrimary) {
        const pt = point(e);
        const slot = slotAt(pt);
        // Protect only uninterrupted presence on the clicked target.
        if (guardedSlot >= 0 && slot === guardedSlot) return;
        guardedSlot = -1;
        if (pendingTap && !pendingTap.touch && pendingTap.slot !== slot)
          commitTap();
        if (hoverPoint) {
          sweep(crossedIcons(scene.boxes, hoverPoint, pt), hoverPoint, pt);
        } else hits.clear();
        hoverPoint = pt;
        if (slotAt(pt) >= 0 || motion.active >= 0) {
          drag(pt);
          wake();
        }
        return;
      }
      if (!g || e.pointerId !== g.id) return;
      const pt = point(e),
        dx = pt.x - g.pt.x,
        dy = pt.y - g.pt.y;
      if (!dx && !dy) return;
      if (!g.drag) {
        const totalX = Math.abs(pt.x - g.first.x),
          totalY = Math.abs(pt.y - g.first.y);
        if (Math.hypot(totalX, totalY) < config.tolerancePx) return;
        clearTimeout(hold);
        if (
          getComputedStyle(root).touchAction.includes("pan-y") &&
          e.pointerType === "touch" &&
          !g.long &&
          (!g.inCloud || e.timeStamp - g.start < config.dragMs) &&
          verticalPan(g.first, pt)
        ) {
          cancel();
          return;
        }
        if (g.long) {
          release();
          g.long = false;
        }
        clearPress();
        g.drag = true;
        hits.clear();
        if ((!g.touch || g.direct || g.selection) && g.inCloud && !g.grabbing) {
          grab(g.first, g.selection);
        }
        if (g.slot >= 0) drag(g.first);
      }
      updateTurn(g, pt);
      if (!g.grabbing) {
        pt.spin = cloud.spin(g.turn);
        sweep(crossedIcons(scene.boxes, g.pt, pt), g.pt, pt);
        const slot = slotAt(pt);
        if (slot >= 0 || motion.active >= 0) drag(pt);
        if (
          !g.touch &&
          g.slot < 0 &&
          pt.y < scene.rise &&
          slot < 0 &&
          cloud.hit(pt, config.grabRadius)
        )
          grab(pt);
      }
      if (g.grabbing) cloud.move(pt, g.turn);
      g.pt = pt;
      wake();
    }
    listen(root, "pointerleave", (e) => {
      if (interactive && !gesture && hoverPoint && e.pointerType === "mouse") {
        move(e);
        cancel();
      }
    });
    listen(root, "pointermove", (e) => {
      if (lost || !interactive || outside) return;
      for (const sample of e.getCoalescedEvents?.() ?? []) move(sample);
      move(e);
    });
    listen(root, "pointerup", (e) => {
      if (e.isPrimary) clearPress();
      const g = gesture;
      if (!g || g.id !== e.pointerId) return;
      // Some devices report the final part of the path only on release.
      move(e);
      if (!gesture) return;
      clearTimeout(hold);
      gesture = null;
      if (g.drag || g.long || g.selection) {
        cancel();
        return;
      }
      if (g.second) {
        state === "playing" ? pause() : play();
      } else if (g.slot >= 0 || g.inCloud) {
        pendingTap = g;
        if (!g.touch && g.slot >= 0) {
          guardedSlot = g.slot;
          hoverPoint = g.first;
        }
        tap = setTimeout(commitTap, config.doubleMs);
      }
      wake();
    });
    listen(root, "pointercancel", (e) => {
      if (e.isPrimary) clearPress();
      if (gesture?.id === e.pointerId) cancel();
    });
    listen(root, "lostpointercapture", (e) => {
      if (e.isPrimary) clearPress();
      if (gesture?.id === e.pointerId) cancel();
    });
    function cancelInput() {
      clearBrush();
      if (gesture || hoverPoint || outside || tap) cancel();
    }
    listen(window, "blur", cancelInput);
    listen(root, "dragstart", (e) => {
      if (!lost && interactive) e.preventDefault();
    });
    listen(root, "contextmenu", (e) => {
      if (gesture) e.preventDefault();
    });

    function visibility() {
      park();
      quality.clear();
      if (!visible || document.hidden) {
        clearBrush();
        cancel();
      } else wake();
    }
    listen(document, "visibilitychange", visibility);

    if (canvas.addEventListener) {
      listen(canvas, "contextlost", () => fallback());
      listen(canvas, "contextrestored", () => {
        if (!lost || disabled || abort.signal.aborted) return;
        lost = false;
        quality.clear();
        measure();
        wake();
      });
    }
    canvas.hidden = true;
    root.append(canvas);
    measure();
    mounted = true;
    size.observe(root);
    observer.observe(root);
    if (config.autoplayDelayMs)
      autoplayTimer = setTimeout(() => {
        autoplayTimer = null;
        wake();
      }, config.autoplayDelayMs);
    wake();
  } catch (error) {
    dispose();
    throw error;
  }
  return publicHandle({
    play,
    pause,
    stop,
    reverse,
    release,
    getState: () => state,
    getDisplayOrder: () => displaySources.slice(),
    setInteractive,
    setFreePlay(value) {
      if (typeof value !== "boolean") throw new TypeError("freePlay");
      free = value;
      sequence.length = 0;
      if (cloud.grip) cloud.grip.free = value;
    },
    isInteractive: () => interactive,
    getPerformance: () => quality.snapshot(),
    destroy() {
      try {
        if (gesture && root.hasPointerCapture?.(gesture.id))
          root.releasePointerCapture(gesture.id);
      } finally {
        dispose();
      }
    },
  });
}
