// SPDX-License-Identifier: MPL-2.0
import {
  RenderQualityProfiles,
  MarklhorPreset,
  clamp,
  smooth,
  random,
  streamPhase,
  explosion,
  flightDistance,
} from "./domain.js";
import { createFrameLoop } from "./lifecycle.js";
import { createPerformanceController } from "./performance.js";

const occupied = new WeakSet();
const defaults = {
  attraction: "line",
  targetX: 0.5,
  bandRatio: 0.18,
  spread: 49,
  maxActive: 280,
  restMs: 155,
  settleMs: 210,
};
const limits = {
  targetX: [0, 1],
  bandRatio: [0.08, 0.3],
  spread: [0, 100],
  maxActive: [1, 400],
  restMs: [50, 400],
  settleMs: [50, 500],
};
export function surfaceOptions(input = {}) {
  if (
    !input ||
    typeof input !== "object" ||
    ![null, Object.prototype].includes(Object.getPrototypeOf(input))
  )
    throw new TypeError("surface options");
  const result = { ...defaults };
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(defaults, key)) throw new TypeError(key);
    if (key === "attraction") {
      if (value !== "line" && value !== "point") throw new TypeError(key);
    } else {
      const [low, high] = limits[key];
      if (
        !Number.isFinite(value) ||
        value < low ||
        value > high ||
        (key === "maxActive" && !Number.isInteger(value))
      )
        throw new RangeError(key);
    }
    result[key] = value;
  }
  return Object.freeze(result);
}

// The same source cell follows the same path in either scroll direction.
export function surfacePose(c, id, seed, age, x, y, width, bottom, mobile) {
  const index = id + seed;
  const u = streamPhase(
    clamp(age),
    Math.floor(random(index + 12) * 25),
    0,
    MarklhorPreset,
  );
  const [, dx, dy, spin] = explosion(id % 25, u, 1, seed + Math.floor(id / 25));
  const travel = flightDistance(u, MarklhorPreset);
  const spread = c.spread * (mobile ? 0.79 : 1);
  const end =
    c.attraction === "line"
      ? x + (random(index + 3) - 0.5) * spread * 0.8
      : width * c.targetX;
  return {
    u,
    spin,
    travel,
    x: x + (end - x) * travel + spread * (dx + 0.16 * Math.sin(Math.PI * u)),
    y: y + (bottom - y) * travel + dy * spread * 0.72,
  };
}

const palette = ["#ff8938", "#59baff", "#bacbdd"];

// Use decoded, local images only. No serialization or pixel reads.
// Supports centered cover, contain and fill on borderless images.
function texture(card) {
  const img = card.querySelector("img");
  if (!img?.naturalWidth || !img.naturalHeight || !img.complete) return;
  const url = new URL(img.currentSrc || img.src, document.baseURI);
  if (
    url.protocol !== "data:" &&
    !(url.origin === location.origin && /^https?:$/.test(url.protocol))
  )
    return;
  const box = img.getBoundingClientRect(),
    css = getComputedStyle(img);
  if (!box.width || !box.height || css.objectPosition !== "50% 50%") return;
  let sx = box.width / img.naturalWidth,
    sy = box.height / img.naturalHeight;
  if (css.objectFit === "cover") sx = sy = Math.max(sx, sy);
  else if (css.objectFit === "contain") sx = sy = Math.min(sx, sy);
  else if (css.objectFit !== "fill") return;
  return {
    img,
    box,
    sx,
    sy,
    ox: box.left + (box.width - img.naturalWidth * sx) / 2,
    oy: box.top + (box.height - img.naturalHeight * sy) / 2,
  };
}

// Project three visible faces. The front starts as a flat patch of the source.
function paint(g, p, x, y, step, size, color, photo, detail, opacity) {
  const turn = smooth(clamp(p.u / 0.32)),
    mix = smooth(clamp((p.u - 0.025) / 0.32));
  const side = size * (1 - 0.28 * p.travel);
  const a = turn * (0.52 + 0.28 * Math.sin(p.spin)),
    b = turn * (0.32 + 0.16 * Math.cos(p.spin));
  const w = 1 - 0.55 * a;
  g.save();
  g.globalAlpha = opacity;
  g.translate(p.x, p.y);
  g.rotate(p.spin * 0.6);
  g.scale(side, side);
  g.translate(-0.5 * (w + a), -0.5 * (1 - b));
  g.fillStyle = color;
  if (detail < 3 && turn > 0) {
    for (const top of [true, false]) {
      g.save();
      if (top) g.transform(w, 0, -a, b, a, -b);
      else g.transform(a, -b, 0, 1, w, 0);
      g.fillRect(0, 0, 1, 1);
      g.fillStyle = top ? "#ffffff66" : "#00000054";
      g.fillRect(0, 0, 1, 1);
      g.restore();
    }
  }
  const fw = detail < 3 ? w : 1;
  if (
    photo &&
    mix < 1 &&
    x >= photo.box.left &&
    x < photo.box.right &&
    y >= photo.box.top &&
    y < photo.box.bottom
  ) {
    g.drawImage(
      photo.img,
      (x - step / 2 - photo.ox) / photo.sx,
      (y - step / 2 - photo.oy) / photo.sy,
      step / photo.sx,
      step / photo.sy,
      0,
      0,
      fw,
      1,
    );
    g.globalAlpha = opacity * mix;
  }
  g.fillRect(0, 0, fw, 1);
  if (detail < 2 && turn) {
    g.lineWidth = 0.043;
    g.strokeStyle = "#ffffff55";
    g.strokeRect(0, 0, fw, 1);
  }
  g.restore();
}

