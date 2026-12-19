// SPDX-License-Identifier: MPL-2.0
// Stagger departure and landing, with a single texture handover at halfway.
export function cycleProgress(phase, id, orderedCount = 0) {
  // Keep the original three groups for shuffled scenes. Ordered scenes
  // finish left to right with the last landing before the cycle boundary.
  const delay = orderedCount
    ? (0.1 * id) / Math.max(1, orderedCount - 1)
    : (id % 3) * 0.05;
  return phase <= 0.5
    ? clamp(((phase - delay) * 0.5) / (0.5 - delay))
    : 0.5 + 0.5 * clamp((phase - 0.5) / (1 / 1.12 - 0.5 + delay));
}
export function updateTurn(g, pt) {
  const prev = g.anchor ?? g.first;
  const dx = pt.x - prev.x,
    dy = pt.y - prev.y;
  if (dx * dx + dy * dy < 9) return;
  const angle = Math.atan2(dy, dx);
  if (g.angle !== undefined) {
    const d = angle - g.angle;
    const change = Math.atan2(Math.sin(d), Math.cos(d));
    g.turn = Math.abs(change) > 2 ? 0 : g.turn + change;
  }
  g.angle = angle;
  g.anchor = pt;
}
export function rewardLevel(level, free, now, until) {
  return free && now >= until ? level : Math.min(level, 5);
}
export const golden = Math.PI * (3 - Math.sqrt(5));
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => x * x * (3 - 2 * x);
export const random = (i) => {
  const x = Math.sin(47.133 * i + 19) * 27491;
  return x - Math.floor(x);
};
export const MarklhorTheme = Object.freeze([
  "#e98232",
  "#8dbcf4",
  "#b19be8",
  "#ffab65",
  "#afca91",
  "#e5e8ef",
  "#1c2029",
]);
export const PerformanceDefaults = Object.freeze({
  adaptiveQuality: true,
  targetFps: 60,
  warningFps: 50,
  criticalFps: 25,
  minimumFps: 15,
  downgradeDelayMs: 1000,
  upgradeDelayMs: 3000,
  hysteresisFps: 5,
  prioritizeInteraction: true,
  allowInteractionSuspension: false,
  allowAutoplaySuspension: true,
});

