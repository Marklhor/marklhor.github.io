// SPDX-License-Identifier: MPL-2.0
// The scene clock supplies finite elapsed milliseconds and a fixed positive Hz.
// Play integrates in seconds. Preserve O18.9's final fraction and discard stall debt.
export function advancePlay(game, elapsedMs, rate, hz, solve) {
  let remaining = Math.min(elapsedMs, 100) / 1000;
  const maxStep = 1 / hz;
  while (remaining > 0) {
    const step = Math.min(remaining, maxStep);
    game.age += step * rate;
    solve(step);
    remaining -= step;
  }
}

// Return paths use milliseconds. The contact solver advances back.time itself.
// Only the time left on the path is consumed, even after a long frame.
export function advanceReturn(back, elapsedMs, scale, hz, restoreStep) {
  let remaining = Math.min(elapsedMs * scale, back.duration - back.time);
  const maxStep = 1000 / hz;
  while (remaining > 1e-8) {
    const step = Math.min(remaining, maxStep);
    restoreStep(step, scale);
    remaining -= step;
  }
  return back.duration - back.time < 1e-6;
}
