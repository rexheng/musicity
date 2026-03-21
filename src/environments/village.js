// ═══════════════════════════════════════════════════════════════
// VILLAGE ENVIRONMENT — cottages, manors, rural structures
// Migrated from structure-library.js + new additions
// ═══════════════════════════════════════════════════════════════
import {
  add,
  addBox,
  addFloor,
  addWalls,
  addColumn,
  addFlatRoof,
  addPitchedRoof,
  addRing,
  addDisc,
  sortBuild,
} from "./builders.js";

// ── tudor_cottage  11×9×5 (migrated) ────────────────────────
function tudorCottage() {
  const b = [];
  const W = 11,
    D = 9,
    H = 5;

  // stone foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // half-timber walls: oak_planks base with spruce_wood beams
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // door
        if (z === 0 && (x === 4 || x === 5) && y <= 2) continue;
        // windows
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
        // timber frame pattern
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

  // pitched roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "snow");

  // chimney
  addColumn(b, 9, 2, H + 1, H + 4, "stone");

  // interior light
  add(b, 5, 1, 4, "glowstone");

  return sortBuild(b);
}

// ── stone_manor  13×10×6 (migrated) ────────────────────────
function stoneManor() {
  const b = [];
  const W = 13,
    D = 10,
    H = 6;

  // foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls with window openings
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // grand entrance
        if (z === 0 && x >= 5 && x <= 7 && y <= 3) continue;
        // windows — arched pairs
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
        // second floor windows
        if (y >= 4 && y <= 5) {
          if (z === 0 && (x === 1 || x === 3 || x === 9 || x === 11)) {
            add(b, x, y, z, "glass");
            continue;
          }
        }
        const isCorner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        add(b, x, y, z, isCorner ? "spruce_wood" : "stone");
      }

  // second floor
  addFloor(b, 1, 1, W - 2, D - 2, 3, "oak_planks");

  // pitched roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "stone");

  // twin chimneys
  addColumn(b, 2, 2, H + 1, H + 5, "stone");
  addColumn(b, W - 3, 2, H + 1, H + 5, "stone");

  // interior lights
  add(b, 6, 1, 5, "glowstone");
  add(b, 6, 4, 5, "glowstone");

  return sortBuild(b);
}

// ── bakery  9×8×4 (migrated) ───────────────────────────────
function bakeryShop() {
  const b = [];
  const W = 9,
    D = 8,
    H = 4;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // walls
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // storefront — large window
        if (z === 0 && x >= 1 && x <= 3 && y >= 1 && y <= 3) {
          add(b, x, y, z, "glass");
          continue;
        }
        // door
        if (z === 0 && x === 5 && y <= 2) continue;
        // side windows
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

  // awning over storefront
  for (let x = 0; x <= 4; x++) add(b, x, H, -1, "spruce_wood");
  for (let x = 0; x <= 4; x++) add(b, x, H - 1, -2, "spruce_wood");

  // roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "snow");

  // chimney
  addColumn(b, 7, 2, H + 1, H + 4, "stone");

  // interior light + display
  add(b, 2, 1, 1, "glowstone");
  add(b, 4, 1, 4, "glowstone");

  return sortBuild(b);
}