function requireRecord(value) {
  if (
    !value ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
    throw new TypeError("settings");
}
function performanceOptions(overrides, legacy) {
  requireRecord(overrides);
  const p = { ...PerformanceDefaults };
  if (legacy.suspendFps !== undefined) p.warningFps = legacy.suspendFps;
  if (legacy.resumeFps !== undefined)
    p.hysteresisFps = legacy.resumeFps - (overrides.warningFps ?? p.warningFps);
  for (const [key, value] of Object.entries(overrides)) {
    if (!Object.hasOwn(p, key) || typeof value !== typeof p[key])
      throw new TypeError(key);
    if (
      typeof value === "number" &&
      (!Number.isFinite(value) ||
        value <= 0 ||
        value > (key.endsWith("Ms") ? 120000 : 240))
    )
      throw new RangeError(key);
    p[key] = value;
  }
  if (
    p.hysteresisFps <= 0 ||
    p.allowInteractionSuspension ||
    p.minimumFps >= p.criticalFps ||
    p.criticalFps >= p.warningFps ||
    p.warningFps + p.hysteresisFps > p.targetFps
  )
    throw new RangeError("performance thresholds");
  return Object.freeze(p);
}
const cloudDefaults = Object.freeze({
  enabled: false,
  duringPlayback: true,
  duringPause: false,
  duringFreePlay: true,
  maxAffectedIcons: 2,
  contactMode: "visibleCells",
});
function cloudOptions(input = {}) {
  requireRecord(input);
  const c = { ...cloudDefaults };
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(c, key) || typeof value !== typeof c[key])
      throw new TypeError(key);
    c[key] = value;
  }
  if (
    !Number.isInteger(c.maxAffectedIcons) ||
    c.maxAffectedIcons < 1 ||
    c.maxAffectedIcons > 2 ||
    c.contactMode !== "visibleCells"
  )
    throw new RangeError("cloudInteraction");
  return Object.freeze(c);
}
const returnDefaults = Object.freeze({
  enabled: false,
  minDurationMs: 987,
  maxDurationMs: 4181,
  releaseMs: 233,
  landingMs: 377,
  distanceExponent: 0.75,
  inertia: 0.65,
  curvature: 0.18,
  orbitalInfluence: 0.12,
  durationVariation: 0.05,
  interception: true,
  mouseCatchRadius: 12,
  touchCatchRadius: 24,
});
function returnOptions(input = {}) {
  requireRecord(input);
  const c = { ...returnDefaults };
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(c, key) || typeof value !== typeof c[key])
      throw new TypeError(key);
    if (typeof value === "number") {
      const [min, max] = key.endsWith("Ms")
        ? [50, 10000]
        : key.endsWith("Radius")
          ? [1, 64]
          : key === "distanceExponent"
            ? [0.25, 2]
            : key === "durationVariation"
              ? [0, 0.05]
              : [0, 1];
      if (!Number.isFinite(value) || value < min || value > max)
        throw new RangeError(key);
    }
    c[key] = value;
  }
  if (
    c.minDurationMs > c.maxDurationMs ||
    c.releaseMs + c.landingMs > c.minDurationMs
  )
    throw new RangeError("fragmentReturn");
  return Object.freeze(c);
}
export const MarklhorPreset = Object.freeze({
  fragmentReturn: returnDefaults,
  cloudInteraction: cloudDefaults,
  performance: PerformanceDefaults,
  gravityEnabled: true,
  gravityStrength: 1,
  gravityFalloff: 1.6,
  gravitySoftening: 0.15,
  orbitalStrength: 0.18,
  orbitalDirection: 1,
  streamCurvature: 0.65,
  streamLift: 0.8,
  streamSpread: 0.25,
  fragmentStaggerMs: 220,
  absorptionRadius: 0.08,
  gravityVisualEffect: false,
  dragRate: 0.65,
  coastMs: 550,
  minReturnMs: 750,
  tapRiseMs: 1400,
  rewardCooldownMs: 21000,
  repelRadius: 48,
  touchRepelRadius: 64,
  grabCount: 21,
  touchGrabCount: 13,
  inertia: 1,
  spinScale: 1,
  rewardStrength: 1,
  interactive: true,
  orderedCycle: false,
  fragmentPalette: null,
  durationMs: 2584,
  returnMs: 5000,
  reverseMs: 3000,
  idleMs: 377,
  autoplayDelayMs: 0,
  grabRadius: 85,
  touchGrabRadius: 105,
  throwMs: 420,
  holdMs: 500,
  doubleMs: 250,
  dragMs: 180,
  tolerancePx: 10,
  targetX: 6 / 7,
  targetY: 0.08,
  spread: 1,
  bevel: 0.08,
  seed: 42,
  suspendFps: 50,
  resumeFps: 55,
  theme: MarklhorTheme,
});
const ranges = {
  gravityStrength: [0, 2],
  gravityFalloff: [1, 3],
  gravitySoftening: [0.05, 0.6],
  orbitalStrength: [0, 0.5],
  orbitalDirection: [-1, 1],
  streamCurvature: [0, 1],
  streamLift: [0, 1],
  streamSpread: [0, 1],
  fragmentStaggerMs: [0, 500],
  absorptionRadius: [0.02, 0.25],
  dragRate: [0.1, 2],
  coastMs: [50, 3000],
  tapRiseMs: [180, 5000],
  rewardCooldownMs: [0, 120000],
  repelRadius: [8, 180],
  touchRepelRadius: [8, 180],
  grabCount: [1, 25],
  touchGrabCount: [1, 25],
  inertia: [0, 2],
  spinScale: [0, 2],
  rewardStrength: [0, 1],
  grabRadius: [10, 240],
  touchGrabRadius: [10, 240],
  throwMs: [100, 1000],
  autoplayDelayMs: [0, 120000],
  targetX: [0, 1],
  targetY: [0, 1],
  spread: [0.1, 2],
  bevel: [0, 0.2],
  seed: [0, 1e6],
  suspendFps: [31, 59],
  resumeFps: [32, 60],
  tolerancePx: [1, 50],
};
export function options(input = {}) {
  requireRecord(input);
  const result = {
    ...MarklhorPreset,
    cloudInteraction: cloudOptions(input.cloudInteraction),
    fragmentReturn: returnOptions(input.fragmentReturn),
    performance: performanceOptions(
      input.performance === undefined ? {} : input.performance,
      input,
    ),
  };
  for (const [k, v] of Object.entries(input)) {
    if (!Object.hasOwn(result, k)) throw new TypeError(k);
    if (
      k === "fragmentReturn" ||
      k === "performance" ||
      k === "cloudInteraction"
    )
      continue;
    if (k === "orbitalDirection" && Math.abs(v) !== 1) throw new RangeError(k);
    if (typeof result[k] === "boolean") {
      if (typeof v !== "boolean") throw new TypeError(k);
      result[k] = v;
      continue;
    }
    if (k === "fragmentPalette" && v === null) continue;
    if (k === "theme" || k === "fragmentPalette") {
      const colors = Array.isArray(v) ? Array.from(v) : [];
      if (
        colors.length !== (k === "theme" ? 7 : 4) ||
        !colors.every(
          (s) => typeof s === "string" && /^#[a-f0-9]{6}$/i.test(s),
        )
      )
        throw new TypeError(k);
      result[k] = Object.freeze(colors);
      continue;
    }
    if (k.endsWith("Count") && !Number.isInteger(v)) throw new RangeError(k);
    const [min, max] = ranges[k] ?? [50, 120000];
    if (!Number.isFinite(v) || v < min || v > max) throw new RangeError(k);
    result[k] = v;
  }
  if (result.minReturnMs > result.returnMs) {
    if (Object.hasOwn(input, "minReturnMs"))
      throw new RangeError("minReturnMs");
    result.minReturnMs = result.returnMs;
  }
  result.suspendFps = result.performance.warningFps;
  result.resumeFps = result.suspendFps + result.performance.hysteresisFps;
  if (result.dragMs >= result.holdMs) throw new RangeError("thresholds");
  return Object.freeze(result);
}
export const coastDuration = (returnMs, limit = 1100) =>
  Math.min(limit, returnMs / 3);
