// SPDX-License-Identifier: MPL-2.0
import { clamp, smooth } from "../../src/math.js";

// Geometry supplies the unit normal A -> B and signed tangent arms.
// Capture dependencies once per solver. No result objects in the contact loop.
export function createPairImpulse({ unit, radius, options, impact }) {
  return function applyPair(a, b, hit, held) {
    const { nx, ny, armA, armB, separation, rest } = hit;
    const dx = b.vx - a.vx,
      dy = b.vy - a.vy;
    const normalSpeed =
      dx * nx +
      dy * ny +
      (a.turn + 0.28 * a.omega) * armA -
      (b.turn + 0.28 * b.omega) * armB;
    if (!(normalSpeed < 0)) return;
    const sum = a.inv + b.inv;
    const bounce =
      (held ? options.heldRestitution : options.restitution) *
      separation *
      smooth(clamp(-normalSpeed / (unit * 3)));
    const normal =
      (-separation * (1 + bounce) * normalSpeed) /
      (sum + armA * armA * a.inertia + armB * armB * b.inertia);
    const ra = radius(a.edges, nx, ny),
      rb = radius(b.edges, nx, ny);
    // O18.9 observers see normal impulse before friction, spin and sweep correction.
    impact?.(
      a,
      b,
      a.cx + a.x + nx * ra - ny * armA,
      a.cy + a.y + ny * ra + nx * armA,
      nx,
      ny,
      normal,
    );
    const slip =
      dy * nx -
      dx * ny -
      (a.turn + 0.28 * a.omega) * ra -
      (b.turn + 0.28 * b.omega) * rb;
    const limit = options.friction * normal;
    const tangent = Math.max(
      -limit,
      Math.min(
        limit,
        -slip / (sum + ra * ra * a.inertia + rb * rb * b.inertia),
      ),
    );
    const ix = nx * normal - ny * tangent,
      iy = ny * normal + nx * tangent;
    a.vx -= ix * a.inv;
    a.vy -= iy * a.inv;
    b.vx += ix * b.inv;
    b.vy += iy * b.inv;
    // Keep the transferred momentum on the next step, never amplify it.
    if (a.blastLimit || b.blastLimit) {
      const limit = Math.max(a.blastLimit || 0, b.blastLimit || 0);
      a.blastLimit = Math.min(limit, Math.hypot(a.vx, a.vy));
      b.blastLimit = Math.min(limit, Math.hypot(b.vx, b.vy));
    }
    a.turn += (armA * normal - ra * tangent) * a.inertia;
    b.turn -= (armB * normal + rb * tangent) * b.inertia;
    if (rest) {
      const ta = rest * a.clock,
        tb = rest * b.clock;
      a.x -= ix * a.inv * ta;
      a.y -= iy * a.inv * ta;
      b.x += ix * b.inv * tb;
      b.y += iy * b.inv * tb;
    }
  };
}

// Wall normals point out of the stage. Obstacle normals point out of the shape.
// Wall effects consume incoming speed, obstacle effects consume the speed change.
export function createSurfaceImpulses({ radius, bounce, impact }) {
  function wall(a, held, x, y, nx, ny) {
    impact?.(a, null, x, y, nx, ny, Math.abs(nx ? a.vx : a.vy), "wall");
    if (nx) a.vx *= held ? 0 : -bounce;
    else a.vy *= held ? 0 : -bounce;
  }
  function obstacle(a, button, nx, ny, dx, dy, held, releasing, rolling) {
    const impulse =
      Math.min(0, a.vx * nx + a.vy * ny) *
      (held ? 1 : 1 + button.bounce) *
      (releasing ? a.shield : 1);
    if (impulse < 0)
      impact?.(
        a,
        null,
        button.cx +
          Math.max(-button.rx, Math.min(button.rx, dx)) +
          nx * button.corner,
        button.cy +
          Math.max(-button.ry, Math.min(button.ry, dy)) +
          ny * button.corner,
        -nx,
        -ny,
        -impulse,
        button.kind,
      );
    a.vx -= nx * impulse;
    a.vy -= ny * impulse;
    a.turn +=
      rolling * ((nx * a.vy - ny * a.vx) / radius(a.edges, nx, ny) - a.turn);
  }
  return { wall, obstacle };
}
