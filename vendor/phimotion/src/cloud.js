// SPDX-License-Identifier: MPL-2.0
import { clamp, golden, smooth } from "./domain.js";

// Clip the swept footprint of a fragment against one texture cell.
// Return the first point of contact, including stationary overlaps.
function entry(x, y, dx, dy, left, top, w, h, r) {
  const ax = left - r - x,
    bx = left + w + r - x,
    ay = top - r - y,
    by = top + h + r - y;
  if ((!dx && (ax > 0 || bx < 0)) || (!dy && (ay > 0 || by < 0)))
    return Infinity;
  const start = Math.max(
    0,
    dx ? (dx > 0 ? ax : bx) / dx : 0,
    dy ? (dy > 0 ? ay : by) / dy : 0,
  );
  const end = Math.min(
    1,
    dx ? (dx > 0 ? bx : ax) / dx : 1,
    dy ? (dy > 0 ? by : ay) / dy : 1,
  );
  return start <= end ? start : Infinity;
}
// Coordinates are canvas-local CSS pixels. Only visible, loose fragments qualify.
export class Cloud {
  constructor(count, config) {
    this.config = config;
    this.masks = new Uint32Array(count);
    this.owned = new Map();
    this.textures = new Array(count);
    this.radii = new Float32Array(count * 25);
    this.centers = new Float32Array(count * 50);
    this.clear();
  }
  clear() {
    this.centers.fill(NaN);
    this.owned.clear();
    this.masks.fill(0);
    this.reserved = null;
    this.grip = this.wave = null;
  }
  distanceSquared(pt, id) {
    const x = this.centers[2 * id] - pt.x,
      y = this.centers[2 * id + 1] - pt.y;
    return x * x + y * y;
  }
  preciseOnly(id) {
    const c = this.config.fragmentReturn;
    return c?.enabled && c.interception && this.owned.has(id);
  }
  hit(pt, reach) {
    return this.radii.some(
      (radius, id) =>
        !this.preciseOnly(id) &&
        this.distanceSquared(pt, id) < (reach ?? radius) ** 2,
    );
  }
  bindTexture(icon, texture) {
    if (this.textures[icon] === texture) return;
    this.textures[icon] = texture;
    if (this.masks[icon]) {
      for (let i = 0; i < 25; i++) this.owned.delete(icon * 25 + i);
      this.masks[icon] = 0;
    }
    const grip = this.grip;
    if (!grip) return;
    for (const id of grip.members.keys())
      if (Math.floor(id / 25) === icon) grip.members.delete(id);
    grip.excluded.add(icon);
  }
  prune() {
    const members = this.grip?.members;
    if (!members) return;
    for (const id of members.keys())
      if (!Number.isFinite(this.centers[2 * id])) members.delete(id);
  }
  near(point, radius) {
    const found = [];
    for (let id = 0; id < this.radii.length; id++) {
      const d = this.distanceSquared(point, id);
      if (d < radius * radius) found.push({ id, d });
    }
    return found.sort((a, b) => a.d - b.d);
  }
  pulse(point) {
    this.wave = { ...point, elapsed: 0 };
  }
  // A press tests a point. A stationary hand also sees the path since the last frame.
  intercept(pt, touch, swept = false) {
    const c = this.config.fragmentReturn;
    if (!c?.enabled || !c.interception || !this.owned.size || this.grip) return;
    const reach = touch ? c.touchCatchRadius : c.mouseCatchRadius;
    const hits = [];
    for (const [id, p] of this.owned) {
      const x = this.centers[2 * id],
        y = this.centers[2 * id + 1];
      const dx = swept ? (p.lastX ?? x) - x : 0,
        dy = swept ? (p.lastY ?? y) - y : 0;
      const t = clamp(
        ((pt.x - x) * dx + (pt.y - y) * dy) / (dx * dx + dy * dy || 1),
      );
      const d = (x + dx * t - pt.x) ** 2 + (y + dy * t - pt.y) ** 2;
      if (d <= (reach + this.radii[id]) ** 2) hits.push({ id, d });
    }
    if (hits.length)
      return hits
        .sort((a, b) => a.d - b.d)
        .slice(0, touch ? this.config.touchGrabCount : this.config.grabCount);
  }
  // Measure once at release. The destination itself remains live.
  launch(id, p, g) {
    const c = this.config.fragmentReturn;
    const distance = Math.hypot(p.x - p.targetX, p.y - p.targetY);
    const span = Math.max(1, p.span);
    const fraction = clamp(distance / span) ** c.distanceExponent;
    const variation = Math.sin(id * golden);
    const duration =
      c.minDurationMs + (c.maxDurationMs - c.minDurationMs) * fraction;
    p.duration = Math.max(
      c.minDurationMs,
      Math.min(
        c.maxDurationMs,
        duration * (1 + c.durationVariation * variation),
      ),
    );
    p.bend = c.curvature * variation;
    p.spin = c.orbitalInfluence * (g.spin + this.config.orbitalDirection);
    const gain = c.inertia * Math.min(1, distance / 50);
    p.vx *= gain;
    p.vy *= gain;
    p.startX = p.x;
    p.startY = p.y;
    p.startAngle = p.angle;
  }
  flight(p, width, height, reserved) {
    const c = this.config.fragmentReturn;
    const t = p.elapsed / p.duration;
    const release = clamp(p.elapsed / c.releaseMs);
    const approach = clamp((p.duration - p.elapsed) / c.landingMs);
    // Linear cruise with a continuous velocity ramp at each end.
    const ramp = 1 - (1 - release) ** 2;
    const length = p.duration - (c.releaseMs + c.landingMs) / 2;
    const progress =
      (p.elapsed -
        (c.releaseMs / 2) * ramp -
        (c.landingMs / 2) * (1 - approach) ** 2) /
      length;
    const weight = 1 - progress;
    const arc = 4 * progress * weight;
    const dx = p.targetX - p.startX,
      dy = p.targetY - p.startY;
    const bend = p.bend * arc * Math.min(1, 80 / (Math.hypot(dx, dy) || 1));
    const drift = ramp * weight;
    // A provisional touch may outlast a shift of the destination.
    // Carry the difference into the remaining flight, fading it by arrival.
    const x = p.startX + dx * progress + p.vx * drift - dy * bend;
    const y = p.startY + dy * progress + p.vy * drift + dx * bend;
    if (reserved) {
      p.offsetX = (p.x - x) / Math.max(weight, 1e-6);
      p.offsetY = (p.y - y) / Math.max(weight, 1e-6);
      return weight;
    }
    p.lastX = p.x;
    p.lastY = p.y;
    p.x = Math.max(0, Math.min(width, x + (p.offsetX ?? 0) * weight));
    p.y = Math.max(0, Math.min(height, y + (p.offsetY ?? 0) * weight));
    p.angle = p.startAngle + p.spin * Math.sin(t * Math.PI);
    return weight;
  }
  begin(pt, touch, free, selected) {
    this.grip = {
      ...pt,
      touch,
      free,
      members: new Map(),
      excluded: new Set(),
      limit: touch ? this.config.touchGrabCount : this.config.grabCount,
      radius: touch ? this.config.touchGrabRadius : this.config.grabRadius,
      path: [pt],
      decay: 1,
      phase: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      release: null,
    };
    if (selected) {
      selected.forEach(({ id }, rank) => {
        if (this.owned.has(id)) this.grip.members.set(id, rank);
      });
      this.grip.spin = 0;
    } else this.move(pt, 0);
    if (
      this.config.cloudInteraction?.enabled ||
      this.config.fragmentReturn?.enabled
    ) {
      const g = this.grip;
      g.previous = this.centers.slice();
      // One record per held or returning cell, including a re-grab in flight.
      for (const id of g.members.keys()) {
        this.masks[Math.floor(id / 25)] |= 1 << (id % 25);
        this.owned.set(id, {
          targetX: this.owned.get(id)?.targetX ?? this.centers[2 * id],
          targetY: this.owned.get(id)?.targetY ?? this.centers[2 * id + 1],
          span: this.owned.get(id)?.span ?? 1,
          x: this.centers[2 * id],
          y: this.centers[2 * id + 1],
          angle: this.owned.get(id)?.angle ?? 0,
          elapsed: null,
        });
      }
      g.surfaces = [];
      g.hits = new Map();
      g.overlap = new Set();
      g.active = new Map();
    }
  }
  // Geometry is refreshed by the renderer with the actual slot and fit.
  surface(id, x, y, w, h, visible) {
    const g = this.grip;
    if (!g?.surfaces || g.release !== null) return;
    const rect = (g.surfaces[id] ??= {});
    rect.x = x;
    rect.y = y;
    rect.w = w;
    rect.h = h;
    rect.visible = visible;
  }
  contacts() {
    const g = this.grip,
      hits = g.hits;
    hits.clear();
    g.overlap.clear();
    for (const member of g.members.keys()) {
      const i = member * 2,
        x = g.previous[i],
        y = g.previous[i + 1],
        dx = this.centers[i] - x,
        dy = this.centers[i + 1] - y,
        r = this.radii[member];
      if (!Number.isFinite(dx + dy)) continue;
      for (let id = 0; id < g.surfaces.length; id++) {
        const s = g.surfaces[id];
        if (!s || entry(x, y, dx, dy, s.x, s.y, s.w, s.h, r) === Infinity)
          continue;
        let best = hits.get(id)?.t ?? Infinity;
        for (let tile = 0; tile < (s.visible?.length ?? 25); tile++) {
          const cell = s.visible?.[tile] ?? tile;
          if (this.masks[id] & (1 << cell)) continue;
          const w = s.w / 5,
            h = s.h / 5;
          const left = s.x + (cell % 5) * w,
            top = s.y + Math.floor(cell / 5) * h;
          const t = entry(x, y, dx, dy, left, top, w, h, r);
          if (
            t !== Infinity &&
            x + dx >= left - r &&
            x + dx <= left + w + r &&
            y + dy >= top - r &&
            y + dy <= top + h + r
          )
            g.overlap.add(id);
          if (t >= best) continue;
          best = t;
          hits.set(id, {
            t,
            x: Math.max(left, Math.min(left + w, x + dx * t)),
            y: Math.max(top, Math.min(top + h, y + dy * t)),
          });
          if (!t && g.overlap.has(id)) break;
        }
      }
    }
    g.previous.set(this.centers);
    return hits;
  }
  spin(turn) {
    return Math.abs(turn) > 2.1
      ? this.config.spinScale *
          Math.sign(turn) *
          Math.min(1.6, Math.abs(turn) / 4)
      : 0;
  }
  move(pt, turn) {
    const g = this.grip;
    if (!g || g.release !== null) return;
    const dx = pt.x - g.x,
      dy = pt.y - g.y;
    if (dx || dy) {
      const dt = Math.max(1, pt.time - g.time || 16);
      const mix = 1 - Math.exp(-dt / 24);
      g.vx += ((16 * dx) / dt - g.vx) * mix;
      g.vy += ((16 * dy) / dt - g.vy) * mix;
      g.time = pt.time;
      g.decay = 1;
      if (g.free) {
        const prev = g.path.at(-1);
        const x = pt.x - prev.x,
          y = pt.y - prev.y,
          dist = Math.hypot(x, y);
        const steps = Math.floor(dist / 5);
        for (let i = Math.max(1, steps - 41); i <= steps; i++) {
          g.path.push({
            x: prev.x + x * ((5 * i) / dist),
            y: prev.y + y * ((5 * i) / dist),
          });
        }
        if (g.path.length > 42) g.path.splice(0, g.path.length - 42);
      }
    }
    g.x = pt.x;
    g.y = pt.y;
    g.spin = this.spin(turn);
    if (!g.surfaces && g.members.size < g.limit) {
      // At most 25 ranks. Rebuild after pruning or texture changes.
      let used = 0;
      for (const rank of g.members.values()) used |= 1 << rank;
      for (const { id } of this.near(pt, g.radius)) {
        if (this.preciseOnly(id)) continue;
        if (g.excluded.has(Math.floor(id / 25))) continue;
        if (g.members.has(id)) continue;
        const bit = (used + 1) & ~used;
        g.members.set(id, 31 - Math.clz32(bit));
        used |= bit;
        if (g.members.size === g.limit) break;
      }
    }
  }
  release() {
    const g = this.grip;
    if (!g?.surfaces) {
      if (g) g.release ??= 0;
      return;
    }
    const speed = Math.max(10, Math.hypot(g.vx, g.vy));
    for (const [id, rank] of g.members) {
      const piece = this.owned.get(id);
      const impulse = (this.config.inertia * 70 * g.decay) / speed;
      piece.elapsed = 0;
      piece.duration = this.config.throwMs * (1 - (0.18 * rank) / g.limit);
      piece.vx = g.vx * impulse;
      piece.vy = g.vy * impulse;
      if (this.config.fragmentReturn?.enabled) this.launch(id, piece, g);
    }
    this.grip = null;
  }
  // A carried cell follows its own orbit even when its source lands.
  // On release the renderer blends towards the live pose of that same cell.
  carry(id, piece, dt, width, height, x, y) {
    if (this.config.fragmentReturn?.enabled) {
      piece.targetX = x;
      piece.targetY = y;
      piece.span = Math.hypot(width, height);
      if (piece.elapsed !== null)
        return this.flight(piece, width, height, this.reserved?.has(id));
    }
    if (piece.elapsed !== null)
      return 1 - smooth(piece.elapsed / piece.duration);
    const [dx, dy, ms, angle] = this.displacement(
      id,
      piece.x,
      piece.y,
      width,
      height,
    );
    const blend = clamp(dt / ms);
    piece.x += dx * blend;
    piece.y += dy * blend;
    piece.angle += (angle - piece.angle) * blend;
    return 1;
  }
  tick(dt) {
    for (const [id, piece] of this.owned) {
      if (
        this.reserved?.has(id) ||
        piece.elapsed === null ||
        (piece.elapsed += dt) < piece.duration
      )
        continue;
      this.masks[Math.floor(id / 25)] &= ~(1 << (id % 25));
      this.owned.delete(id);
    }
    if (this.wave && (this.wave.elapsed += dt) > 450) this.wave = null;
    const g = this.grip;
    if (!g) return;
    // Independent of pointer events and of the frozen playback clock.
    g.phase += dt * 0.0011 * this.config.spinScale;
    g.angle += dt * 0.005 * g.spin;
    if (g.release === null) {
      const damping = Math.exp(-dt / 240);
      g.decay *= damping * damping;
      g.spin *= damping;
    } else if ((g.release += dt) >= this.config.throwMs) this.grip = null;
  }
  displacement(id, x, y, width, height) {
    const g = this.grip;
    const rank = g?.members.get(id);
    if (rank !== undefined) {
      const t = (g.release ?? 0) / this.config.throwMs;
      const angle =
        rank * golden + g.angle + g.phase * this.config.orbitalDirection;
      const r =
        ((g.touch ? 24 : 12) + Math.sqrt(rank) * 6) *
        (1 + 0.08 * Math.sin(2 * g.phase));
      const anchor = g.path[Math.max(0, g.path.length - 1 - rank * 2)];
      const speed = Math.hypot(g.vx, g.vy);
      const decay = g.decay;
      // The drawn trail contracts continuously as the hand comes to rest.
      const trail = g.free
        ? (clamp(speed / 16) * decay) / (1 + Math.abs(g.spin))
        : 0;
      const inertia =
        ((this.config.inertia * 70) / Math.max(10, speed)) *
        decay *
        (t - (g.free ? 0 : (rank / g.limit) * 0.55) * (1 - t));
      // Shift the orbit centre near edges rather than flattening its arc.
      function axis(pos, prev, v, unit, limit) {
        const radius = Math.min(r, Math.max(0, limit / 2 - 7));
        const edge = radius + 7;
        return (
          Math.max(
            edge,
            Math.min(limit - edge, pos + (prev - pos) * trail + v * inertia),
          ) +
          unit * radius
        );
      }
      const dx = axis(g.x, anchor.x, g.vx, Math.cos(angle), width) - x;
      const dy = axis(g.y, anchor.y, g.vy, Math.sin(angle), height) - y;
      const amount = 1 - smooth(t);
      return [
        dx * amount,
        dy * amount,
        g.release === null ? (g.touch ? 100 : 80) : 65,
        amount * Math.sin(g.phase * (1 + (id % 7) / 5)),
      ];
    }
    if (this.wave) {
      const { x: cx, y: cy, elapsed } = this.wave;
      const dx = x - cx,
        dy = y - cy,
        d = Math.hypot(dx, dy);
      const t = clamp((elapsed - d * 1.6) / 290);
      if (d < 94 && t > 0 && t < 1) {
        const angle = d ? Math.atan2(dy, dx) : id * golden;
        const force = 52 * (1 - d / 94) * Math.sin(t * Math.PI);
        return [force * Math.cos(angle), force * Math.sin(angle), 42];
      }
    }
    return null;
  }
}
