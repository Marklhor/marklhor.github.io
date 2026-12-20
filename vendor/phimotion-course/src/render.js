// SPDX-License-Identifier: MPL-2.0
import { cube } from "./cube.js";
import {
  cycleProgress,
  dragProgress,
  streamRanks,
  flightDistance,
  explosion,
  streamPhase,
  fragmentPhase,
  sweepProgress,
  tileProfile,
  golden,
  random,
  clamp,
  smooth,
  scatter,
} from "./domain.js";
// The SVG remains the source of truth. Only whole icons use this cache.
function discardIcon(surface) {
  surface.oncontextlost = null;
  surface.width = 0;
}

function clearIcons(scene) {
  scene.iconCache?.forEach(({ surface }) => discardIcon(surface));
  if (scene.staging) discardIcon(scene.staging);
  scene.staging = scene.iconCache = null;
}

function drawIcon(ctx, scene, img, x, y, w, h) {
  const { strategy, maxEntries, stagingSize, padding } = scene.config.rendering.textures;
  const ratio = scene.ratio ?? 1;
  const left = Math.floor(x * ratio), top = Math.floor(y * ratio);
  const dx = x * ratio - left, dy = y * ratio - top;
  const width = Math.ceil(w * ratio + dx), height = Math.ceil(h * ratio + dy);
  if (strategy === "direct" || scene.directIcons || !img.ownerDocument ||
      Math.max(width, height) + 2 * padding > stagingSize ||
      Math.min(width, height) <= 0 ||
      (strategy === "auto" && (!scene.ratio || scene.images.length > maxEntries)))
    return ctx.drawImage(img, x, y, w, h);

  const cache = (scene.iconCache ??= new Map());
  const src = img.currentSrc || img.src;
  let entry = cache.get(img);
  if (!entry || entry.src !== src || entry.ratio !== ratio ||
      entry.dx !== dx || entry.dy !== dy || entry.w !== w || entry.h !== h) {
    // Drop the stale or oldest allocation before creating another surface.
    if (entry || cache.size >= maxEntries) {
      const key = entry ? img : cache.keys().next().value;
      discardIcon(cache.get(key).surface);
      cache.delete(key);
    }
    let surface;
    try {
      const create = () => {
        const canvas = img.ownerDocument.createElement("canvas");
        canvas.oncontextlost = () => {
          scene.directIcons = true;
          clearIcons(scene);
        };
        return canvas;
      };
      surface = create();
      surface.width = width;
      surface.height = height;
      const tile = surface.getContext("2d", { willReadFrequently: true });
      if (!scene.staging) {
        scene.staging = create();
        scene.staging.width = scene.staging.height = stagingSize;
      }
      const stage = scene.staging.getContext("2d");
      stage.setTransform(1, 0, 0, 1, 0, 0);
      stage.clearRect(0, 0, stagingSize, stagingSize);
      stage.setTransform(ratio, 0, 0, ratio, 0, 0);
      stage.drawImage(img, (dx + padding) / ratio, (dy + padding) / ratio, w, h);
      tile.drawImage(scene.staging, padding, padding, width, height, 0, 0, width, height);
      entry = { surface, src, ratio, dx, dy, w, h };
      cache.set(img, entry);
    } catch {
      if (surface) discardIcon(surface);
      clearIcons(scene);
      scene.directIcons = true;
      return ctx.drawImage(img, x, y, w, h);
    }
  }
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(entry.surface, left, top);
  ctx.restore();
}

function releaseSheet(sheet) {
  if (sheet.close) sheet.close();
  else sheet.width = 0;
}

// Profile and sheet maps are scene-local and bounded by the fixed image pool.
// Only internally allocated surfaces are released, never the source images.
export function releaseSurfaces(scene) {
  clearIcons(scene);
  scene.sheets?.forEach(releaseSheet);
  scene.profiles?.forEach(({ raster }) => { raster.width = 0; });
  scene.profiles = scene.sheets = null;
}