// Advance the 160 ms pose to 100 ms, then taper the lead to zero by 800 ms.
// Use the original rate so returning and re-entering follow the same path.
function contactProgress(progress, rate) {
  const end = Math.min(1, 800 * rate);
  if (progress >= end) return progress;
  const time = progress / end;
  const lead =
    time < 0.125 ? 1 - (1 - 8 * time) ** 2 : 1 - smooth((time - 0.125) / 0.875);
  return progress + end * (60 / 800) * lead;
}

export function dragProgress(origin, raw) {
  const start = origin.startAt ?? 0;
  const p = contactProgress(raw, origin.dragRate);
  return start + (1 - start) * p * (0.32 + 0.68 * p);
}

// Hermite departure matches release velocity, then stops at the turning point.
// A sub-frame crossing gets a short local impulse, never a fixed destination.
export function brake(origin, raw, clock, config) {
  const start = dragProgress(origin, raw);
  const rate = origin.dragRate;
  const velocity =
    raw >= 1
      ? 0
      : (dragProgress(origin, clamp(raw + rate * 0.01)) - start) / 0.01;
  const coast = coastDuration(config.returnMs, config.coastMs);
  const duration =
    velocity > 0 ? Math.min(coast, (2 * (1 - start)) / velocity) : 0;
  const tangent = velocity * duration;
  // Preserve the previous burst envelope independently of braking time.
  const impulse =
    0.16 * (1 - smooth(clamp(start / 0.22))) * Math.min(1, duration / 300);
  const distance = Math.max(tangent * 0.5, velocity * 550, impulse);
  Object.assign(origin, {
    launch: clock,
    launchFrom: start,
    peak: clamp(start + distance),
    riseMs: duration,
    landing: clock + duration,
    tangent,
  });
  planReturn(origin, config);
  return duration;
}
export function planReturn(o, c) {
  const min = c.minReturnMs;
  o.settleMs = min + (c.returnMs - min) * o.peak ** 0.9;
}
// One speed maximum at one third of the return, with zero speed at both ends.
function remaining(t) {
  const x = clamp(t);
  return (1 - x) ** 3 * (1 + 3 * x);
}
export function fragmentPhase(o, progress, rank, clock, c) {
  const back = o.settleMs != null && clock >= o.landing;
  const phase = (t) => streamPhase(t, rank, o.wave ?? 0, c);
  let u = phase(back ? o.peak : progress);
  if (o.resume) {
    const base = phase(o.startAt);
    const start = o.resume[rank];
    const advance =
      base < 1
        ? (u - base) / (1 - base)
        : ((back ? o.peak : progress) - o.startAt) / (1 - o.startAt || 1);
    u = start + (1 - start) * clamp(advance);
  }
  if (!back) return u;
  const min = Math.min(c.minReturnMs, o.settleMs);
  const duration =
    min +
    (o.settleMs - min) * Math.min(1, u / (o.peak || 1)) * (1 - rank / 240);
  return u * remaining((clock - o.landing) / duration);
}
export function sweepProgress(origin, clock, returnMs, limit) {
  if (origin.launch == null) return 0;
  // A brief contact advances along the regular path, without changing its destination.
  const duration =
    origin.riseMs ??
    (origin.landing != null
      ? origin.landing - origin.launch
      : coastDuration(returnMs, limit));
  const t = duration ? clamp((clock - origin.launch) / duration) : 1;
  const rise = smooth(t);
  if (origin.settleMs != null && clock >= origin.landing)
    return origin.peak * remaining((clock - origin.landing) / origin.settleMs);
  const fall =
    origin.landing == null
      ? 0
      : smooth(clamp((clock - origin.landing) / returnMs));
  const from = origin.launchFrom ?? 0;
  const coast =
    from +
    ((origin.peak ?? 1) - from) * rise +
    (origin.tangent ?? 0) * t * (1 - t) ** 2;
  return coast * (1 - fall);
}

