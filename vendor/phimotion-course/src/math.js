// SPDX-License-Identifier: MPL-2.0
export const golden = Math.PI * (3 - Math.sqrt(5));
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => x * x * (3 - 2 * x);
export const random = (i) => {
  const x = Math.sin(47.133 * i + 19) * 27491;
  return x - Math.floor(x);
};