// One surface per image and scene. Keep the 80px analysis unchanged, then
// reuse its storage for all 25 crops only when the image actually breaks up.
function profileFor(scene, img, draw = false) {
  if (!img?.ownerDocument) return null;
  const profiles = (scene.profiles ??= new Map());
  const src = img.currentSrc || img.src;
  let profile = profiles.get(img);
  if (!profile || profile.src !== src) {
    const raster = profile?.raster ?? img.ownerDocument.createElement("canvas");
    raster.width = raster.height = 80;
    const ctx = raster.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw Error("Texture unavailable");
    ctx.drawImage(img, 0, 0, 80, 80);
    let colors;
    try {
      colors = tileProfile(ctx.getImageData(0, 0, 80, 80).data, 80);
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
    profile = { ...colors, src, raster, ctx };
    profiles.set(img, profile);
    const previous = scene.sheets?.get(img);
    if (previous) releaseSheet(previous);
    scene.sheets?.delete(img);
  }
  if (draw && profile.raster.width === 80) {
    profile.raster.width = profile.raster.height = 160;
    profile.ctx.drawImage(img, 0, 0, 160, 160);
  }
  return profile;
}
// Cache one shaded pose per fragment for whole-row sweeps. The normal
// single-icon renderer still projects every face independently.
function sweepSheet(scene, img, profile) {
  const sheets = (scene.sheets ??= new Map());
  if (sheets.has(img)) return sheets.get(img);
  const surface =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(160, 160)
      : document.createElement("canvas");
  surface.width = surface.height = 160;
  const ctx = surface.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  for (let i = 0; i < 25; i++) {
    const angle =
      (0.32 + random(i + 7 + (profile?.seed ?? 0)) * 0.82) * (i % 2 ? 1 : -1);
    cube(
      ctx,
      img,
      i,
      (i % 5) * 32 + 16,
      Math.floor(i / 5) * 32 + 16,
      16,
      16,
      angle,
      1,
      scene.config,
      0.2,
      0,
      profile,
    );
  }
  const sheet = surface.transferToImageBitmap?.() ?? surface;
  sheets.set(img, sheet);
  return sheet;
}

// Crop only the tiles that have landed. Shared device-pixel edges prevent
// translucent seams, and source coordinates preserve the full logo's scale.
function drawLanded(ctx, img, mask, x, y, w, h, ratio) {
  const edge = (start, size, i) =>
    i === 0
      ? start
      : i === 5
        ? start + size
        : Math.round((start + (size * i) / 5) * ratio) / ratio;
  const sx = (img.naturalWidth ?? img.width) / w,
    sy = (img.naturalHeight ?? img.height) / h;
  ctx.save();
  ctx.globalCompositeOperation = "destination-over";
  for (let row = 0; row < 5; row++) {
    const top = edge(y, h, row),
      bottom = edge(y, h, row + 1);
    for (let col = 0; col < 5;) {
      if (!(mask & (1 << (row * 5 + col)))) {
        col++;
        continue;
      }
      const left = edge(x, w, col);
      do {
        col++;
      } while (col < 5 && mask & (1 << (row * 5 + col)));
      const right = edge(x, w, col);
      ctx.drawImage(
        img,
        (left - x) * sx,
        (top - y) * sy,
        (right - left) * sx,
        (bottom - top) * sy,
        left,
        top,
        right - left,
        bottom - top,
      );
    }
  }
  ctx.restore();
}

export function render(ctx, scene) {
  const {
    width,
    height,
    detail = 0,
    boxes,
    images,
    config,
    phase,
    order,
    next,
    mode,
    progress,
    pointer,
    reverse,
    offsets,
  } = scene;
  // The backing store rounds fractional CSS dimensions up to whole pixels.
  // Clear it in device space, including the last row and column.
  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  const cloud = scene.cloud;
  cloud?.centers.fill(NaN);
  const brush = scene.brush;
  const vx = brush ? brush.x - brush.startX : 0;
  const vy = brush ? brush.y - brush.startY : 0;
  const length2 = vx * vx + vy * vy;
  const targetX = width * config.targetX,
    targetY = height * config.targetY + 8;
  // Only the icon currently under the pointer can leave motion streaks.
  const trailId =
    mode === "manual" && pointer && !reverse && detail < 2 ? scene.active : -1;
  const previous = (scene.trail ??= new Float32Array(50));
  const continuing = trailId >= 0 && scene.trailId === trailId;
  scene.trailId = trailId;
  // Limit dynamic face projection when several logos are returning together.
  const groupBusy =
    mode === "manual" && progress.reduce((n, value) => n + (value > 0), 0) > 3;
  for (let k = 0; k < images.length; k++) {
    const frozen = scene.base && !scene.base.touched.has(k);
    const layout = frozen ? scene.base.order : order;
    const start = boxes[layout[k]],
      end = boxes[next[k]];
    const pose = frozen ? scene.base : scene;
    const { mode, egg, clock, reverse, active } = pose;
    const busy = frozen ? pose.busy : groupBusy;
    const origin = pose.origins[k];
    const raw =
      mode === "auto"
        ? !config.orderedCycle && layout[k] === next[k]
          ? 0
          : cycleProgress(phase, k, config.orderedCycle ? images.length : 0)
        : pose.progress[k];
    // Ease fresh drags in both directions without resetting an interrupted return.
    const dragged = mode === "manual" && origin.dragRate > 0;
    const initial = !dragged
      ? raw
      : origin.launch != null
        ? sweepProgress(origin, clock, config.returnMs, config.coastMs) *
          (1 - reverse)
        : dragProgress(origin, raw);
    // Finish incoming textures in their destination slots, rewind departures.
    const settling = frozen && pose.returnStart != null;
    const homeward = settling
      ? smooth(clamp((scene.clock - pose.returnStart) / config.returnMs))
      : 0;
    const goal = mode === "auto" && initial > 0.5 ? 1 : 0;
    const t = initial + (goal - initial) * homeward;
    const rebuild = mode === "auto" && t > 0.5;
    const img =
      (rebuild || (!frozen && scene.base?.mode === "auto" && order === next)) &&
      scene.incoming?.id === k
        ? scene.incoming.image
        : images[k];
    cloud?.bindTexture(k, img);
    const effect = img.dataset?.pmEffect;
    const slot = boxes[k];
    let home = slot;
    if (slot.contain) {
      const scale = Math.min(
        slot.w / img.naturalWidth,
        slot.h / img.naturalHeight,
      );
      const w = img.naturalWidth * scale,
        h = img.naturalHeight * scale;
      home = {
        x: slot.x + (slot.w - w) / 2,
        y: slot.y + (slot.h - h) / 2,
        w,
        h,
      };
    }
    const box = rebuild ? end : start;
    // The slot determines the available space, never the texture's aspect ratio.
    const fit = Math.min(1, box.w / home.w, box.h / home.h);
    const pressed = boxes[scene.pressed] === box;
    // A rewind assembles in the visible slot, including after a permutation.
    const w = home.w * fit,
      h = home.h * fit;
    const x = box.x + (box.w - w) / 2;
    const y = box.y + (box.h - h) / 2;
    if (cloud?.grip?.surfaces)
      cloud.surface(k, x, y, w, h, profileFor(scene, img)?.visible);
    // A quick sweep can trigger a group effect before any cube has detached.
    const wave = egg.ids.has(k) ? egg.strength * (1 - homeward) : 0;
    const special = wave * smooth(clamp((t - 0.09) / 0.17));
    if (mode === "auto" && (t === 0 || t === 1)) origin.tiles = null;
    const missing = cloud?.masks?.[k] ?? 0;
    const complete = !special && (t <= 1e-12 || (t === 1 && rebuild));
    if (complete && !missing) {
      offsets?.fill(0, k * 50, (k + 1) * 50);
      // Highlight completion without ever enlarging the assembled logo.
      const pulse = detail < 2 ? clamp(1 - (clock - origin.finished) / 377) : 0;
      if (pressed || pulse) {
        ctx.save();
        ctx.filter = "brightness(" + (pressed ? 1.1 : 1 + 0.06 * pulse) + ")";
      }
      drawIcon(ctx, scene, img, x, y, w, h);
      if (pressed || pulse) ctx.restore();
      continue;
    }
    // Each source cell is drawn exactly once, in place or on its cube.
    let landed = 0;
    const departure = mode === "auto" ? t * 2 : t;
    const profile = profileFor(scene, img, true);
    const seed = profile?.seed ?? 0;
    const streams =
      config.gravityEnabled &&
      config.gravityStrength > 0 &&
      !rebuild &&
      (dragged || mode === "auto" || origin.ranks)
        ? (origin.ranks ??= streamRanks(origin, profile?.visible, seed))
        : null;
    // Keep detail on the touched icon longer than on returning neighbours.
    const focused =
      mode === "manual" &&
      k === active &&
      config.performance.prioritizeInteraction;
    const lod = focused ? Math.max(0, detail - 1) : detail;
    const cached =
      !rebuild &&
      !(streams && !busy && initial < 0.1) &&
      (lod >= 2 ||
        (lod === 1 && (mode === "manual" || k % 2 === 0)) ||
        (mode === "manual" &&
          ((origin.launch != null && initial < 0.18) ||
            (busy && k !== active))));
    const sheet = cached && !config.fragmentPalette && lod < 4 ? sweepSheet(scene, img, profile) : null;
    for (let i = 0; i < 25; i++) {
      const j = k * 25 + i,
        tile = profile ? seed + i : j,
        row = Math.floor(i / 5),
        col = i % 5;
      let px = x + ((col + 0.5) * w) / 5,
        py = y + ((row + 0.5) * h) / 5;
      let rotation,
        alpha,
        u,
        size = 1;
      const piece = missing & (1 << i) ? cloud.owned.get(j) : null;
      if (complete) {
        if (!piece) {
          landed |= 1 << i;
          continue;
        }
        u = rotation = 0;
        alpha = 1;
      } else if (rebuild) {
        const rowStart = [7, 4, 2, 1, 0][row] / 13;
        const stagger =
          effect === "steps" ? col / 4 : random(tile + config.seed);
        const startTime = rowStart + stagger * 0.055;
        // Transparent corners must land with the visible part of the last row.
        const endTime = row === 0 ? 1 : startTime + 0.39;
        u = 1 - clamp(((t - 0.5) * 2 - startTime) / (endTime - startTime));
        px += (random(tile) * 2 - 1) * w * u;
        // Reserve room for a rotating cube at the lower canvas edge.
        const margin = h * 0.18;
        const rise = Math.min(h, Math.max(0, height - py - margin));
        py += rise * u - h * 0.12 * Math.sin(u * 6) * clamp(1 - u * 3);
        if (row === 0) py -= h * 0.23 * Math.sin(Math.PI * u);
        rotation = u * 2;
        alpha = 1 - u * u;
      } else {
        if (streams) {
          const rank = streams[i];
          u = dragged
            ? fragmentPhase(origin, departure, rank, clock, config) *
              (origin.settleMs != null && clock >= origin.landing
                ? (1 - reverse) * (1 - homeward)
                : 1)
            : streamPhase(departure, rank, origin.wave ?? 0, config);
          // Start with the original radial burst. A common acceleration then
          // stretches the gaps along the flight axis without grouping tiles.
          const [, dx, dy, r] = explosion(i, u, origin.energy, seed);
          const travel = flightDistance(u, config);
          const arc = Math.sin(Math.PI * u);
          const curve = config.streamCurvature * arc * (1 + 1.6 * (1 - u) ** 3);
          const jitter = 1 + config.streamSpread * (random(tile) - 0.5);
          const spread = config.spread * jitter;
          const turn =
            config.orbitalDirection * config.orbitalStrength * golden * arc * u;
          const impulse = Math.sin(Math.PI * clamp(u * 6)) * 0.12;
          px +=
            (targetX - px) * travel +
            w * (dx * spread + (origin.x - (col + 0.5) / 5) * impulse + turn);
          py +=
            (targetY - py) * travel +
            h *
              (dy * 0.76 * spread +
                (origin.y - (row + 0.5) / 5) * impulse -
                curve * config.streamLift);
          rotation = r;
          const approach = smooth(
            clamp(
              (u - 1 + config.absorptionRadius * 3) /
                (3 * config.absorptionRadius),
            ),
          );
          const orbit = dragged ? approach : 0;
          const angle =
            golden * i +
            config.orbitalDirection * (clock - (origin.delay ?? 0)) * 0.002;
          const radius = Math.min(12, targetY * 0.6) * orbit;
          px += Math.cos(angle) * radius;
          py += Math.sin(angle) * radius;
          alpha =
            1 - approach + orbit * (config.gravityVisualEffect ? 0.88 : 0.58);
          size = 1 - 0.36 * approach;
        } else {
          // Brief crossings can end before the random stagger has elapsed.
          const first =
            dragged &&
            Math.min(4, Math.floor(origin.x * 5)) === col &&
            Math.min(4, Math.floor(origin.y * 5)) === row;
          const delay = first
            ? 0
            : (random(tile + config.seed) * 0.035) / origin.energy;
          const fraction = clamp((departure - delay) / (1 - delay));
          const [f, dx, dy, r, opacity] = scatter(
            i,
            fraction,
            origin.x,
            origin.y,
            origin.energy,
            seed,
          );
          u = f;
          rotation = r;
          alpha = opacity;
          const pull = Math.sin(Math.PI * clamp(fraction * 6));
          // Automatic and manual playback share one trajectory.
          const travel = f;
          px +=
            (targetX - px) * travel +
            dx * w * config.spread +
            (origin.x - (col + 0.5) / 5) * w * 0.12 * pull;
          py +=
            (targetY - py) * travel +
            dy * h * 0.76 +
            (origin.y - (row + 0.5) / 5) * h * 0.12 * pull;
          if (t === 1 && active === k) {
            px += Math.cos(i * golden + clock * 0.002) * 12;
            py += Math.sin(i * golden + clock * 0.002) * 12;
            alpha = 0.18;
          }
        }
      }
      const a = i * 6;
      if (
        !piece &&
        !rebuild &&
        u === 0 &&
        !special &&
        !(origin.bridge != null && origin.tiles?.[a + 4])
      ) {
        if (mode === "auto" && origin.tiles) origin.tiles[a + 4] = 0;
        landed |= 1 << i;
        offsets[j * 2] = offsets[j * 2 + 1] = 0;
        continue;
      }
      if (effect) {
        const envelope = Math.sin(Math.PI * u);
        if (effect === "float")
          py -= h * 0.1 * envelope * Math.sin(3 * Math.PI * u);
        if (!rebuild && effect === "radial") {
          px += (col - 2) * w * 0.07 * envelope;
          py += (row - 2) * h * 0.07 * envelope;
        }
        if (!rebuild && effect === "spiral") {
          px -= (row - 2) * w * 0.08 * envelope;
          py += (col - 2) * h * 0.08 * envelope;
          rotation += envelope * 0.4;
        }
      }
      if (special) {
        const bloom =
          egg.level === 13 ? clamp((clock - egg.start) / egg.duration) : 0;
        const a =
            j * golden +
            clock * 0.001 +
            (bloom > 0.3
              ? (j % 2 ? 1 : -1) * Math.sin(bloom * Math.PI) * 2
              : 0),
          rad =
            Math.sqrt((j + 1) / (25 * images.length)) *
            Math.min(width * 0.4, height * 0.35) *
            (1 + 0.22 * Math.sin(5 * a) * Math.sin(bloom * Math.PI));
        if (egg.level >= 8) {
          px += (width * 0.5 + Math.cos(a) * rad - px) * special;
          py += (height * 0.45 + Math.sin(a) * rad - py) * special;
        } else py += Math.sin(a) * special * 12;
        alpha += (1 - alpha) * special;
        rotation += Math.sin(a) * special;
      }
      // The automatic rebuild follows rows, while a drag follows a spiral.
      // Carry the current tile pose across the handover, before pointer forces.
      let detached = smooth(clamp(u / (rebuild ? 0.3 : 0.08)));
      if (mode === "auto" || origin.bridge != null) {
        if (mode === "auto") {
          const tiles = (origin.tiles ??= new Float32Array(150));
          tiles[a] = px / width;
          tiles[a + 1] = py / height;
          tiles[a + 2] = rotation;
          tiles[a + 3] = alpha;
          tiles[a + 4] = size;
          tiles[a + 5] = detached;
        } else if (origin.tiles) {
          const mix = smooth(clamp((clock - origin.bridge) / 240)),
            tiles = origin.tiles;
          if (mix === 1) {
            origin.tiles = null;
            origin.bridge = null;
          } else if (tiles[a + 4]) {
            detached += (tiles[a + 5] - detached) * (1 - mix);
            px += (tiles[a] * width - px) * (1 - mix);
            py += (tiles[a + 1] * height - py) * (1 - mix);
            rotation += (tiles[a + 2] - rotation) * (1 - mix);
            alpha += (tiles[a + 3] - alpha) * (1 - mix);
            size += (tiles[a + 4] - size) * (1 - mix);
          }
        }
      }
      // Project onto the swept segment so a fast stroke cannot skip a cube.
      const offset = j * 2;
      const spin = k === scene.active ? pointer?.spin : 0;
      const field = brush ?? (k === scene.active ? pointer : null);

      let tx = 0,
        ty = 0;
      if (!piece && field && detached && alpha > 0) {
        const t = length2
          ? clamp(
              ((px - field.startX) * vx + (py - field.startY) * vy) / length2,
            )
          : 1;
        const dx = px - field.x + (1 - t) * vx;
        const dy = py - field.y + (1 - t) * vy;
        const radius = spin ? 144 : (field.radius ?? config.repelRadius ?? 48);
        const d2 = dx * dx + dy * dy;
        if (d2 < radius * radius) {
          const d = Math.sqrt(d2);
          const angle =
            (d > 0.001 ? Math.atan2(dy, dx) : j * golden) + (spin || 0);
          const force = (spin ? 34 : radius * 0.72) * smooth(1 - d / radius);
          tx = Math.cos(angle) * force;
          ty = Math.sin(angle) * force;
        }
      }
      const shift =
        !piece && detached && alpha > 0
          ? cloud?.displacement(j, px, py, width, height)
          : null;
      if (shift) {
        [tx, ty] = shift;
        rotation += (shift[3] ?? 0) * detached;
      }
      const blend = clamp(scene.delta / (shift?.[2] ?? (tx || ty ? 48 : 110)));
      offsets[offset] += (tx - offsets[offset]) * blend;
      offsets[offset + 1] += (ty - offsets[offset + 1]) * blend;
      // Finish the return exactly, including when a paused frame goes idle.
      if (
        !tx &&
        !ty &&
        Math.abs(offsets[offset]) < 0.1 &&
        Math.abs(offsets[offset + 1]) < 0.1
      ) {
        offsets[offset] = offsets[offset + 1] = 0;
      }
      px += offsets[offset] * detached;
      py += offsets[offset + 1] * detached;
      if (piece) {
        const weight = cloud.carry(
          j,
          piece,
          scene.delta,
          width,
          height,
          px,
          py,
        );
        if (config.fragmentReturn?.enabled) {
          px = piece.x;
          py = piece.y;
        } else {
          const travel =
            piece.elapsed === null ? 0 : piece.elapsed / piece.duration;
          px += (piece.x + (piece.vx ?? 0) * travel - px) * weight;
          py += (piece.y + (piece.vy ?? 0) * travel - py) * weight;
        }
        rotation += (piece.angle - rotation) * weight;
        alpha += (1 - alpha) * weight;
        size += (1 - size) * weight;
        u += (1 - u) * weight;
        detached += (1 - detached) * weight;
      }
      if (cloud && (piece || (detached > 0.25 && alpha > 0.06))) {
        cloud.radii[j] = Math.min(w, h) * 0.08;
        cloud.centers[offset] = px;
        cloud.centers[offset + 1] = py;
      }
      const force =
        detached *
        clamp((Math.abs(offsets[offset]) + Math.abs(offsets[offset + 1])) / 42);
      if (!piece && k === trailId) {
        const lastX = previous[i * 2],
          lastY = previous[i * 2 + 1];
        previous[i * 2] = px;
        previous[i * 2 + 1] = py;
        const distance = Math.hypot(px - lastX, py - lastY);
        if (continuing && alpha > 0 && distance > 0.5 && distance < w / 2) {
          ctx.save();
          ctx.globalAlpha = 0.16 * alpha * clamp(distance / 4);
          ctx.strokeStyle = profile?.palette?.[i] ?? config.theme[3];
          ctx.lineWidth = Math.min(3, w / 20);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(lastX, lastY);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.restore();
        }
      }
      const tw = (w * size) / 5,
        th = (h * size) / 5;
      // Keep each fragment's hue stable across capture, return and LOD changes.
      const tint = config.fragmentPalette ? smooth(clamp(u / 0.18)) : 0;
      const hue = tint ? 2 * ((k + ((i * 13) % 25 < 9 ? 1 : 0)) % 2) : 0;
      // Inexpensive flat tiles preserve the exact texture at assembly.
      if ((cached && config.fragmentPalette) || (rebuild && lod >= 2) || lod === 4 || (!rebuild && u < 0.045)) {
        if (alpha > 0) {
          const source = profile?.raster ?? img;
          const sw = (source.naturalWidth ?? source.width) / 5,
            sh = (source.naturalHeight ?? source.height) / 5;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(px, py);
          if (lod < 4) ctx.rotate(rotation * 0.36);
          if (tint < 1) ctx.drawImage(
            source,
            col * sw,
            row * sh,
            sw,
            sh,
            -tw / 2,
            -th / 2,
            tw,
            th,
          );
          if (tint) {
            ctx.globalAlpha = alpha * tint;
            ctx.fillStyle = config.fragmentPalette[hue];
            ctx.fillRect(-tw / 2, -th / 2, tw, th);
          }
          ctx.restore();
        }
        continue;
      }
      if (sheet && !piece) {
        if (alpha > 0) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(px, py);
          if (lod < 3) ctx.rotate(rotation * 0.55);
          ctx.drawImage(
            sheet,
            col * 32,
            row * 32,
            32,
            32,
            -tw,
            -th,
            2 * tw,
            2 * th,
          );
          ctx.restore();
        }
        continue;
      }
      cube(
        ctx,
        img,
        i,
        px,
        py,
        tw,
        th,
        rotation + force * 0.45,
        alpha,
        config,
        u,
        lod === 0 ? force * 0.3 : 0,
        profile,
        rebuild ? smooth(clamp(u / 0.24)) : 1,
        hue,
        tint,
      );
    }
    if (landed) {
      if (pressed) ctx.filter = "brightness(1.1)";
      drawLanded(
        ctx,
        profile?.raster ?? img,
        landed,
        x,
        y,
        w,
        h,
        scene.ratio ?? 1,
      );
      if (pressed) ctx.filter = "none";
    }
  }
  cloud?.prune();
}
