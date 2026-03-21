import { sortBuild } from "./structures.js";

// ═══════════════════════════════════════════════════════════════
// BUILDER HELPERS — compose complex structures from primitives
// ═══════════════════════════════════════════════════════════════
function add(blocks, x, y, z, type) {
  blocks.push({ x, y, z, type });
}

function addBox(blocks, x1, y1, z1, x2, y2, z2, type) {
  for (let x = x1; x <= x2; x++)
    for (let y = y1; y <= y2; y++)
      for (let z = z1; z <= z2; z++) blocks.push({ x, y, z, type });
}

function addFloor(blocks, x1, z1, x2, z2, y, type) {
  for (let x = x1; x <= x2; x++)
    for (let z = z1; z <= z2; z++) blocks.push({ x, y, z, type });
}

function addWalls(blocks, x1, z1, x2, z2, y1, y2, type, opts = {}) {
  const { skip } = opts; // set of "x,y,z" to skip
  for (let y = y1; y <= y2; y++)
    for (let x = x1; x <= x2; x++)
      for (let z = z1; z <= z2; z++) {
        if (x > x1 && x < x2 && z > z1 && z < z2) continue;
        if (skip && skip.has(`${x},${y},${z}`)) continue;
        blocks.push({ x, y, z, type });
      }
}

