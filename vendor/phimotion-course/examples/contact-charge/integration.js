// SPDX-License-Identifier: MPL-2.0
import { clamp } from "../../src/math.js";

// A CSS resize scales each axis independently. Keep the discharge limit
// proportional to the speed along the actual direction of travel.
export function rescaleVelocity(body, sx, sy) {
  const speed = body.blastLimit ? Math.hypot(body.vx, body.vy) : 0;
  body.vx *= sx;
  body.vy *= sy;
  if (body.blastLimit) {
    body.blastLimit = speed > 0
      ? body.blastLimit * (Math.hypot(body.vx, body.vy) / speed)
      : 0;
  }
}

// Project one component of the local grip onto a screen axis, in CSS pixels.
export function gripOffset(body, hold, axis) {
  const e = body.edges,
    grip = hold.grip;
  return grip[0] * e[axis] + grip[1] * e[axis + 4] + grip[2] * e[axis + 8];
}

// Integrate one active body in place. dt and age in seconds, lengths in CSS pixels.
// The caller owns contact ordering and supplies the body's local time step.
export function integrateMotion(
  body,
  dt,
  age,
  size,
  settings,
  hold,
  width,
  height,
  electric = false,
) {
  if (!body.alive) return;
  const phase = body.seed + age * (0.95 + 0.32 * Math.sin(body.seed));
  const grabbed = hold?.body === body;
  const damping = grabbed ? 25 : settings.drag;
  let ax, ay;
  if (grabbed) {
    const offsetX = gripOffset(body, hold, 0),
      offsetY = gripOffset(body, hold, 1);
    const targetX = Math.max(
      body.hx,
      Math.min(width - body.hx, hold.X - offsetX),
    );
    const targetY = Math.max(
      body.hy,
      Math.min(height - body.hy, hold.Y - offsetY),
    );
    ax = 240 * (targetX - body.cx - body.x);
    ay = 240 * (targetY - body.cy - body.y);
    const torque = offsetX * ay - offsetY * ax;
    body.turn +=
      dt * Math.max(-20, Math.min(20, (0.23 * torque) / (size * size)));
  } else {
    // Ease ambient drift out as speed approaches the limit in cube widths/s.
    let drift = size;
    if (electric && !hold && settings.calmBoost > 1 && size > 0) {
      const u = clamp(1 - Math.hypot(body.vx, body.vy) / (size * settings.calmSpeed));
      drift *= 1 + (settings.calmBoost - 1) * u * u * (3 - 2 * u);
    }
    ax = drift * 0.87 * Math.cos(phase) - settings.recall * body.x;
    ay = drift * 0.74 * Math.sin(phase * 1.3) - settings.recall * body.y;
  }
  body.vx += (ax - damping * body.vx) * dt;
  body.vy += (ay - damping * body.vy) * dt;
  const speed = Math.hypot(body.vx, body.vy);
  const cruiseLimit = size * 12;
  // Only preserve excess speed from a discharge. Grabbing or slowing ends it.
  if (body.blastLimit) {
    body.blastLimit = grabbed || speed <= cruiseLimit
      ? 0
      : Math.min(body.blastLimit, speed);
  }
  const limit = grabbed ? size * 22 : Math.max(cruiseLimit, body.blastLimit || 0);
  const cap = Math.max(1, speed / limit);
  body.vx /= cap;
  body.vy /= cap;
  body.x += dt * body.vx;
  body.y += dt * body.vy;
  body.omega +=
    dt *
    ((grabbed ? 1.9 : 0.54) * Math.sin(phase) -
      1.9 * body.omega -
      0.85 * body.angle -
      0.72 * body.angle ** 3);
  body.omega = Math.min(5, Math.max(-5, body.omega));
  const rotationRoom = clamp((3.2 - Math.abs(body.angle)) / 1.2);
  if (body.omega * body.angle > 0) body.omega *= Math.pow(rotationRoom, dt * 7);
  body.angle += body.omega * dt;
  body.lift += (1 - body.lift) * (1 - Math.exp(-dt * 18));
  if (1 - body.lift < 0.001) body.lift = 1;
  body.turn = Math.min(6, Math.max(-6, body.turn)) * Math.exp(-2.2 * dt);
  body.roll += body.turn * dt;
}
