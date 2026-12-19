// SPDX-License-Identifier: MPL-2.0
import { clamp, smooth } from "../../src/math.js";
import { corners as vertices } from "../../src/projection.js";
export const faces = [
  [0, 1, 3],
  [1, 5, 2],
  [4, 0, 7],
  [3, 2, 7],
  [4, 5, 0],
  [5, 4, 6],
];

export function interact(state, scene, { id, X, Y, now, down }, capture) {
  const { pieces, order, tw, th, settings, timer, orbit, brake } = scene;
  const { hold } = state;
  function activeFace(p, X, Y) {
    if (!p.motion || !p.projected || p.opacity < settings.minOpacity)
      return false;
    const points = p.projected;
    for (const [j, k, l] of faces) {
      const [x0, y0] = points[j],
        ux = points[k][0] - x0,
        uy = points[k][1] - y0;
      const vx = points[l][0] - x0,
        vy = points[l][1] - y0,
        det = ux * vy - uy * vx;
      if (det < 0.08) continue;
      const dx = X - x0,
        dy = Y - y0,
        s = dx * vy - dy * vx,
        t = ux * dy - uy * dx;
      if (s >= 0 && s <= det && t >= 0 && t <= det)
        return { j, k, l, s: s / det, t: t / det };
    }
    return false;
  }
  function freeCube(X, Y) {
    for (let i = order.length - 1; i >= 0; i--)
      if (activeFace(order[i], X, Y)) return order[i];
  }
  function interruptReturn() {
    const { game } = scene;
    if (!game.release) return;
    for (const a of game.bodies)
      if (a.alive) {
        a.drive =
          (Math.max(timer.rate, settings.restoreFloor) - timer.rate) /
          (1 - timer.rate || 1);
      }
    game.release = null;
  }

  if (hold) {
    if (id === hold.id) {
      const ms = Math.max(5, now - hold.time),
        mix = 1 - Math.exp(-ms / 30);
      hold.vx += (((X - hold.X) * 1000) / ms - hold.vx) * mix;
      hold.vy += (((Y - hold.Y) * 1000) / ms - hold.vy) * mix;
      hold.time = scene.game.last = now;
      hold.X = X;
      hold.Y = Y;
    }
    return;
  }
  const old = state.sample;
  if (old && X === old.x && Y === old.y && !down) return;
  state.sample = { x: X, y: Y, time: now };
  const hit = freeCube(X, Y);
  const onCard = pieces.some(
    (p) =>
      !p.motion && Math.abs(X - p.cx) <= tw / 2 && Math.abs(Y - p.cy) <= th / 2,
  );
  if (!brake && timer.elapsed < orbit.start) {
    if (!hit && !onCard) return;
    const origin = Math.min(9000, timer.elapsed),
      duration = Math.min(650, 2 * (9000 - origin));
    scene.brake = {
      origin,
      duration,
      peak: origin + duration / 2,
      turn: timer.elapsed + duration,
      armed: false,
    };
    return;
  }
  if (brake && !brake.armed) {
    if (timer.elapsed < brake.turn || (!down && old && now - old.time < 200))
      return;
    brake.armed = true;
  }
  if (down) {
    if (!hit || !capture()) return false;
    if (!scene.game) scene.startGame(now);
    const { game } = scene;
    game.last = now;
    interruptReturn();
    const body = game.bodies[hit.i];
    body.alive = true;
    const { j, k, l, s, t } = activeFace(hit, X, Y);
    const grip = vertices[j].map(
      (v, n) => v + s * (vertices[k][n] - v) + t * (vertices[l][n] - v),
    );
    state.hold = {
      body,
      index: hit.i,
      grip,
      id,
      X,
      Y,
      time: now,
      vx: 0,
      vy: 0,
    };
    return true;
  }
  const span = old ? now - old.time : Infinity;
  const dx = span < 180 ? X - old.x : 0,
    dy = span < 180 ? Y - old.y : 0;
  const distance = Math.hypot(dx, dy),
    velocity = distance / Math.max(4, span);
  const speedWeight = velocity / (velocity + 0.64),
    reach = 1.48 * Math.min(tw, th);
  const swept = (p) => {
    const rx = p.px - X,
      ry = p.py - Y;
    const t = distance
      ? clamp(-(rx * dx + ry * dy) / (distance * distance))
      : 0;
    return [rx + t * dx, ry + t * dy];
  };
  // Only contact with visible material can start play or extend the idle timer.
  if (
    !hit &&
    !onCard &&
    !pieces.some((p) => {
      if (p.opacity < settings.minOpacity) return false;
      const [ox, oy] = swept(p);
      return Math.hypot(ox / tw, oy / th) < 0.52;
    })
  )
    return;
  if (!scene.game) scene.startGame(now);
  const { game } = scene;
  let affected = false;
  for (const p of pieces) {
    if (p.opacity < settings.minOpacity) continue;
    const [ox, oy] = swept(p),
      r = Math.hypot(ox, oy);
    const force = smooth(clamp(1 - r / reach));
    if (!force) continue;
    const a = game.bodies[p.i];
    affected = true;
    a.alive = true;
    const kick =
      force *
      (old && span < 180
        ? Math.min(distance, reach) * (0.95 + speedWeight * 2.7)
        : reach * 0.85);
    a.vx +=
      kick * ((r ? ox / r : Math.cos(a.seed)) + (0.65 * dx) / (distance || 1));
    a.vy +=
      kick * ((r ? oy / r : Math.sin(a.seed)) + (0.65 * dy) / (distance || 1));
    a.omega += (kick / reach) * (Math.cos(a.seed) > 0 ? 1 : -1) * 1.8;
  }
  if (affected) {
    game.last = now;
    interruptReturn();
  }
}

export function releaseGrip(state, throwing, now, size, onThrow) {
  const { hold } = state;
  if (!hold) return;
  const { id, body, vx, vy, time } = hold;
  if (throwing) {
    onThrow(hold);
    const blend = 0.55 * Math.exp(-(now - time) / 70);
    const scale = Math.max(1, Math.hypot(vx, vy) / (size * 11));
    body.vx += (vx / scale - body.vx) * blend;
    body.vy += (vy / scale - body.vy) * blend;
  }

  state.hold = null;
  state.sample = null;
  return id;
}
