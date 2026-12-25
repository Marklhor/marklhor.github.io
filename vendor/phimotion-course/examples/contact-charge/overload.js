// SPDX-License-Identifier: MPL-2.0
const X = (a) => a.cx + a.x,
  Y = (a) => a.cy + a.y;

// Time in seconds. The scene owns the grip, residual store and cascade.
export function advanceCharge(state, load, dt, cfg, energy) {
  const a = state.hold.body;
  const { force, supports, gain, links } = load;
  if (!force) {
    if (state.links.length && cfg.residualMs && cfg.releasePercent) {
      energy.release(a, state.q);
      state.q = 0;
    }
    state.q = Math.max(0, state.q - (dt * 1000) / cfg.decayMs);
    state.links = [];
    return false;
  }
  const key = [...supports].sort().join("/");
  if (state.key && !state.key.split("/").some((k) => supports.has(k)))
    state.q = 0;
  if (!state.links.length) state.q = Math.max(state.q, energy.take(a));
  state.key = key;
  state.links = links;
  state.q += (dt * 1000 * force * (gain / 100)) / cfg.chargeMs;

  return state.q >= 1;
}
const aperture = 1.23,
  speedScale = 16,
  spin = 5;
export function projectBlast({ sx, sy, members }, u, cfg) {
  const angle0 = Math.atan2(sy, sx);
  members.sort((p, q) => sy * (X(p) - X(q)) - sx * (Y(p) - Y(q)));
  members.forEach((o, i) => {
    const angle = angle0 + aperture * ((i + 0.5) / members.length - 0.5),
      speed = (u * speedScale * cfg.blastPercent) / 100;
    // Let the launch survive the free-flight limiter, without adding thrust.
    o.blastLimit = speed;
    o.vx = Math.cos(angle) * speed;
    o.vy = Math.sin(angle) * speed;
    o.turn = (i % 2 ? 1 : -1) * spin;
  });
}
