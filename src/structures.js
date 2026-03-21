export function sortBuild(blocks) {
  return [...blocks].sort((a, b) =>
    a.y !== b.y ? a.y - b.y : a.z !== b.z ? a.z - b.z : a.x - b.x
  );
}

export function offsetBlocks(blocks, wx, wy, wz) {
  if (!blocks.length) return blocks;
  let mnX = Infinity, mxX = -Infinity, mnZ = Infinity, mxZ = -Infinity;
  for (const b of blocks) {
    if (b.x < mnX) mnX = b.x; if (b.x > mxX) mxX = b.x;
    if (b.z < mnZ) mnZ = b.z; if (b.z > mxZ) mxZ = b.z;
  }
  const cx = Math.floor((mnX + mxX) / 2);
  const cz = Math.floor((mnZ + mxZ) / 2);
  return blocks.map(b => ({
    x: b.x - cx + wx, y: b.y + wy, z: b.z - cz + wz, type: b.type
  }));
}

export function smallCottage() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  const W = 7, D = 6, H = 4;

  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) a(x, 0, z, 'stone');

  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        if (z === 0 && x === 3 && y <= 2) continue;
        if (y >= 2 && y <= 3) {
          if (z === 0 && (x === 1 || x === 5)) { a(x, y, z, 'glass'); continue; }
          if (z === D - 1 && (x === 1 || x === 5)) { a(x, y, z, 'glass'); continue; }
          if (x === 0 && z === 3) { a(x, y, z, 'glass'); continue; }
          if (x === W - 1 && z === 3) { a(x, y, z, 'glass'); continue; }
        }
        const corner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        a(x, y, z, corner ? 'spruce_wood' : 'oak_planks');
      }

  for (let r = 0; r <= 3; r++) {
    const xL = r, xR = W - 1 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = -1; z <= D; z++) a(x, H + 1 + r, z, 'snow');
  }

  a(5, H + 1, 1, 'stone'); a(5, H + 2, 1, 'stone'); a(5, H + 3, 1, 'stone');
  a(3, 1, 3, 'glowstone');
  return sortBuild(b);
}

export function largeCottage() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  const W = 9, D = 7, H = 5;

  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) a(x, 0, z, 'stone');

  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        if (z === 0 && (x === 3 || x === 4) && y <= 2) continue;
        if (y >= 2 && y <= 4) {
          if (z === 0 && (x === 1 || x === 6)) { a(x, y, z, 'glass'); continue; }
          if (z === D - 1 && (x === 2 || x === 6)) { a(x, y, z, 'glass'); continue; }
          if (x === 0 && (z === 2 || z === 5)) { a(x, y, z, 'glass'); continue; }
          if (x === W - 1 && (z === 2 || z === 5)) { a(x, y, z, 'glass'); continue; }
        }
        const corner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        a(x, y, z, corner ? 'spruce_wood' : 'oak_planks');
      }

  for (let x = 1; x < W - 1; x++)
    for (let z = 1; z < D - 1; z++) a(x, 3, z, 'oak_planks');

  for (let r = 0; r <= 4; r++) {
    const xL = r, xR = W - 1 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = -1; z <= D; z++) a(x, H + 1 + r, z, 'snow');
  }

  a(7, H + 1, 2, 'stone'); a(7, H + 2, 2, 'stone');
  a(7, H + 3, 2, 'stone'); a(7, H + 4, 2, 'stone');
  a(4, 1, 3, 'glowstone'); a(4, 4, 3, 'glowstone');
  return sortBuild(b);
}

export function church() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  const W = 9, D = 13, H = 7;

  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) a(x, 0, z, 'stone');

  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        if (z === 0 && x >= 3 && x <= 5 && y <= 3) continue;
        if (y >= 3 && y <= 6) {
          if ((x === 0 || x === W - 1) && (z === 3 || z === 6 || z === 10)) {
            a(x, y, z, 'glass'); continue;
          }
        }
        if (z === D - 1 && y >= 4 && y <= 6 && x >= 3 && x <= 5) {
          a(x, y, z, 'glass'); continue;
        }
        a(x, y, z, 'stone');
      }

  a(4, 1, D - 3, 'glowstone'); a(4, 2, D - 3, 'glowstone');
  a(2, 1, D - 3, 'glowstone'); a(6, 1, D - 3, 'glowstone');

  for (let r = 0; r <= 4; r++) {
    const xL = r, xR = W - 1 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = -1; z <= D; z++) a(x, H + 1 + r, z, 'stone');
  }

  const sx = 3, sz = 1;
  for (let y = H + 2; y <= H + 8; y++)
    for (let x = sx; x < sx + 3; x++)
      for (let z = sz; z < sz + 3; z++) {
        if (x > sx && x < sx + 2 && z > sz && z < sz + 2) {
          if (y === H + 7) a(x, y, z, 'glowstone');
          continue;
        }
        a(x, y, z, 'stone');
      }
  a(sx + 1, H + 9, sz + 1, 'stone');
  a(sx + 1, H + 10, sz + 1, 'gold');
  return sortBuild(b);
}

export function christmasTree() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  a(0, 0, 0, 'spruce_wood'); a(0, 1, 0, 'spruce_wood');

  const layers = [
    { y: 2, r: 3 }, { y: 3, r: 3 }, { y: 4, r: 2 }, { y: 5, r: 2 },
    { y: 6, r: 2 }, { y: 7, r: 1 }, { y: 8, r: 1 }, { y: 9, r: 0 },
  ];
  for (const { y, r } of layers)
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        if (Math.abs(x) + Math.abs(z) > r + 1) continue;
        const dist = Math.abs(x) + Math.abs(z);
        if (dist === r && r > 0 && ((x + y * 3) % 4 === 0)) {
          a(x, y, z, ['red_wool', 'blue_wool', 'gold'][(x + y) % 3]);
        } else {
          a(x, y, z, 'leaves');
        }
      }
  a(0, 10, 0, 'gold');
  return sortBuild(b);
}

export function evergreen() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  a(0, 0, 0, 'spruce_wood'); a(0, 1, 0, 'spruce_wood');
  const layers = [
    { y: 2, r: 2 }, { y: 3, r: 2 }, { y: 4, r: 1 },
    { y: 5, r: 1 }, { y: 6, r: 0 },
  ];
  for (const { y, r } of layers)
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++)
        if (x * x + z * z <= r * r + 1) a(x, y, z, 'leaves');
  return sortBuild(b);
}

export function streetLamp() {
  return [
    { x: 0, y: 0, z: 0, type: 'spruce_wood' },
    { x: 0, y: 1, z: 0, type: 'spruce_wood' },
    { x: 0, y: 2, z: 0, type: 'spruce_wood' },
    { x: 0, y: 3, z: 0, type: 'glowstone' },
  ];
}

export function makePond(w = 7, d = 5) {
  const b = [];
  for (let x = 0; x < w; x++)
    for (let z = 0; z < d; z++) {
      const edge = x === 0 || x === w - 1 || z === 0 || z === d - 1;
      b.push({ x, y: 0, z, type: edge ? 'snow' : 'ice' });
    }
  return sortBuild(b);
}
