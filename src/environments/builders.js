// ═══════════════════════════════════════════════════════════════
// SHARED BUILDER HELPERS — compose voxel structures from primitives
// All environment files import from here.
// ═══════════════════════════════════════════════════════════════
export { sortBuild, offsetBlocks } from "../structures.js";

export function add(blocks, x, y, z, type) {
  blocks.push({ x, y, z, type });
}

export function addBox(blocks, x1, y1, z1, x2, y2, z2, type) {
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++) blocks.push({ x, y, z, type });
}

export function addFloor(blocks, x1, z1, x2, z2, y, type) {
  for (let x = x1; x <= x2; x++)
    for (let z = z1; z <= z2; z++) blocks.push({ x, y, z, type });
}

export function addWalls(blocks, x1, z1, x2, z2, y1, y2, type, opts = {}) {
  const { skip } = opts;
  for (let y = y1; y <= y2; y++)
    for (let x = x1; x <= x2; x++)
      for (let z = z1; z <= z2; z++) {
        if (x > x1 && x < x2 && z > z1 && z < z2) continue;
        if (skip && skip.has(`${x},${y},${z}`)) continue;
        blocks.push({ x, y, z, type });
      }
}

export function addPitchedRoof(
  blocks,
  x1,
  z1,
  x2,
  z2,
  yStart,
  type,
  overhang = 1,
) {
  const w = x2 - x1 + 1;
  for (let r = 0; r <= Math.ceil(w / 2); r++) {
    const xL = x1 + r,
      xR = x2 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = z1 - overhang; z <= z2 + overhang; z++)
        blocks.push({ x, y: yStart + r, z, type });
  }
}

export function addColumn(blocks, x, z, y1, y2, type) {
  for (let y = y1; y <= y2; y++) blocks.push({ x, y, z, type });
}

// Flat roof with optional overhang
export function addFlatRoof(blocks, x1, z1, x2, z2, y, type, overhang = 0) {
  for (let x = x1 - overhang; x <= x2 + overhang; x++)
    for (let z = z1 - overhang; z <= z2 + overhang; z++)
      blocks.push({ x, y, z, type });
}

// Ring of blocks at given y (for towers, arenas)
export function addRing(blocks, cx, cz, r, y, type) {
  for (let x = cx - r; x <= cx + r; x++)
    for (let z = cz - r; z <= cz + r; z++) {
      const dx = x - cx,
        dz = z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 <= r * r && d2 >= (r - 1) * (r - 1))
        blocks.push({ x, y, z, type });
    }
}

// Filled disc at given y
export function addDisc(blocks, cx, cz, r, y, type) {
  for (let x = cx - r; x <= cx + r; x++)
    for (let z = cz - r; z <= cz + r; z++)
      if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r)
        blocks.push({ x, y, z, type });
}

// Arch opening (clears blocks in an arch shape)
export function addArch(blocks, cx, y1, z, width, height, type) {
  const hw = Math.floor(width / 2);
  for (let x = cx - hw; x <= cx + hw; x++)
    for (let y = y1; y < y1 + height; y++) {
      const dx = Math.abs(x - cx) / hw;
      const dy = (y - y1) / height;
      if (dy > 0.6 && dx * dx + (1 - dy) * (1 - dy) * 4 > 1) continue;
      blocks.push({ x, y, z, type });
    }
}
