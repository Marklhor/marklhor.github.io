// SPDX-License-Identifier: MPL-2.0
import { performanceOptions } from "./configuration.js";
import { AdaptiveQualityController } from "./quality.js";

const limits = Object.freeze({
  maxPixels: 2400000,
  maxPixelRatio: 2,
  maxTextureBytes: 16 * 1024 * 1024,
});

function record(value, allowed) {
  if (
    !value ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
    throw new TypeError("settings");
  for (const key of Object.keys(value))
    if (!Object.hasOwn(allowed, key)) throw new TypeError(key);
}

function positive(n) {
  return Number.isFinite(n) && n > 0;
}

// Plan equal-sized RGBA surfaces. Count integer pixels, including both rounded edges.
// No DOM allocation or frame subscription belongs in the policy layer.
function plan(width, height, dpr, count, budget, texture = null) {
  if (
    ![width, height, dpr].every(positive) ||
    !Number.isSafeInteger(count) ||
    count < 1
  )
    throw new RangeError("surface");
  if (texture && ![texture.width, texture.height].every(positive))
    throw new RangeError("texture");
  const area = Math.min(
    budget.maxPixels,
    Math.floor(budget.maxTextureBytes / (4 * count)),
  );
  if (!area || (texture && budget.maxTextureBytes < 8))
    throw new RangeError("surface budget");
  let ceiling = Math.min(
    dpr,
    budget.maxPixelRatio,
    4096 / width,
    4096 / height,
  );
  function fits(ratio) {
    const x = Math.ceil(width * ratio),
      y = Math.ceil(height * ratio);
    if (x > 4096 || y > 4096 || x * y > area) return false;
    if (!texture) return true;
    const tx = Math.ceil(texture.width * ratio),
      ty = Math.ceil(texture.height * ratio);
    return (
      tx <= 4096 &&
      ty <= 4096 &&
      tx * ty <= budget.maxPixels &&
      4 * (x * y + tx * ty) <= budget.maxTextureBytes
    );
  }
  if (!fits(ceiling)) {
    let lo = 0,
      hi = ceiling;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    ceiling = lo;
  }
  if (!(width * ceiling > 0 && height * ceiling > 0))
    throw new RangeError("density");
  if (texture && !(texture.width * ceiling > 0 && texture.height * ceiling > 0))
    throw new RangeError("texture density");
  return { width, height, count, ceiling, texture };
}

export function createPerformanceController(settings = {}) {
  record(settings, { performance: true, budget: true });
  const input = settings.budget === undefined ? {} : settings.budget;
  record(input, limits);
  const budget = { ...limits, ...input };
  for (const [key, value] of Object.entries(budget)) {
    if (
      !positive(value) ||
      value > limits[key] ||
      (key !== "maxPixelRatio" && !Number.isInteger(value)) ||
      (key === "maxTextureBytes" && value < 4)
    )
      throw new RangeError(key);
  }
  let quality = new AdaptiveQualityController({
    performance: performanceOptions(
      settings.performance === undefined ? {} : settings.performance,
      {},
    ),
  });
  let surface = null,
    held = false;
  function active() {
    if (!quality) throw new Error("disposed");
    return quality;
  }
  function getSnapshot() {
    const state = active().snapshot();
    const effectivePixelRatio = surface
      ? Math.min(surface.ceiling, quality.resolution.ratio)
      : 0;
    const width = surface ? Math.ceil(surface.width * effectivePixelRatio) : 0;
    const height = surface
      ? Math.ceil(surface.height * effectivePixelRatio)
      : 0;
    const extra = surface?.texture
      ? {
          textureWidth: Math.ceil(surface.texture.width * effectivePixelRatio),
          textureHeight: Math.ceil(
            surface.texture.height * effectivePixelRatio,
          ),
        }
      : null;
    return Object.freeze({
      ...state,
      ...extra,
      width,
      height,
      effectivePixelRatio,
      estimatedBytes: surface
        ? 4 *
          (width * height * surface.count +
            (extra ? extra.textureWidth * extra.textureHeight : 0))
        : 0,
    });
  }
  return Object.freeze({
    measure(width, height, dpr = 1, surfaces = 1) {
      active();
      surface = plan(width, height, dpr, surfaces, budget);
      return getSnapshot();
    },
    measurePair(width, height, textureWidth, textureHeight, dpr = 1) {
      active();
      surface = plan(width, height, dpr, 1, budget, {
        width: textureWidth,
        height: textureHeight,
      });
      return getSnapshot();
    },
    sample(ms) {
      active().sample(ms);
    },
    setInteraction(value) {
      active();
      if (typeof value !== "boolean") throw new TypeError("interaction");
      held = value;
    },
    commitResolution(boundary) {
      active();
      if (boundary !== "transition" && boundary !== "parked")
        throw new TypeError("boundary");
      return (
        !held && surface !== null && quality.commitResolution(surface.ceiling)
      );
    },
    getSnapshot,
    resetMeasurements() {
      active().clear();
    },
    dispose() {
      surface = quality = null;
    },
  });
}