function drawCard(g, entry, c, view, quota) {
  const { box, seed, primary, photo } = entry;
  const { cut, width, height, band, amplitude, small, detail } = view;
  const columns = Math.max(
    1,
    Math.min(quota, Math.round(box.width / (small ? 14 : 16))),
  );
  const step = box.width / columns;
  const edge = (i) =>
    cut + amplitude * Math.min(15, step) * (random(i + seed) - 0.5) * 1.1;
  let mask = "0 0,100% 0";
  for (let i = columns - 1; i >= 0; i--) {
    const y = Math.max(0, edge(i) - box.top);
    mask +=
      "," + (i + 1) * step + "px " + y + "px," + i * step + "px " + y + "px";
  }
  const rows = small ? 6 : 8;
  const cell = Math.max(step, (band + step * 1.6) / Math.max(1, rows - 1));
  let count = 0;
  const first = Math.max(0, Math.floor((cut - box.top - step) / cell));
  const end = Math.min(box.height, height - box.top);
  for (let row = first; row * cell < end && count < quota; row++) {
    for (let i = 0; i < columns && count < quota; i++) {
      const id = row * columns + i,
        index = id + seed;
      if (random(index + 71) > Math.min(1, quota / (columns * (rows - 1))))
        continue;
      const y = box.top + (row + 0.12 + random(index + 9) * 0.74) * cell;
      const depth = y - edge(i) + step * 0.5;
      if (y >= box.bottom || depth < 0 || depth > band * 0.9) continue;
      const x = box.left + step * (i + 0.5);
      const p = surfacePose(
        c,
        id,
        seed,
        depth / (band * 0.88),
        x,
        y,
        width,
        height + 12,
        small,
      );
      if (p.u >= 1) continue;
      const r = random(index + 21),
        color = palette[r < 0.61 ? primary : r < 0.9 ? 1 - primary : 2];
      const size =
        Math.min(step, 22) *
        (1 - (0.18 + 0.3 * random(index + 2)) * smooth(clamp(p.u / 0.25)));
      paint(
        g,
        p,
        x,
        y,
        step,
        size,
        color,
        photo,
        detail,
        smooth(clamp(amplitude * 1.6)) * smooth(clamp(depth / (step * 0.56))),
      );
      count++;
    }
  }
  // Never conceal HTML before the canvas draw succeeds.
  if (count) {
    if (!entry.masked) {
      entry.clip = entry.card.style.clipPath;
      entry.priority = entry.card.style.getPropertyPriority("clip-path");
    }
    entry.card.style.clipPath = "polygon(" + mask + ")";
    entry.masked = true;
  } else restore(entry);
  return count;
}

function restore(entry) {
  if (entry.masked) {
    entry.card.style.setProperty("clip-path", entry.clip, entry.priority);
    entry.masked = false;
  }
}