// ── inn_tavern  11×9×8 (migrated) ──────────────────────────
function innTavern() {
  const b = [];
  const W = 11,
    D = 9,
    H = 4;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // ground floor
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // wide entrance
        if (z === 0 && x >= 4 && x <= 6 && y <= 2) continue;
        // large windows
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

  // second floor with overhang
  const H2 = 8;
  for (let y = H + 1; y <= H2; y++)
    for (let x = -1; x <= W; x++)
      for (let z = -1; z < D; z++) {
        if (x >= 0 && x <= W - 1 && z >= 0 && z <= D - 1) {
          if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        } else {
          // overhang floor
          if (y === H + 1 && (x === -1 || x === W || z === -1)) {
            add(b, x, y, z, "oak_planks");
            continue;
          }
          if (y > H + 1) continue;
        }
        // second floor windows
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

  // floor between stories
  addFloor(b, 0, 0, W - 1, D - 1, H + 1, "oak_planks");

  // roof
  addPitchedRoof(b, -1, -1, W, D - 1, H2 + 1, "snow");

  // chimney
  addColumn(b, 9, 3, H + 1, H2 + 3, "stone");

  // interior lighting
  add(b, 3, 1, 3, "glowstone");
  add(b, 7, 1, 5, "glowstone");
  add(b, 5, H + 2, 4, "glowstone");

  return sortBuild(b);
}

// ── stable  13×6×4 (migrated) ──────────────────────────────
function stable() {
  const b = [];
  const W = 13,
    D = 6,
    H = 4;

  addFloor(b, 0, 0, W - 1, D - 1, 0, "cobblestone");

  // walls
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        // stall openings on front
        if (z === 0 && y <= 2 && (x === 2 || x === 5 || x === 8 || x === 11))
          continue;
        // back windows
        if (z === D - 1 && y === 3 && x % 3 === 1) {
          add(b, x, y, z, "glass");
          continue;
        }
        add(b, x, y, z, "oak_planks");
      }

  // interior dividers (stall walls)
  for (const sx of [3, 6, 9]) {
    add(b, sx, 1, 1, "spruce_wood");
    add(b, sx, 2, 1, "spruce_wood");
    add(b, sx, 1, 2, "spruce_wood");
    add(b, sx, 2, 2, "spruce_wood");
  }

  // sloped roof
  for (let r = 0; r <= 2; r++)
    for (let x = -1; x <= W; x++) add(b, x, H + 1 + r, D - 1 - r, "snow");
  for (let x = -1; x <= W; x++) add(b, x, H + 1, -1, "snow");

  // lanterns
  add(b, 1, 3, 0, "glowstone");
  add(b, 7, 3, 0, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// NEW STRUCTURES
// ═══════════════════════════════════════════════════════════════

// ── market_stall  10×8×5 ────────────────────────────────────
function marketStall() {
  const b = [];
  const W = 10,
    D = 8,
    H = 5;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "cobblestone");

  // 4 corner spruce_wood posts
  addColumn(b, 0, 0, 1, H - 1, "spruce_wood");
  addColumn(b, W - 1, 0, 1, H - 1, "spruce_wood");
  addColumn(b, 0, D - 1, 1, H - 1, "spruce_wood");
  addColumn(b, W - 1, D - 1, 1, H - 1, "spruce_wood");

  // flat oak_planks canopy at y=4
  addFlatRoof(b, 0, 0, W - 1, D - 1, 4, "oak_planks");

  // oak_planks display table at y=1 (x=2-7, z=3-4)
  addFloor(b, 2, 3, 7, 4, 1, "oak_planks");

  // back wall only (open front)
  for (let x = 0; x < W; x++) {
    for (let y = 1; y <= 3; y++) {
      add(b, x, y, D - 1, "oak_planks");
    }
  }

  // interior glow
  add(b, 5, 3, 4, "glowstone");

  return sortBuild(b);
}

// ── windmill  10×10×18 ─────────────────────────────────────
function windmill() {
  const b = [];
  const W = 10,
    D = 10;
  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2);

  // circular stone tower base (r=4 for y=0-8)
  for (let y = 0; y <= 8; y++) {
    addRing(b, cx, cz, 4, y, "stone");
  }
  // floor inside base
  addDisc(b, cx, cz, 3, 0, "stone");

  // narrower top (r=3 for y=9-12)
  for (let y = 9; y <= 12; y++) {
    addRing(b, cx, cz, 3, y, "stone");
  }

  // cap disc
  addDisc(b, cx, cz, 3, 13, "oak_planks");

  // cross blades at y=10 extending 5 blocks in 4 directions
  for (let i = 1; i <= 5; i++) {
    add(b, cx + i, 10, cz, "oak_planks");
    add(b, cx - i, 10, cz, "oak_planks");
    add(b, cx, 10, cz + i, "oak_planks");
    add(b, cx, 10, cz - i, "oak_planks");
    // blade width (1 block above/below center for visual)
    if (i <= 4) {
      add(b, cx + i, 11, cz, "oak_planks");
      add(b, cx - i, 11, cz, "oak_planks");
      add(b, cx, 11, cz + i, "oak_planks");
      add(b, cx, 11, cz - i, "oak_planks");
    }
  }

  // windows on tower
  for (let y = 2; y <= 7; y += 3) {
    add(b, cx + 4, y, cz, "glass");
    add(b, cx - 4, y, cz, "glass");
    add(b, cx, y, cz + 4, "glass");
    add(b, cx, y, cz - 4, "glass");
  }

  // door
  add(b, cx, 1, cz + 4, "oak_planks"); // clear ring block, replace w/ air gap
  // (ring already placed stone; door is implied by the opening)

  // glowstone at top
  add(b, cx, 14, cz, "glowstone");

  // interior glow
  add(b, cx, 1, cz, "glowstone");

  return sortBuild(b);
}

