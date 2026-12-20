// SPDX-License-Identifier: MPL-2.0
import { clamp } from "../../src/math.js";

// The two synchronous consumers borrow one record per scene.
// Copy only the fields needed by persistent contacts and visible arcs.
export function createContactResponse(charge, flash) {
  const event = {
    a: null,
    b: null,
    x: 0,
    y: 0,
    nx: 0,
    ny: 0,
    signal: 0,
    signalKind: "",
    kind: "",
    power: 0,
    gain: 0,
    length: 0,
    duration: 0,
  };
  return function respond(a, b, x, y, nx, ny, signal, kind, unit, materials) {
    materials.response(a, b, kind, nx, ny, event);
    if (!event.gain) return;
    event.a = a;
    event.b = b;
    event.x = x;
    event.y = y;
    event.nx = nx;
    event.ny = ny;
    event.kind = kind;
    event.signal = signal;
    event.signalKind =
      kind === "pair"
        ? "normalImpulse"
        : kind === "wall"
          ? "incomingSpeed"
          : "speedChange";
    event.power = clamp(signal / (9 * unit));
    try {
      if (!charge(event) && event.power >= 0.095) flash(event);
    } finally {
      event.a = event.b = null;
    }
  };
}