function addPitchedRoof(blocks, x1, z1, x2, z2, yStart, type, overhang = 1) {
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

function addColumn(blocks, x, z, y1, y2, type) {
  for (let y = y1; y <= y2; y++) blocks.push({ x, y, z, type });
}

// Adds windows on a wall face (replaces existing wall blocks with glass)
function addWindowRow(blocks, face, y, positions, W, D) {
  for (const p of positions) {
    if (face === "front") add(blocks, p, y, 0, "glass");
    else if (face === "back") add(blocks, p, y, D - 1, "glass");
    else if (face === "left") add(blocks, 0, y, p, "glass");
    else if (face === "right") add(blocks, W - 1, y, p, "glass");
  }
}

// ═══════════════════════════════════════════════════════════════
// STRUCTURE DEFINITIONS — higher resolution, tagged
// ═══════════════════════════════════════════════════════════════

function tudorCottage() {
  const b = [];
  const W = 11,
    D = 9,
    H = 5;

  // Stone foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Half-timber walls: oak_planks base with spruce_wood beams
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Door
        if (z === 0 && (x === 4 || x === 5) && y <= 2) continue;
        // Windows
        if (y >= 2 && y <= 3) {
          if (z === 0 && (x === 1 || x === 2 || x === 8 || x === 9)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if (z === D - 1 && (x === 2 || x === 5 || x === 8)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if ((x === 0 || x === W - 1) && (z === 2 || z === 4 || z === 6)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        // Timber frame pattern: corners + horizontal bands + vertical beams
        const isCorner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        const isBeam =
          y === 1 ||
          y === H ||
          (x === Math.floor(W / 2) && (z === 0 || z === D - 1));
        const isHBeam =
          y === 3 && (z === 0 || z === D - 1 || x === 0 || x === W - 1);
        add(
          b,
          x,
          y,
          z,
          isCorner || isBeam || isHBeam ? "spruce_wood" : "oak_planks",
        );
      }

  // Pitched roof with snow
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "snow");

  // Chimney
  addColumn(b, 9, 2, H + 1, H + 4, "stone");
  // Interior light
  add(b, 5, 1, 4, "glowstone");
  return sortBuild(b);
}

function stoneManor() {
  const b = [];
  const W = 13,
    D = 10,
    H = 6;

  // Foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Stone walls with window openings
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Grand entrance
        if (z === 0 && x >= 5 && x <= 7 && y <= 3) continue;
        // Windows — arched pairs
        if (y >= 2 && y <= 4) {
          if (z === 0 && (x === 1 || x === 2 || x === 10 || x === 11)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if (z === D - 1 && (x === 2 || x === 5 || x === 7 || x === 10)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if ((x === 0 || x === W - 1) && (z === 2 || z === 4 || z === 7)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        // Second floor windows
        if (y >= 4 && y <= 5) {
          if (z === 0 && (x === 1 || x === 3 || x === 9 || x === 11)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        const isCorner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        add(b, x, y, z, isCorner ? "spruce_wood" : "stone");
      }

  // Second floor
  addFloor(b, 1, 1, W - 2, D - 2, 3, "oak_planks");

  // Pitched roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "stone");

  // Twin chimneys
  addColumn(b, 2, 2, H + 1, H + 5, "stone");
  addColumn(b, W - 3, 2, H + 1, H + 5, "stone");

  // Interior lights
  add(b, 6, 1, 5, "glowstone");
  add(b, 6, 4, 5, "glowstone");
  return sortBuild(b);
}

function bakeryShop() {
  const b = [];
  const W = 9,
    D = 8,
    H = 4;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Walls
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Storefront — large window
        if (z === 0 && x >= 1 && x <= 3 && y >= 1 && y <= 3) {
          add(b, x, y, z, "glass");
          continue;
        }
        // Door
        if (z === 0 && x === 5 && y <= 2) continue;
        // Side windows
        if (
          y >= 2 &&
          y <= 3 &&
          (x === 0 || x === W - 1) &&
          (z === 3 || z === 5)
        ) {
          add(b, x, y, z, "glass");
          continue;
        }
        const isCorner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        add(b, x, y, z, isCorner ? "spruce_wood" : "oak_planks");
      }

  // Awning over storefront (spruce wood overhang)
  for (let x = 0; x <= 4; x++) add(b, x, H, -1, "spruce_wood");
  for (let x = 0; x <= 4; x++) add(b, x, H - 1, -2, "spruce_wood");

  // Roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "snow");

  // Chimney (bakery needs one!)
  addColumn(b, 7, 2, H + 1, H + 4, "stone");

  // Interior light + display
  add(b, 2, 1, 1, "glowstone");
  add(b, 4, 1, 4, "glowstone");
  return sortBuild(b);
}

function watchtower() {
  const b = [];
  const W = 7,
    D = 7,
    H = 12;

  // Foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Tapered stone tower
  for (let y = 1; y <= H; y++) {
    // Narrow slightly every 4 levels
    const shrink = Math.floor(y / 5);
    const x1 = shrink,
      x2 = W - 1 - shrink;
    const z1 = shrink,
      z2 = D - 1 - shrink;
    if (x1 >= x2) break;
    for (let x = x1; x <= x2; x++)
      for (let z = z1; z <= z2; z++) {
        if (x > x1 && x < x2 && z > z1 && z < z2) continue;
        // Arrow slits
        if (
          y % 3 === 0 &&
          x === Math.floor((x1 + x2) / 2) &&
          (z === z1 || z === z2)
        ) {
          add(b, x, y, z, "glass");
          continue;
        }
        if (
          y % 3 === 0 &&
          z === Math.floor((z1 + z2) / 2) &&
          (x === x1 || x === x2)
        ) {
          add(b, x, y, z, "glass");
          continue;
        }
        add(b, x, y, z, "stone");
      }
  }

  // Battlements at top
  const topY = H + 1;
  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) {
      if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
      if ((x + z) % 2 === 0) add(b, x, topY, z, "stone");
    }

  // Beacon light at top
  add(b, 3, H, 3, "glowstone");
  add(b, 3, H + 1, 3, "glowstone");
  return sortBuild(b);
}

function chapel() {
  const b = [];
  const W = 9,
    D = 12,
    H = 6;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Entrance
        if (z === 0 && x >= 3 && x <= 5 && y <= 3) continue;
        // Stained glass windows
        if (y >= 2 && y <= 5) {
          if ((x === 0 || x === W - 1) && (z === 3 || z === 6 || z === 9)) {
            add(
              b,
              x,
              y,
              z,
              y <= 3 ? "glass" : y === 4 ? "blue_wool" : "red_wool",
            );
            continue;
          }
        }
        // Rose window at back
        if (z === D - 1 && y >= 3 && y <= 5 && x >= 3 && x <= 5) {
          add(b, x, y, z, y === 4 ? "gold" : "glass");
          continue;
        }
        add(b, x, y, z, "stone");
      }

  // Pitched roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "stone");

  // Small bell tower
  addColumn(b, 4, 1, H + 1, H + 6, "stone");
  add(b, 3, H + 5, 1, "stone");
  add(b, 5, H + 5, 1, "stone");
  add(b, 4, H + 6, 1, "gold"); // cross

  // Interior
  add(b, 4, 1, D - 3, "glowstone");
  add(b, 4, 2, D - 3, "glowstone");
  return sortBuild(b);
}

function grandCathedral() {
  const b = [];
  const W = 15,
    D = 20,
    H = 9;

  // Foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Main nave walls
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Grand entrance with arch
        if (z === 0 && x >= 5 && x <= 9 && y <= 5) continue;
        // Arch top
        if (z === 0 && y === 6 && x >= 6 && x <= 8) continue;
        // Side windows (large, repeating)
        if (y >= 3 && y <= 7) {
          if ((x === 0 || x === W - 1) && z % 3 === 0 && z >= 3 && z <= D - 3) {
            const windowType =
              y <= 5 ? "glass" : y === 6 ? "blue_wool" : "red_wool";
            add(b, x, y, z, windowType);
            continue;
          }
        }
        // Rose window
        if (z === D - 1 && y >= 4 && y <= 7 && x >= 5 && x <= 9) {
          const dx = Math.abs(x - 7),
            dy = Math.abs(y - 5.5);
          add(b, x, y, z, dx + dy <= 2 ? "gold" : "glass");
          continue;
        }
        // Buttresses on sides (every 4 blocks)
        if ((x === 0 || x === W - 1) && z % 4 === 0 && z >= 2 && z <= D - 2) {
          add(b, x, y, z, "stone");
          // Buttress protrusion
          const bx = x === 0 ? -1 : W;
          if (y <= 5) add(b, bx, y, z, "stone");
          continue;
        }
        add(b, x, y, z, "stone");
      }

  // Ribbed roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "stone");

  // Twin front towers
  for (let ty = H + 1; ty <= H + 8; ty++) {
    for (const tx of [1, W - 2]) {
      add(b, tx - 1, ty, 0, "stone");
      add(b, tx, ty, 0, "stone");
      add(b, tx + 1, ty, 0, "stone");
      add(b, tx - 1, ty, 1, "stone");
      add(b, tx + 1, ty, 1, "stone");
      // Window slits in tower
      if (ty % 2 === 0) add(b, tx, ty, 0, "glass");
    }
  }
  // Tower caps
  add(b, 1, H + 9, 0, "gold");
  add(b, W - 2, H + 9, 0, "gold");

  // Central spire
  addColumn(b, 7, D / 2, H + 1, H + 10, "stone");
  add(b, 7, H + 11, D / 2, "gold");

  // Interior lighting
  for (let z = 3; z < D - 2; z += 4) {
    add(b, 3, 1, z, "glowstone");
    add(b, W - 4, 1, z, "glowstone");
  }
  add(b, 7, 1, D - 3, "glowstone");
  add(b, 7, 2, D - 3, "glowstone");
  return sortBuild(b);
}

function innTavern() {
  const b = [];
  const W = 11,
    D = 9,
    H = 4;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Ground floor
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Wide entrance
        if (z === 0 && x >= 4 && x <= 6 && y <= 2) continue;
        // Large windows
        if (y >= 2 && y <= 3) {
          if (z === 0 && (x === 1 || x === 2 || x === 8 || x === 9)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if (z === D - 1 && (x === 2 || x === 5 || x === 8)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if ((x === 0 || x === W - 1) && (z === 2 || z === 4 || z === 6)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        add(b, x, y, z, "oak_planks");
      }

  // Second floor (overhangs by 1 block on front)
  const H2 = 8;
  for (let y = H + 1; y <= H2; y++)
    for (let x = -1; x <= W; x++)
      for (let z = -1; z < D; z++) {
        // Only perimeter of the expanded footprint
        if (x >= 0 && x <= W - 1 && z >= 0 && z <= D - 1) {
          if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        } else {
          // Overhang floor
          if (y === H + 1 && (x === -1 || x === W || z === -1)) {
            add(b, x, y, z, "oak_planks");
            continue;
          }
          if (y > H + 1) continue; // no walls on overhang
        }
        // Second floor windows
        if (y >= H + 2 && y <= H + 3) {
          if (z === 0 && (x === 1 || x === 3 || x === 7 || x === 9)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if (z === D - 1 && (x === 2 || x === 8)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        add(b, x, y, z, "oak_planks");
      }

  // Floor between stories
  addFloor(b, 0, 0, W - 1, D - 1, H + 1, "oak_planks");

  // Roof
  addPitchedRoof(b, -1, -1, W, D - 1, H2 + 1, "snow");

  // Chimney
  addColumn(b, 9, 3, H + 1, H2 + 3, "stone");

  // Interior — tavern lighting (warm glow)
  add(b, 3, 1, 3, "glowstone");
  add(b, 7, 1, 5, "glowstone");
  add(b, 5, H + 2, 4, "glowstone");
  return sortBuild(b);
}

function clockTower() {
  const b = [];
  const W = 7,
    D = 7,
    H = 16;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Main shaft
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Entrance
        if (z === 0 && x === 3 && y <= 2) continue;
        // Clock face (large window area near top)
        if (y >= H - 3 && y <= H - 1) {
          if ((z === 0 || z === D - 1) && x >= 2 && x <= 4) {
            add(b, x, y, z, y === H - 2 ? "gold" : "glass");
            continue;
          }
          if ((x === 0 || x === W - 1) && z >= 2 && z <= 4) {
            add(b, x, y, z, y === H - 2 ? "gold" : "glass");
            continue;
          }
        }
        // Arrow slit windows
        if (y % 4 === 2 && y < H - 3) {
          if (x === 3 && (z === 0 || z === D - 1)) {
            add(b, x, y, z, "glass");
            continue;
          }
          if (z === 3 && (x === 0 || x === W - 1)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        add(b, x, y, z, "stone");
      }

  // Peaked cap
  for (let r = 0; r <= 3; r++) {
    const s = r;
    for (let x = s; x <= W - 1 - s; x++)
      for (let z = s; z <= D - 1 - s; z++) {
        if (x > s && x < W - 1 - s && z > s && z < D - 1 - s) continue;
        add(b, x, H + 1 + r, z, "stone");
      }
  }
  add(b, 3, H + 5, 3, "gold"); // spire top

  // Clock light
  add(b, 3, H - 2, 3, "glowstone");
  add(b, 3, 1, 3, "glowstone");
  return sortBuild(b);
}

function stable() {
  const b = [];
  const W = 13,
    D = 6,
    H = 4;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "cobblestone");

  // Walls
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // Stall openings on front
        if (z === 0 && y <= 2 && (x === 2 || x === 5 || x === 8 || x === 11))
          continue;
        // Back windows
        if (z === D - 1 && y === 3 && x % 3 === 1) {
          add(b, x, y, z, "glass");
          continue;
        }
        add(b, x, y, z, "oak_planks");
      }

  // Interior dividers (stall walls)
  for (const sx of [3, 6, 9]) {
    add(b, sx, 1, 1, "spruce_wood");
    add(b, sx, 2, 1, "spruce_wood");
    add(b, sx, 1, 2, "spruce_wood");
    add(b, sx, 2, 2, "spruce_wood");
  }

  // Sloped roof (one direction)
  for (let r = 0; r <= 2; r++)
    for (let x = -1; x <= W; x++) add(b, x, H + 1 + r, D - 1 - r, "snow");
  for (let x = -1; x <= W; x++) add(b, x, H + 1, -1, "snow"); // front overhang

  // Lanterns
  add(b, 1, 3, 0, "glowstone");
  add(b, 7, 3, 0, "glowstone");
  return sortBuild(b);
}

function grandChristmasTree() {
  const b = [];
  // Thick trunk
  for (let y = 0; y <= 3; y++) {
    add(b, 0, y, 0, "spruce_wood");
    add(b, 1, y, 0, "spruce_wood");
    add(b, 0, y, 1, "spruce_wood");
    add(b, 1, y, 1, "spruce_wood");
  }

  // Large leaf layers with ornaments
  const layers = [
    { y: 4, r: 5 },
    { y: 5, r: 5 },
    { y: 6, r: 4 },
    { y: 7, r: 4 },
    { y: 8, r: 3 },
    { y: 9, r: 3 },
    { y: 10, r: 2 },
    { y: 11, r: 2 },
    { y: 12, r: 1 },
    { y: 13, r: 1 },
    { y: 14, r: 0 },
  ];
  const ornColors = ["red_wool", "blue_wool", "gold", "green_wool"];
  for (const { y, r } of layers)
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        if (Math.abs(x) + Math.abs(z) > r + 1) continue;
        const dist = Math.abs(x) + Math.abs(z);
        if (dist === r && r > 0 && (x * 7 + y * 3 + z * 5) % 5 === 0) {
          add(b, x, y, z, ornColors[Math.abs(x + y + z) % ornColors.length]);
        } else {
          add(b, x, y, z, "leaves");
        }
      }

  // Glowing star
  add(b, 0, 15, 0, "gold");
  add(b, 0, 16, 0, "glowstone");
  add(b, 1, 15, 0, "gold");
  add(b, -1, 15, 0, "gold");
  add(b, 0, 15, 1, "gold");
  add(b, 0, 15, -1, "gold");
  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// STRUCTURE LIBRARY — tagged registry
// ═══════════════════════════════════════════════════════════════
export const STRUCTURE_LIBRARY = [
  {
    id: "tudor_cottage",
    factory: tudorCottage,
    tags: ["residential", "small", "cozy", "medieval", "warm"],
    chimneyH: 9,
    cascade: 15,
  },
  {
    id: "stone_manor",
    factory: stoneManor,
    tags: ["residential", "large", "grand", "medieval", "stone"],
    chimneyH: 12,
    cascade: 15,
  },
  {
    id: "bakery",
    factory: bakeryShop,
    tags: ["commercial", "small", "cozy", "warm", "food"],
    chimneyH: 8,
    cascade: 15,
  },
  {
    id: "watchtower",
    factory: watchtower,
    tags: ["civic", "tall", "dramatic", "stone", "military"],
    chimneyH: 14,
    cascade: 10,
  },
  {
    id: "chapel",
    factory: chapel,
    tags: ["religious", "medium", "peaceful", "stone"],
    chimneyH: 12,
    cascade: 12,
  },
  {
    id: "grand_cathedral",
    factory: grandCathedral,
    tags: ["religious", "large", "grand", "dramatic", "gothic"],
    chimneyH: 18,
    cascade: 10,
  },
  {
    id: "inn_tavern",
    factory: innTavern,
    tags: ["commercial", "medium", "cozy", "warm", "social"],
    chimneyH: 11,
    cascade: 15,
  },
  {
    id: "clock_tower",
    factory: clockTower,
    tags: ["civic", "tall", "dramatic", "stone", "landmark"],
    chimneyH: 18,
    cascade: 10,
  },
  {
    id: "stable",
    factory: stable,
    tags: ["utility", "wide", "rural", "wooden"],
    chimneyH: 5,
    cascade: 20,
  },
  {
    id: "grand_christmas_tree",
    factory: grandChristmasTree,
    tags: ["natural", "tall", "festive", "landmark", "centerpiece"],
    chimneyH: 16,
    cascade: 8,
  },
];

// Select structures by tag match
export function selectByTags(tags, count = 1) {
  const scored = STRUCTURE_LIBRARY.map((s) => {
    const matchCount = s.tags.filter((t) => tags.includes(t)).length;
    return { ...s, score: matchCount };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).filter((s) => s.score > 0);
}

// Select a random structure from those matching at least one tag
export function selectRandom(tags = []) {
  if (tags.length === 0) {
    return STRUCTURE_LIBRARY[
      Math.floor(Math.random() * STRUCTURE_LIBRARY.length)
    ];
  }
  const matching = STRUCTURE_LIBRARY.filter((s) =>
    s.tags.some((t) => tags.includes(t)),
  );
  if (matching.length === 0)
    return STRUCTURE_LIBRARY[
      Math.floor(Math.random() * STRUCTURE_LIBRARY.length)
    ];
  return matching[Math.floor(Math.random() * matching.length)];
}
