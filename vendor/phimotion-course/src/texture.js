// SPDX-License-Identifier: MPL-2.0
// Sample a square RGBA raster in row-major order. Select an actual source
// colour from the strongest alpha-weighted cluster, never a blended grey.
export function tileProfile(pixels, size) {
  const colors = Array(25).fill(null);
  let seed = 2166136261;
  for (let tile = 0; tile < 25; tile++) {
    const bins = new Map();
    const length = size / 5;
    const start = ((tile % 5) + Math.floor(tile / 5) * size) * length;
    let best = 0;
    for (let y = 0; y < length; y++)
      for (let x = 0; x < length; x++) {
        const n = (start + y * size + x) * 4;
        const a = pixels[n + 3];
        if (!a) continue;
        const rgb = (pixels[n] << 16) | (pixels[n + 1] << 8) | pixels[n + 2];
        const key = rgb & 0xf0f0f0;
        const weight = (bins.get(key) ?? 0) + a;
        bins.set(key, weight);
        if (weight > best) {
          best = weight;
          colors[tile] = rgb;
        }
      }
    seed = Math.imul(seed ^ (colors[tile] ?? -1) ^ best, 16777619) >>> 0;
  }
  const visible = colors
    .map((color, i) => (color === null ? -1 : i))
    .filter((i) => i >= 0);
  if (!visible.length) return null;
  const palette = colors.map((color, i) => {
    if (color === null) {
      const distance = (j) =>
        ((i % 5) - (j % 5)) ** 2 + (Math.floor(i / 5) - Math.floor(j / 5)) ** 2;
      const nearest = visible.reduce((a, b) =>
        distance(a) <= distance(b) ? a : b,
      );
      color = colors[nearest];
    }
    return "#" + color.toString(16).padStart(6, "0");
  });
  return { palette, visible, seed: seed % 1000003 };
}