// Clip a pointer segment to the interior of each skipped target, in travel order.
export function crossedIcons(boxes, from, to) {
  const crossings = [];
  for (const box of boxes) {
    const { x, y, w, h } = box.hit ?? box;
    const dx = to.x - from.x,
      dy = to.y - from.y;
    if (
      (!dx && (from.x < x || from.x >= x + w)) ||
      (!dy && (from.y < y || from.y >= y + h))
    )
      continue;
    const left = dx ? (x - from.x) / dx : -Infinity;
    const right = dx ? (x + w - from.x) / dx : Infinity;
    const top = dy ? (y - from.y) / dy : -Infinity;
    const bottom = dy ? (y + h - from.y) / dy : Infinity;
    const entry = Math.max(Math.min(left, right), Math.min(top, bottom));
    const exit = Math.min(Math.max(left, right), Math.max(top, bottom));
    if (entry >= 0 && exit <= 1 && entry < exit) {
      const t = (entry + exit) / 2;
      crossings.push({ x: from.x + t * dx, y: from.y + t * dy, t });
    }
  }
  return crossings.sort((a, b) => a.t - b.t);
}

export class Motion {
  constructor(n, config) {
    if (!Number.isInteger(n) || n < 1 || n > 64) throw new RangeError("icons");
    this.config = config;
    this.progress = new Float64Array(n);
    this.rate = new Float64Array(n);
    this.active = -1;
  }
  enter(id, dragging = false, duration = this.config.returnMs) {
    if (this.active === id) return;
    if (this.active >= 0)
      this.rate[this.active] = -this.progress[this.active] / duration;
    this.active = id;
    if (id < 0) return;
    const pace = dragging ? this.config.dragRate : 1;
    this.rate[id] = pace / this.config.durationMs;
  }
  tick(ms) {
    for (let i = 0; i < this.rate.length; i++)
      this.progress[i] = clamp(this.progress[i] + this.rate[i] * ms);
  }
}
export function level(hits, now) {
  let five = 0,
    eight = 0;
  for (const time of hits.values()) {
    if (now - time < 5000) five++;
    if (now - time < 8000) eight++;
  }
  return eight >= 13 ? 13 : five >= 8 ? 8 : five >= 5 ? 5 : five >= 3 ? 3 : 0;
}
export const RenderQualityProfiles = Object.freeze(
  [
    { name: "ultra", ratio: 2, batch: 4 },
    { name: "high", ratio: 1.75, batch: 3 },
    { name: "balanced", ratio: 1.25, batch: 2 },
    { name: "economy", ratio: 1, batch: 2 },
    { name: "minimal", ratio: 0.75, batch: 2 },
  ].map((profile) => Object.freeze(profile)),
);

