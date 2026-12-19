// SPDX-License-Identifier: MPL-2.0
// A parked scene can wake again. A disposed scene cannot.
export function createFrameLoop(step, allowed, clock = globalThis) {
  let pending = null;
  let disposed = false;

  function wake() {
    if (disposed || pending !== null || !allowed()) return;
    const id = clock.requestAnimationFrame((time) => {
      if (pending !== id || disposed) return;
      pending = null;
      if (allowed()) step(time);
    });
    pending = id;
  }
  function park() {
    if (pending !== null) clock.cancelAnimationFrame(pending);
    pending = null;
  }
  function dispose() {
    disposed = true;
    park();
  }
  return { wake, park, dispose };
}

// Per-scene simulation time. The host supplies monotonic timestamps in ms.
export function createSceneClock() {
  let running = false,
    paused = false,
    disposed = false,
    parked = null,
    elapsed = 0,
    previous = 0,
    rate = 1,
    ramp = 400;
  function reset() {
    running = paused = false;
    parked = null;
    elapsed = previous = 0;
    ramp = 400;
  }
  return {
    get running() {
      return running;
    },
    get paused() {
      return paused;
    },
    get disposed() {
      return disposed;
    },
    get elapsed() {
      return elapsed;
    },
    get previous() {
      return previous;
    },
    get rate() {
      return rate;
    },
    start(now) {
      if (disposed) return;
      reset();
      running = true;
      previous = now;
    },
    reset,
    dispose() {
      reset();
      disposed = true;
    },
    pause(value) {
      if (running) paused = Boolean(value);
    },
    seek(ms) {
      if (running && Number.isFinite(ms) && ms >= 0) elapsed = ms;
    },
    setRate(value) {
      if (!Number.isFinite(value) || value < 0 || value > 1)
        throw new RangeError("rate");
      rate = value;
    },
    resumeAfterGame(inOrbit) {
      ramp = inOrbit ? 400 : 0;
    },
    // Return the single interval to exclude from the interaction timeout.
    sync(now, visible) {
      if (!running) return 0;
      if (paused || !visible || !rate) {
        parked ??= Math.max(now, previous);
        return 0;
      }
      if (parked === null) return 0;
      previous = Math.max(previous, now, parked);
      const delay = previous - parked;
      parked = null;
      return delay;
    },
    step(now, playing = false) {
      if (
        !running ||
        paused ||
        !rate ||
        parked !== null ||
        !Number.isFinite(now)
      )
        return 0;
      const dt = Math.max(0, now - previous);
      previous = Math.max(now, previous);
      if (!playing) {
        ramp = Math.min(400, ramp + dt);
        const t = ramp / 400;
        elapsed += dt * rate * (t * t * (3 - 2 * t));
      }
      return dt;
    },
  };
}