// The caller owns the DOM and can destroy this scene independently of image scenes.
export function createSurfaceMotion(elements, settings) {
  let c = surfaceOptions(settings);
  const cards = Array.from(elements);
  if (
    !cards.length ||
    cards.length > 100 ||
    new Set(cards).size !== cards.length
  )
    throw new RangeError("surfaces");
  const entries = cards.map((card, k) => {
    if (
      !(card instanceof HTMLElement) ||
      card.ownerDocument !== document ||
      occupied.has(card) ||
      cards.some((other) => other !== card && card.contains(other))
    )
      throw new TypeError("surface");
    return {
      card,
      seed: (k + 1) * 1009,
      primary: card.dataset.pmTone === "blue" ? 1 : 0,
      masked: false,
    };
  });
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;left:0;bottom:0;pointer-events:none;z-index:2";
  const controller = createPerformanceController();
  const frames = createFrameLoop(frame, () => !destroyed && !paused && !failed);
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const viewport = window.visualViewport;
  let previous = scrollY,
    last = 0,
    level = 0,
    deadline = 0,
    amplitude = 0,
    active = 0,
    failed = false,
    paused = false,
    destroyed = false,
    g;
  function stop() {
    frames.park();
    last = deadline = amplitude = active = 0;
    previous = scrollY;
    for (const entry of entries) {
      entry.photo = null;
      restore(entry);
    }
    canvas.hidden = true;
    // Keep density stable during a gesture. Apply changes only between bursts.
    controller.commitResolution("parked");
    controller.resetMeasurements();
  }
  function fail() {
    failed = true;
    stop();
  }
  function blocked() {
    return (
      destroyed ||
      paused ||
      failed ||
      document.hidden ||
      media.matches ||
      viewport?.scale > 1.01 ||
      window.getSelection()?.isCollapsed === false
    );
  }
  function draw() {
    const width = innerWidth,
      height = innerHeight,
      small = width < 600;
    const band = Math.min(220, Math.max(80, height * c.bandRatio));
    const cut = height - band * amplitude,
      top = Math.floor(height - band - 80);
    const visible = new Set();
    for (const entry of entries) {
      const box = entry.card.getBoundingClientRect();
      if (
        box.width > 0 &&
        box.height > 0 &&
        box.bottom > cut &&
        box.top < height &&
        box.left < width &&
        box.right > 0 &&
        !entry.card.contains(document.activeElement)
      ) {
        entry.box = box;
        entry.photo = texture(entry.card);
        visible.add(entry);
      }
    }
    // Finish layout reads before changing any masks or canvas dimensions.
    for (const entry of entries) {
      if (!visible.has(entry)) {
        entry.photo = null;
        restore(entry);
      }
    }
    active = 0;
    if (!visible.size || !width) {
      canvas.hidden = true;
      return;
    }
    const plan = controller.measure(width, height - top, devicePixelRatio);
    const { effectivePixelRatio: ratio, width: bw, height: bh } = plan;
    level = RenderQualityProfiles.findIndex(p => p.name === plan.quality);
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    if (canvas.style.width !== width + "px") canvas.style.width = width + "px";
    if (canvas.style.height !== height - top + "px")
      canvas.style.height = height - top + "px";
    g.setTransform(ratio, 0, 0, ratio, 0, -top * ratio);
    g.clearRect(0, top, width, height - top);
    const detail = level;
    const budget = Math.max(
      1,
      Math.floor(
        Math.min(c.maxActive, small ? 120 : 400) * (1 - 0.16 * detail),
      ),
    );
    const view = { cut, width, height, band, amplitude, small, detail };
    const quota = Math.floor(budget / visible.size);
    for (const entry of visible) {
      if (quota) active += drawCard(g, entry, c, view, quota);
      else restore(entry);
    }
    canvas.hidden = !active;
  }
  function frame(now) {
    try {
      if (blocked()) return stop();
      if (last) controller.sample(now - last);
      const dt = last ? Math.min(40, now - last) : 16;
      last = now;
      amplitude =
        now < deadline
          ? clamp(amplitude + dt / 95)
          : Math.min(amplitude, clamp(1 - (now - deadline) / c.settleMs));
      if (!amplitude) return stop();
      draw();
      frames.wake();
    } catch {
      fail();
    }
  }
  function scroll() {
    const delta = scrollY - previous;
    previous = scrollY;
    if (!delta) return;
    if (blocked() || Math.abs(delta) > innerHeight * 0.65) return stop();
    deadline = performance.now() + c.restMs;
    frames.wake();
  }
  const on = (root, name, fn) =>
    root?.addEventListener(name, fn, { passive: true, signal: events.signal });
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    events.abort();
    stop();
    frames.dispose();
    controller.dispose();
    canvas.remove();
    canvas.width = canvas.height = 0;
    for (const card of cards) occupied.delete(card);
    cards.length = entries.length = 0;
    g = null;
  }
  try {
    g = canvas.getContext("2d");
    if (!g) throw new Error("Canvas unavailable");
    canvas.hidden = true;
    document.body.append(canvas);
    cards.forEach((card) => occupied.add(card));
    on(window, "scroll", scroll);
    on(window, "resize", stop);
    on(viewport, "resize", stop);
    on(media, "change", stop);
    on(document, "visibilitychange", stop);
    on(document, "selectionchange", stop);
    on(document, "focusin", stop);
    on(window, "beforeprint", stop);
    on(canvas, "contextlost", fail);
    on(canvas, "contextrestored", () => {
      failed = false;
      stop();
    });
  } catch {
    fail();
    destroy();
  }
  return Object.freeze({
    // Keep the frame loop and canvas alive while a host adjusts a control.
    configure(settings) {
      if (!destroyed) c = surfaceOptions(settings);
    },
    pause() {
      if (destroyed) return;
      paused = true;
      stop();
    },
    play() {
      if (destroyed) return;
      paused = false;
      previous = scrollY;
    },
    destroy,
    status() {
      return { active, level, failed, paused, destroyed };
    },
  });
}
