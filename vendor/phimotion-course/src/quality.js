// SPDX-License-Identifier: MPL-2.0
export const RenderQualityProfiles = Object.freeze(
  [
    { name: "ultra", ratio: 2, batch: 4 },
    { name: "high", ratio: 1.75, batch: 3 },
    { name: "balanced", ratio: 1.25, batch: 2 },
    { name: "economy", ratio: 1, batch: 2 },
    { name: "minimal", ratio: 0.75, batch: 2 },
  ].map((profile) => Object.freeze(profile)),
);

export class FrameRateMonitor {
  constructor() {
    this.clear();
  }
  clear() {
    this.elapsed = this.frames = this.peakFps = this.fps = this.late = 0;
  }
  sample(ms) {
    if (!(ms > 0) || !Number.isFinite(ms)) return 0;
    this.elapsed += ms;
    this.frames++;
    if (this.peakFps && ms > 1500 / this.peakFps) this.late++;
    if (this.elapsed < 499.99) return 0;
    const windowMs = this.elapsed;
    this.fps = Math.round((10000 * this.frames) / windowMs) / 10;
    this.peakFps = Math.max(this.peakFps, this.fps);
    this.irregular =
      this.late > this.frames * 0.2 && this.late < this.frames * 0.8;
    this.elapsed = this.frames = this.late = 0;
    return windowMs;
  }
}

export class AdaptiveQualityController {
  constructor(config) {
    this.settings = config.performance;
    this.monitor = new FrameRateMonitor();
    this.level = 0;
    this.autoplaySuspended = false;
    this.clear();
  }
  clear() {
    this.monitor.clear();
    this.slow = this.fast = this.critical = 0;
  }
  get profile() {
    return RenderQualityProfiles[this.level];
  }
  sample(ms) {
    const p = this.settings;
    const elapsed = this.monitor.sample(ms);
    if (!elapsed || !p.adaptiveQuality) return;
    const { fps, peakFps, irregular } = this.monitor;
    // Estimate available cadence from completed windows, not the nominal display rate.
    const capacity = Math.min(
      p.targetFps,
      Math.max(p.criticalFps + p.hysteresisFps, peakFps),
    );
    const step = (p.warningFps - p.criticalFps) / 5;
    const limits = [
      p.warningFps,
      p.warningFps - 2 * step,
      p.warningFps - 4 * step,
      p.criticalFps,
    ];
    const load = irregular ? fps - p.hysteresisFps : fps;
    const desired = limits.filter((limit) => load < limit).length;
    const emergency = fps < p.criticalFps;
    this.critical = fps < p.minimumFps ? this.critical + elapsed : 0;
    this.slow = desired > this.level ? this.slow + elapsed : 0;
    const recovery = this.autoplaySuspended
      ? p.minimumFps + p.hysteresisFps
      : this.level === 0
        ? Infinity
        : Math.min(capacity, limits[this.level - 1] + p.hysteresisFps);
    this.fast =
      !irregular &&
      fps >= recovery &&
      (this.autoplaySuspended || desired < this.level)
        ? this.fast + elapsed
        : 0;
    if (emergency || this.slow + 0.01 >= p.downgradeDelayMs) {
      this.level = Math.max(this.level, desired);
      this.slow = 0;
    }
    if (p.allowAutoplaySuspension && this.critical >= 1999.99) {
      this.autoplaySuspended = true;
      this.fast = 0;
    } else if (this.fast + 0.01 >= p.upgradeDelayMs) {
      if (this.autoplaySuspended) this.autoplaySuspended = false;
      else this.level = Math.max(0, this.level - 1);
      this.fast = 0;
    }
  }
  snapshot() {
    return {
      quality: this.profile.name,
      fps: this.monitor.fps,
      peakFps: this.monitor.peakFps,
      autoplaySuspended: this.autoplaySuspended,
    };
  }
}
