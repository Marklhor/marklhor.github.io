// SPDX-License-Identifier: MPL-2.0
export const corners = [
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
];
export function projectCube(w, h, r) {
  const a = Math.cos(r),
    b = Math.sin(r),
    c = Math.cos(r * 0.71),
    d = Math.sin(r * 0.71);
  return corners.map(([u, v, z]) => [
    ((u * a + z * b) * w) / 2,
    ((v * c + (u * b - z * a) * d) * h) / 2,
  ]);
}