export class FrameRateMonitor {
  constructor() {
    this.clear();
  }
  clear() {
    this.elapsed = this.frames = this.peakFps = this.fps = this.late = 0;
  }
  sample(ms) {
    if (!(ms > 0) || !Number.isFinite(ms)) return 0;
    this.elapsed += ms;
    this.frames++;
    if (this.peakFps && ms > 1500 / this.peakFps) this.late++;
    if (this.elapsed < 499.99) return 0;
    const windowMs = this.elapsed;
    this.fps = Math.round((10000 * this.frames) / windowMs) / 10;
    this.peakFps = Math.max(this.peakFps, this.fps);
    this.irregular =
      this.late > this.frames * 0.2 && this.late < this.frames * 0.8;
    this.elapsed = this.frames = this.late = 0;
    return windowMs;
  }
}

export class AdaptiveQualityController {
  constructor(config) {
    this.settings = config.performance;
    this.monitor = new FrameRateMonitor();
    this.level = 0;
    this.autoplaySuspended = false;
    this.clear();
  }
  clear() {
    this.monitor.clear();
    this.slow = this.fast = this.critical = 0;
  }
  get profile() {
    return RenderQualityProfiles[this.level];
  }
  sample(ms) {
    const p = this.settings;
    const elapsed = this.monitor.sample(ms);
    if (!elapsed || !p.adaptiveQuality) return;
    const { fps, peakFps, irregular } = this.monitor;
    // Estimate available cadence from completed windows, not the nominal display rate.
    const capacity = Math.min(
      p.targetFps,
      Math.max(p.criticalFps + p.hysteresisFps, peakFps),
    );
    const step = (p.warningFps - p.criticalFps) / 5;
    const limits = [
      p.warningFps,
      p.warningFps - 2 * step,
      p.warningFps - 4 * step,
      p.criticalFps,
    ];
    const load = irregular ? fps - p.hysteresisFps : fps;
    const desired = limits.filter((limit) => load < limit).length;
    const emergency = fps < p.criticalFps;
    this.critical = fps < p.minimumFps ? this.critical + elapsed : 0;
    this.slow = desired > this.level ? this.slow + elapsed : 0;
    const recovery = this.autoplaySuspended
      ? p.minimumFps + p.hysteresisFps
      : this.level === 0
        ? Infinity
        : Math.min(capacity, limits[this.level - 1] + p.hysteresisFps);
    this.fast =
      !irregular &&
      fps >= recovery &&
      (this.autoplaySuspended || desired < this.level)
        ? this.fast + elapsed
        : 0;
    if (emergency || this.slow + 0.01 >= p.downgradeDelayMs) {
      this.level = Math.max(this.level, desired);
      this.slow = 0;
    }
    if (p.allowAutoplaySuspension && this.critical >= 1999.99) {
      this.autoplaySuspended = true;
      this.fast = 0;
    } else if (this.fast + 0.01 >= p.upgradeDelayMs) {
      if (this.autoplaySuspended) this.autoplaySuspended = false;
      else this.level = Math.max(0, this.level - 1);
      this.fast = 0;
    }
  }
  snapshot() {
    return {
      quality: this.profile.name,
      fps: this.monitor.fps,
      peakFps: this.monitor.peakFps,
      autoplaySuspended: this.autoplaySuspended,
    };
  }
}
// Sample a square RGBA raster in row-major order. Select an actual source
// colour from the strongest alpha-weighted cluster, never a blended grey.
export function tileProfile(pixels, size) {
  const colors = Array(25).fill(null);
  let seed = 2166136261;
  for (let tile = 0; tile < 25; tile++) {
    const bins = new Map();
    const length = size / 5;
    const start = ((tile % 5) + Math.floor(tile / 5) * size) * length;
    let best = 0;
    for (let y = 0; y < length; y++)
      for (let x = 0; x < length; x++) {
        const n = (start + y * size + x) * 4;
        const a = pixels[n + 3];
        if (!a) continue;
        const rgb = (pixels[n] << 16) | (pixels[n + 1] << 8) | pixels[n + 2];
        const key = rgb & 0xf0f0f0;
        const weight = (bins.get(key) ?? 0) + a;
        bins.set(key, weight);
        if (weight > best) {
          best = weight;
          colors[tile] = rgb;
        }
      }
    seed = Math.imul(seed ^ (colors[tile] ?? -1) ^ best, 16777619) >>> 0;
  }
  const visible = colors
    .map((color, i) => (color === null ? -1 : i))
    .filter((i) => i >= 0);
  if (!visible.length) return null;
  const palette = colors.map((color, i) => {
    if (color === null) {
      const distance = (j) =>
        ((i % 5) - (j % 5)) ** 2 + (Math.floor(i / 5) - Math.floor(j / 5)) ** 2;
      const nearest = visible.reduce((a, b) =>
        distance(a) <= distance(b) ? a : b,
      );
      color = colors[nearest];
    }
    return "#" + color.toString(16).padStart(6, "0");
  });
  return { palette, visible, seed: seed % 1000003 };
}

