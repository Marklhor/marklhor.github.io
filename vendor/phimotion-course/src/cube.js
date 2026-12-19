// SPDX-License-Identifier: MPL-2.0
import { projectCube } from "./projection.js";
const weights = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6,
];
const faces = [
  [0, 1, 2, 3],
  [5, 4, 7, 6],
  [1, 5, 6, 2],
  [4, 0, 3, 7],
  [4, 5, 1, 0],
  [3, 2, 6, 7],
];
export function cube(
  ctx,
  img,
  i,
  x,
  y,
  w,
  h,
  r,
  alpha,
  config,
  progress,
  light,
  profile,
  relief = 1,
  hue = 0,
  tint = 0,
) {
  if (alpha <= 0) return;
  const vertices = projectCube(w, h, r);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r * 0.44);
  ctx.globalAlpha = alpha;
  const base =
    profile?.palette?.[i] ??
    config.theme[weights[(i * 7 + Math.floor(config.seed)) % 25]];
  for (let j = 0; j < 6; j++) {
    const [p, q, , s] = faces[j].map((k) => vertices[k]);
    const ux = q[0] - p[0],
      uy = q[1] - p[1],
      vx = s[0] - p[0],
      vy = s[1] - p[1];
    const normal = (ux * vy - uy * vx) / (w * h);
    if (normal < 0.005) continue;
    ctx.save();
    ctx.transform(ux, uy, vx, vy, ...p);
    if (!j && tint < 1) {
      const source = profile?.raster ?? img,
        sw = (source.naturalWidth ?? source.width) / 5,
        sh = (source.naturalHeight ?? source.height) / 5;
      ctx.drawImage(
        source,
        (i % 5) * sw,
        Math.floor(i / 5) * sh,
        sw,
        sh,
        0,
        0,
        1,
        1,
      );
    }
    if (j || tint) {
      ctx.globalAlpha = alpha * (j ? relief : tint);
      ctx.fillStyle = tint
        ? config.fragmentPalette[hue + (j % 2)]
        : base;
      ctx.fillRect(0, 0, 1, 1);
      ctx.globalAlpha = alpha * relief * (1 - normal) * 0.3;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 1, 1);
    }
    const intensity = Math.min(1, Math.abs(r) * 3);
    ctx.globalAlpha =
      alpha * relief * intensity * (0.28 + light + 0.22 * Math.cos(r * 3 + j));
    const bevel = config.bevel;
    ctx.fillStyle =
      img.dataset?.pmEffect === "prism"
        ? config.theme[progress > 0.5 ? 2 : 1]
        : "#fff";
    ctx.fillRect(0, 0, 1, bevel);
    ctx.fillRect(0, 0, bevel, 1);
    ctx.fillStyle = "#101524";
    ctx.fillRect(1 - bevel, 0, bevel, 1);
    ctx.fillRect(0, 1 - bevel, 1, bevel);
    ctx.restore();
  }
  ctx.restore();
}
