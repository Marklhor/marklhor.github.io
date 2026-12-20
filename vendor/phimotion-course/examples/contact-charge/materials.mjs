// SPDX-License-Identifier: MPL-2.0
import { coefficient, electricalResponse } from './conductivity.mjs';

// Artistic settings for this card. Other scenes can supply their own bindings.
export const materialDefaults = Object.freeze({
  materials: Object.freeze({
    insulator: 0, stone: 35, steel: 80, neutral: 100, alloy: 120, copper: 160,
  }),
  bindings: Object.freeze({
    orange: 'neutral', blue: 'alloy', button: 'copper',
    left: 'steel', right: 'steel', top: 'steel', bottom: 'steel',
  }),
});

export function cubeRole(id) {
  return id % 5 === 2 ? 'blue' : 'orange';
}

export function supportRole(kind, nx, ny) {
  if (kind !== 'wall') return kind;
  if (nx !== 0) return nx < 0 ? 'left' : 'right';
  return ny < 0 ? 'top' : 'bottom';
}

// The validated configuration is immutable and belongs to the current scene.
// No cache grows with the number of cubes, collisions or custom materials.
export function createMaterialModel(config, roleOf = cubeRole) {
  const value = role => coefficient(config, role);
  const metal = body => value(roleOf(body.id));
  function response(a, b, kind, nx, ny, out) {
    const target = b ? roleOf(b.id) : supportRole(kind, nx, ny);
    return electricalResponse(config, roleOf(a.id), target, out);
  }
  return Object.freeze({ value, metal, response });
}
