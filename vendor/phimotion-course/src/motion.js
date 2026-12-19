// SPDX-License-Identifier: MPL-2.0
import { clamp, golden, random, smooth } from "./math.js";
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
