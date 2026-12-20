// SPDX-License-Identifier: MPL-2.0
import { clamp } from "../../src/math.js";
import { gripOffset } from "./integration.js";
import { contact, radius } from "./contacts.js";
const minimumPressure = 0.015,
  memberLimit = 12,
  reach = 4;
const unloaded = Object.freeze({ force: 0 });
const X = (a) => a.cx + a.x,
  Y = (a) => a.cy + a.y;
function touch(a, b, gap) {
  const x = X(a) - X(b),
    y = Y(a) - Y(b);
  if (Math.abs(x) > a.hx + b.hx + gap || Math.abs(y) > a.hy + b.hy + gap)
    return false;
  for (const z of [a.edges, b.edges])
    for (let i = 2; i < 12; i += 4) {
      const u = z[i],
        v = z[i + 1];
      if (
        Math.abs(x * u + y * v) >
        radius(a.edges, u, v) + radius(b.edges, u, v) + gap
      )
        return false;
    }
  return true;
}

// Only connected conductors participate in this electrical search.
// null clears the grip state. Zero force lets a valid grip lose pressure.
export function compression(list, hold, u, w, h, game, materials, cfg) {
  const a = hold.body,
    gap = u * 0.09;
  const { value, metal } = materials;
  if (!list.includes(a) || !metal(a)) return null;
  const dx = X(a) + gripOffset(a, hold, 0) - hold.X,
    dy = Y(a) + gripOffset(a, hold, 1) - hold.Y;
  if (Math.hypot(dx, dy) < u * minimumPressure) return unloaded;
  const members = [a],
    links = [],
    supports = new Set();
  let gain = metal(a),
    sx = 0,
    sy = 0;
  for (const o of members) {
    const x = X(o),
      y = Y(o);
    function support(key, nx, ny, px, py) {
      const pressure = dx * nx + dy * ny;
      if (!value(key) || pressure < u * minimumPressure) return;
      links.push({ o, px, py });
      if (!supports.has(key)) {
        supports.add(key);
        sx += nx * pressure;
        sy += ny * pressure;
        gain = Math.min(gain, value(key));
      }
    }
    if (x - o.hx <= gap) support("left", 1, 0, 0, y);
    if (w - x - o.hx <= gap) support("right", -1, 0, w, y);
    if (y - o.hy <= gap) support("top", 0, 1, x, 0);
    if (h - y - o.hy <= gap) support("bottom", 0, -1, x, h);
    const r = game.button,
      px = r.cx + Math.max(-r.rx, Math.min(r.rx, x - r.cx)),
      py = r.cy + Math.max(-r.ry, Math.min(r.ry, y - r.cy));
    const m = Math.hypot(x - px, y - py),
      nx = (x - px) / (m || 1),
      ny = (y - py) / (m || 1);
    if (m && m <= r.clearance + radius(o.edges, nx, ny) + gap)
      support(
        "button",
        nx,
        ny,
        px + nx * (r.corner + 1),
        py + ny * (r.corner + 1),
      );
    for (const b of list) {
      if (members.length >= memberLimit) break;
      if (
        members.includes(b) ||
        !metal(b) ||
        Math.hypot(X(b) - X(a), Y(b) - Y(a)) > reach * u ||
        !touch(o, b, gap)
      )
        continue;
      if ((x - X(b)) * dx + (y - Y(b)) * dy <= 0) continue;
      if (
        o !== a &&
        Math.abs(o.layer - b.layer) > contact.depth &&
        game.dwell[
          Math.min(o.id, b.id) * game.bodies.length + Math.max(o.id, b.id)
        ] < contact.grace
      )
        continue;
      members.push(b);
      gain = Math.min(gain, metal(b));
      links.push({ o, b });
    }
  }
  const force = clamp(Math.hypot(sx, sy) / ((u * cfg.pressurePercent) / 100));

  return { force, sx, sy, gain, members, links, supports };
}
