// SPDX-License-Identifier: MPL-2.0
export const MarklhorTheme = Object.freeze([
  "#e98232",
  "#8dbcf4",
  "#b19be8",
  "#ffab65",
  "#afca91",
  "#e5e8ef",
  "#1c2029",
]);
export const PerformanceDefaults = Object.freeze({
  adaptiveQuality: true,
  adaptiveResolution: true,
  resolutionDownMs: 2000,
  resolutionUpMs: 8000,
  targetFps: 60,
  warningFps: 50,
  criticalFps: 25,
  minimumFps: 15,
  downgradeDelayMs: 1000,
  upgradeDelayMs: 3000,
  hysteresisFps: 5,
  prioritizeInteraction: true,
  allowInteractionSuspension: false,
  allowAutoplaySuspension: true,
});

function requireRecord(value) {
  if (
    !value ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
    throw new TypeError("settings");
}
export function performanceOptions(overrides, legacy) {
  requireRecord(overrides);
  const p = { ...PerformanceDefaults };
  if (legacy.suspendFps !== undefined) p.warningFps = legacy.suspendFps;
  if (legacy.resumeFps !== undefined)
    p.hysteresisFps = legacy.resumeFps - (overrides.warningFps ?? p.warningFps);
  for (const [key, value] of Object.entries(overrides)) {
    if (!Object.hasOwn(p, key) || typeof value !== typeof p[key])
      throw new TypeError(key);
    if (
      typeof value === "number" &&
      (!Number.isFinite(value) ||
        value <= 0 ||
        value > (key.endsWith("Ms") ? 120000 : 240))
    )
      throw new RangeError(key);
    p[key] = value;
  }
  if (
    p.hysteresisFps <= 0 ||
    p.allowInteractionSuspension ||
    p.minimumFps >= p.criticalFps ||
    p.criticalFps >= p.warningFps ||
    p.warningFps + p.hysteresisFps > p.targetFps
  )
    throw new RangeError("performance thresholds");
  return Object.freeze(p);
}
const cloudDefaults = Object.freeze({
  enabled: false,
  duringPlayback: true,
  duringPause: false,
  duringFreePlay: true,
  maxAffectedIcons: 2,
  contactMode: "visibleCells",
});
function cloudOptions(input = {}) {
  requireRecord(input);
  const c = { ...cloudDefaults };
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(c, key) || typeof value !== typeof c[key])
      throw new TypeError(key);
    c[key] = value;
  }
  if (
    !Number.isInteger(c.maxAffectedIcons) ||
    c.maxAffectedIcons < 1 ||
    c.maxAffectedIcons > 2 ||
    c.contactMode !== "visibleCells"
  )
    throw new RangeError("cloudInteraction");
  return Object.freeze(c);
}
const returnDefaults = Object.freeze({
  enabled: false,
  minDurationMs: 987,
  maxDurationMs: 4181,
  releaseMs: 233,
  landingMs: 377,
  distanceExponent: 0.75,
  inertia: 0.65,
  curvature: 0.18,
  orbitalInfluence: 0.12,
  durationVariation: 0.05,
  interception: true,
  mouseCatchRadius: 12,
  touchCatchRadius: 24,
});
function returnOptions(input = {}) {
  requireRecord(input);
  const c = { ...returnDefaults };
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(c, key) || typeof value !== typeof c[key])
      throw new TypeError(key);
    if (typeof value === "number") {
      const [min, max] = key.endsWith("Ms")
        ? [50, 10000]
        : key.endsWith("Radius")
          ? [1, 64]
          : key === "distanceExponent"
            ? [0.25, 2]
            : key === "durationVariation"
              ? [0, 0.05]
              : [0, 1];
      if (!Number.isFinite(value) || value < min || value > max)
        throw new RangeError(key);
    }
    c[key] = value;
  }
  if (
    c.minDurationMs > c.maxDurationMs ||
    c.releaseMs + c.landingMs > c.minDurationMs
  )
    throw new RangeError("fragmentReturn");
  return Object.freeze(c);
}
const textureDefaults = Object.freeze({
  strategy: "auto",
  maxEntries: 24,
  stagingSize: 192,
  padding: 4,
});
function renderingOptions(input = {}) {
  requireRecord(input);
  for (const key of Object.keys(input))
    if (key !== "textures") throw new TypeError(key);
  const { textures = {} } = input;
  requireRecord(textures);
  const policy = { ...textureDefaults };
  for (const [key, value] of Object.entries(textures)) {
    if (!Object.hasOwn(policy, key)) throw new TypeError(key);
    if (key === "strategy") {
      if (!["auto", "adaptive", "direct"].includes(value)) throw new TypeError(key);
    } else {
      const [min, max] = { maxEntries: [1, 64], stagingSize: [64, 256], padding: [0, 8] }[key];
      if (!Number.isInteger(value) || value < min || value > max)
        throw new RangeError(key);
    }
    policy[key] = value;
  }
  return Object.freeze({ textures: Object.freeze(policy) });
}
export const MarklhorPreset = Object.freeze({
  rendering: renderingOptions(),
  fragmentReturn: returnDefaults,
  cloudInteraction: cloudDefaults,
  performance: PerformanceDefaults,
  gravityEnabled: true,
  gravityStrength: 1,
  gravityFalloff: 1.6,
  gravitySoftening: 0.15,
  orbitalStrength: 0.18,
  orbitalDirection: 1,
  streamCurvature: 0.65,
  streamLift: 0.8,
  streamSpread: 0.25,
  fragmentStaggerMs: 220,
  absorptionRadius: 0.08,
  gravityVisualEffect: false,
  dragRate: 0.65,
  coastMs: 550,
  minReturnMs: 750,
  tapRiseMs: 1400,
  rewardCooldownMs: 21000,
  repelRadius: 48,
  touchRepelRadius: 64,
  grabCount: 21,
  touchGrabCount: 13,
  inertia: 1,
  spinScale: 1,
  rewardStrength: 1,
  interactive: true,
  orderedCycle: false,
  fragmentPalette: null,
  durationMs: 2584,
  returnMs: 5000,
  reverseMs: 3000,
  idleMs: 377,
  autoplayDelayMs: 0,
  grabRadius: 85,
  touchGrabRadius: 105,
  throwMs: 420,
  holdMs: 500,
  doubleMs: 250,
  dragMs: 180,
  tolerancePx: 10,
  targetX: 6 / 7,
  targetY: 0.08,
  spread: 1,
  bevel: 0.08,
  seed: 42,
  suspendFps: 50,
  resumeFps: 55,
  theme: MarklhorTheme,
});
const ranges = {
  gravityStrength: [0, 2],
  gravityFalloff: [1, 3],
  gravitySoftening: [0.05, 0.6],
  orbitalStrength: [0, 0.5],
  orbitalDirection: [-1, 1],
  streamCurvature: [0, 1],
  streamLift: [0, 1],
  streamSpread: [0, 1],
  fragmentStaggerMs: [0, 500],
  absorptionRadius: [0.02, 0.25],
  dragRate: [0.1, 2],
  coastMs: [50, 3000],
  tapRiseMs: [180, 5000],
  rewardCooldownMs: [0, 120000],
  repelRadius: [8, 180],
  touchRepelRadius: [8, 180],
  grabCount: [1, 25],
  touchGrabCount: [1, 25],
  inertia: [0, 2],
  spinScale: [0, 2],
  rewardStrength: [0, 1],
  grabRadius: [10, 240],
  touchGrabRadius: [10, 240],
  throwMs: [100, 1000],
  autoplayDelayMs: [0, 120000],
  targetX: [0, 1],
  targetY: [0, 1],
  spread: [0.1, 2],
  bevel: [0, 0.2],
  seed: [0, 1e6],
  suspendFps: [31, 59],
  resumeFps: [32, 60],
  tolerancePx: [1, 50],
};
export function options(input = {}) {
  requireRecord(input);
  const result = {
    ...MarklhorPreset,
    rendering: renderingOptions(input.rendering),
    cloudInteraction: cloudOptions(input.cloudInteraction),
    fragmentReturn: returnOptions(input.fragmentReturn),
    performance: performanceOptions(
      input.performance === undefined ? {} : input.performance,
      input,
    ),
  };
  for (const [k, v] of Object.entries(input)) {
    if (!Object.hasOwn(result, k)) throw new TypeError(k);
    if (
      k === "rendering" ||
      k === "fragmentReturn" ||
      k === "performance" ||
      k === "cloudInteraction"
    )
      continue;
    if (k === "orbitalDirection" && Math.abs(v) !== 1) throw new RangeError(k);
    if (typeof result[k] === "boolean") {
      if (typeof v !== "boolean") throw new TypeError(k);
      result[k] = v;
      continue;
    }
    if (k === "fragmentPalette" && v === null) continue;
    if (k === "theme" || k === "fragmentPalette") {
      const colors = Array.isArray(v) ? Array.from(v) : [];
      if (
        colors.length !== (k === "theme" ? 7 : 4) ||
        !colors.every(
          (s) => typeof s === "string" && /^#[a-f0-9]{6}$/i.test(s),
        )
      )
        throw new TypeError(k);
      result[k] = Object.freeze(colors);
      continue;
    }
    if (k.endsWith("Count") && !Number.isInteger(v)) throw new RangeError(k);
    const [min, max] = ranges[k] ?? [50, 120000];
    if (!Number.isFinite(v) || v < min || v > max) throw new RangeError(k);
    result[k] = v;
  }
  if (result.minReturnMs > result.returnMs) {
    if (Object.hasOwn(input, "minReturnMs"))
      throw new RangeError("minReturnMs");
    result.minReturnMs = result.returnMs;
  }
  result.suspendFps = result.performance.warningFps;
  result.resumeFps = result.suspendFps + result.performance.hysteresisFps;
  if (result.dragMs >= result.holdMs) throw new RangeError("thresholds");
  return Object.freeze(result);
}