// ── town_fountain (CENTER)  16×16×8 ────────────────────────
function townFountain() {
  const b = [];
  const W = 16,
    D = 16,
    H = 8;
  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2);

  // cobblestone ground
  addFloor(b, 0, 0, W - 1, D - 1, 0, "cobblestone");

  // stone perimeter wall (1 block high)
  addWalls(b, 1, 1, W - 2, D - 2, 1, 1, "stone");

  // ice blocks for water inside the perimeter
  addFloor(b, 2, 2, W - 3, D - 3, 1, "ice");

  // tiered center column (stone, 3 tiers shrinking)
  addDisc(b, cx, cz, 3, 2, "stone");
  addDisc(b, cx, cz, 2, 3, "stone");
  addDisc(b, cx, cz, 1, 4, "stone");
  addColumn(b, cx, cz, 5, 6, "stone");
  add(b, cx, 7, cz, "gold");

  // 4 glowstone lamps at corners on spruce_wood posts (3 high)
  const lampPositions = [
    [2, 2],
    [2, D - 3],
    [W - 3, 2],
    [W - 3, D - 3],
  ];
  for (const [lx, lz] of lampPositions) {
    addColumn(b, lx, lz, 1, 3, "spruce_wood");
    add(b, lx, 4, lz, "glowstone");
  }

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// VILLAGE ENVIRONMENT EXPORT
// ═══════════════════════════════════════════════════════════════
export const VILLAGE = {
  id: "village",
  label: "Rustic Village",
  centerLandmark: "town_fountain",
  structures: [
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
      id: "inn_tavern",
      factory: innTavern,
      tags: ["commercial", "medium", "cozy", "warm", "social"],
      chimneyH: 11,
      cascade: 15,
    },
    {
      id: "stable",
      factory: stable,
      tags: ["utility", "wide", "rural", "wooden"],
      chimneyH: 5,
      cascade: 20,
    },
    {
      id: "market_stall",
      factory: marketStall,
      tags: ["commercial", "small", "social"],
      chimneyH: 5,
      cascade: 20,
    },
    {
      id: "windmill",
      factory: windmill,
      tags: ["utility", "tall", "rural"],
      chimneyH: 14,
      cascade: 10,
    },
    {
      id: "town_fountain",
      factory: townFountain,
      tags: ["landmark", "peaceful", "social"],
      chimneyH: 8,
      cascade: 12,
    },
  ],
  defaultPalette: {
    wall: 0xd7ccc8,
    floor: 0x9e9e9e,
    accent: 0x5d4037,
    window: 0xadd8e6,
    glow: 0xffe082,
    roof: 0xf0f0f0,
  },
};