// Release order depends on contact distance and texture, never screen height.
export function streamRanks(origin, visible, seed = 0) {
  const dist = Array.from(
    { length: 25 },
    (_, i) =>
      (visible && !visible.includes(i) ? 3 : 0) +
      Math.hypot(
        ((i % 5) + 0.5) / 5 - origin.x,
        (Math.floor(i / 5) + 0.5) / 5 - origin.y,
      ) +
      random(seed + i) * 0.18,
  );
  const ranks = new Uint8Array(25);
  Array.from(ranks.keys())
    .sort((a, b) => dist[a] - dist[b])
    .forEach((i, n) => (ranks[i] = n));
  return ranks;
}
// Earlier releases gain speed first. Rank changes flight time, never height.
export function streamPhase(t, rank, wave, c) {
  const delay = Math.min(0.14, c.fragmentStaggerMs / c.durationMs);
  const age = t / (1 + wave * delay * (1 - t));
  const offset = (delay * rank) / 24;
  const duration = (1 - delay) * (1 - 3.3 * (delay - offset));
  return clamp((age - offset) / duration);
}
export function flightDistance(age, c) {
  const pull = c.gravityStrength / (c.gravityStrength + c.gravitySoftening);
  return age * (1 - pull) + pull * age ** (1 + c.gravityFalloff / 2);
}

// Normalized offset, rotation and opacity. Same inputs in either direction.
export function scatter(i, t, x, y, energy, seed = 0) {
  const distance = Math.hypot(
    ((i % 5) + 0.5) / 5 - x,
    (Math.floor(i / 5) + 0.5) / 5 - y,
  );
  const u = clamp((t - (distance * 0.095) / energy) * 1.18);
  return explosion(i, u, energy, seed);
}
export function explosion(i, u, energy, seed) {
  const a = golden * i + u * 5.2 + (seed ? random(seed) * 2 * Math.PI : 0),
    radius = Math.sin(Math.PI * u) * (1 - u * 0.73) * energy;
  return [
    smooth(u),
    Math.cos(a) * radius,
    Math.sin(a) * radius,
    u * 4 * (0.5 + random(i + seed)),
    clamp((1 - u) * 3.5),
  ];
}
