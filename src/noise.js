import { FLAT_R } from './constants.js';

function hash2D(ix, iy) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 1013;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h & 0x7fffffff) / 0x7fffffff;
}

function noise2D(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy), b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1), d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

export function fbm(x, y, oct = 4) {
  let v = 0, a = 1, f = 1, m = 0;
  for (let i = 0; i < oct; i++) {
    v += noise2D(x * f, y * f) * a;
    m += a; a *= 0.5; f *= 2;
  }
  return v / m;
}

export function terrainHeight(x, z) {
  const d = Math.sqrt(x * x + z * z);
  const flat = Math.max(0, 1 - d / FLAT_R);
  const n = fbm(x * 0.04 + 100, z * 0.04 + 100, 3);
  return Math.floor(n * 4.5 * (1 - flat * flat));
}

export function generateTerrainRing(innerR, outerR) {
  const blocks = [];
  const ir2 = innerR * innerR;
  const or2 = outerR * outerR;
  for (let x = -outerR; x <= outerR; x++)
    for (let z = -outerR; z <= outerR; z++) {
      const d2 = x * x + z * z;
      if (d2 > or2 || d2 < ir2) continue;
      const h = terrainHeight(x, z);
      blocks.push({ x, y: h, z, type: 'snow' });
      if (h > 0) blocks.push({ x, y: h - 1, z, type: 'dirt' });
    }
  blocks.sort((a, b) => (a.x * a.x + a.z * a.z) - (b.x * b.x + b.z * b.z));
  return blocks;
}
