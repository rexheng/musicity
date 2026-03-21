// ═══════════════════════════════════════════════════════════════
// GOTHIC ENVIRONMENT — dark cathedrals, crypts, haunted structures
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

// ── grand_cathedral  15×20×9 ─────────────────────────────────
function grandCathedral() {
  const b = [];
  const W = 15,
    D = 20,
    H = 9;
  const mx = Math.floor(W / 2);

  // stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "stone");

  // front entrance: 3-wide, 3-high opening at z=0
  for (let x = mx - 1; x <= mx + 1; x++) {
    for (let y = 1; y <= 3; y++) {
      add(b, x, y, 0, "oak_planks"); // clear wall, replace with air-like
    }
  }

  // arched glass windows on sides at z=3, 6, 10 for y=3-6
  for (const wz of [3, 6, 10]) {
    for (let y = 3; y <= 6; y++) {
      add(b, 0, y, wz, "glass");
      add(b, W - 1, y, wz, "glass");
    }
  }

  // rose window at back (glass blocks in cross pattern y=4-6, x=5-9)
  for (let x = 5; x <= 9; x++) {
    add(b, x, 5, D - 1, "glass");
  }
  for (let y = 4; y <= 6; y++) {
    add(b, 7, y, D - 1, "glass");
  }

  // pitched stone roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // twin steeple starts at front corners
  addColumn(b, 1, 1, 0, H + 3, "stone");
  addColumn(b, 2, 1, 0, H + 3, "stone");
  addColumn(b, 1, 2, 0, H + 3, "stone");
  addColumn(b, W - 2, 1, 0, H + 3, "stone");
  addColumn(b, W - 3, 1, 0, H + 3, "stone");
  addColumn(b, W - 2, 2, 0, H + 3, "stone");

  // interior glowstone altar
  add(b, mx, 1, D - 3, "glowstone");
  add(b, mx - 1, 1, D - 3, "glowstone");
  add(b, mx + 1, 1, D - 3, "glowstone");
  add(b, mx, 2, D - 3, "gold");

  return sortBuild(b);
}

// ── crypt  12×8×4 ────────────────────────────────────────────
function crypt() {
  const b = [];
  const W = 12,
    D = 8,
    H = 4;

  // structure starts at y=-1 (below grade)
  addFloor(b, 0, 0, W - 1, D - 1, -1, "cobblestone");

  // stone walls from y=0 to y=H-1
  addWalls(b, 0, 0, W - 1, D - 1, 0, H - 1, "stone");

  // iron gate entrance (spruce_wood bars with gaps at z=0)
  for (let x = 3; x <= 8; x++) {
    if (x % 2 === 0) {
      addColumn(b, x, 0, 0, 2, "spruce_wood");
    }
    // gaps on odd x — no block placed
  }

  // stone sarcophagus inside (addBox 2×1×5 centered)
  const scx = Math.floor(W / 2) - 1;
  const scz = Math.floor(D / 2) - 2;
  addBox(b, scx, 0, scz, scx + 1, 1, scz + 4, "stone");

  // glowstone torches at corners
  add(b, 1, 1, 1, "glowstone");
  add(b, W - 2, 1, 1, "glowstone");
  add(b, 1, 1, D - 2, "glowstone");
  add(b, W - 2, 1, D - 2, "glowstone");

  // flat roof (ceiling)
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  return sortBuild(b);
}

// ── haunted_mansion  16×14×12 ────────────────────────────────
function hauntedMansion() {
  const b = [];
  const W = 16,
    D = 14,
    H = 12;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // oak_planks walls with spruce_wood trim
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "oak_planks");

  // spruce_wood trim at y=1 and y=H-1
  for (let x = 0; x <= W - 1; x++) {
    for (let z = 0; z <= D - 1; z++) {
      if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
      add(b, x, H - 1, z, "spruce_wood");
    }
  }

  // broken windows: glass with gaps at deterministic positions
  for (let y = 2; y <= H - 3; y += 2) {
    for (let x = 2; x <= W - 3; x += 3) {
      if ((x + y) % 5 !== 0) {
        add(b, x, y, 0, "glass");
        add(b, x, y, D - 1, "glass");
      }
    }
    for (let z = 2; z <= D - 3; z += 3) {
      if ((z + y) % 5 !== 0) {
        add(b, 0, y, z, "glass");
        add(b, W - 1, y, z, "glass");
      }
    }
  }

  // pitched roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H, "spruce_wood");

  // crooked tower on one corner (extends to y=16, offset every 3 levels)
  let tox = 0;
  for (let y = H; y <= 16; y++) {
    if (y > H && (y - H) % 3 === 0) tox += 1;
    add(b, W - 3 + tox, y, D - 3, "stone");
    add(b, W - 2 + tox, y, D - 3, "stone");
    add(b, W - 3 + tox, y, D - 2, "stone");
    add(b, W - 2 + tox, y, D - 2, "stone");
  }

  // single glowstone in one window
  add(b, 5, 4, 0, "glowstone");

  return sortBuild(b);
}

// ── gargoyle_tower  8×8×18 ──────────────────────────────────
function gargoyleTower() {
  const b = [];
  const W = 8,
    D = 8,
    H = 18;
  const cx = Math.floor(W / 2);
  const cz = Math.floor(D / 2);

  // stone spire — cylindrical tower via rings
  for (let y = 0; y <= H - 1; y++) {
    addRing(b, cx, cz, 3, y, "stone");
  }

  // narrow glass slit windows at y=4, 8, 12 (1 block wide, all 4 faces)
  for (const wy of [4, 8, 12]) {
    add(b, cx, wy, cz - 3, "glass");
    add(b, cx, wy, cz + 3, "glass");
    add(b, cx - 3, wy, cz, "glass");
    add(b, cx + 3, wy, cz, "glass");
  }

  // gargoyle protrusions: 2×2 stone blocks jutting 2 blocks out at y=6 and y=14
  for (const gy of [6, 14]) {
    // north
    addBox(b, cx - 1, gy, cz - 5, cx, gy + 1, cz - 4, "stone");
    // south
    addBox(b, cx - 1, gy, cz + 4, cx, gy + 1, cz + 5, "stone");
    // west
    addBox(b, cx - 5, gy, cz - 1, cx - 4, gy + 1, cz, "stone");
    // east
    addBox(b, cx + 4, gy, cz - 1, cx + 5, gy + 1, cz, "stone");
  }

  // pointed top
  addDisc(b, cx, cz, 2, H, "stone");
  addDisc(b, cx, cz, 1, H + 1, "stone");
  add(b, cx, H + 2, cz, "stone");

  return sortBuild(b);
}

// ── graveyard  18×14×3 ──────────────────────────────────────
function graveyard() {
  const b = [];
  const W = 18,
    D = 14;

  // ground
  addFloor(b, 0, 0, W - 1, D - 1, 0, "cobblestone");

  // low stone wall perimeter (1 high)
  for (let x = 0; x <= W - 1; x++) {
    add(b, x, 1, 0, "stone");
    add(b, x, 1, D - 1, "stone");
  }
  for (let z = 1; z <= D - 2; z++) {
    add(b, 0, 1, z, "stone");
    add(b, W - 1, 1, z, "stone");
  }

  // headstone rows: thin stone pillars 1×1×2 in grid every 3 blocks
  for (let x = 2; x <= W - 3; x += 3) {
    for (let z = 2; z <= D - 3; z += 3) {
      addColumn(b, x, z, 1, 2, "stone");
    }
  }

  // scattered glowstone lanterns on ground
  const lanterns = [
    [4, 4],
    [10, 3],
    [6, 9],
    [14, 8],
    [2, 11],
  ];
  for (const [lx, lz] of lanterns) {
    add(b, lx, 1, lz, "glowstone");
  }

  // dead tree: spruce_wood trunk 5 high, no leaves, bare branches
  const tx = 13,
    tz = 10;
  addColumn(b, tx, tz, 1, 5, "spruce_wood");
  // bare branches at y=4-5
  add(b, tx - 1, 4, tz, "spruce_wood");
  add(b, tx + 1, 4, tz, "spruce_wood");
  add(b, tx, 4, tz - 1, "spruce_wood");
  add(b, tx - 2, 5, tz, "spruce_wood");
  add(b, tx + 1, 5, tz + 1, "spruce_wood");
  add(b, tx, 5, tz - 2, "spruce_wood");

  return sortBuild(b);
}

// ── iron_gate  14×3×8 ───────────────────────────────────────
function ironGate() {
  const b = [];
  const W = 14,
    D = 3,
    H = 8;

  // 2 tall stone flanking pillars 3×3×8
  addBox(b, 0, 0, 0, 2, H - 1, D - 1, "stone");
  addBox(b, W - 3, 0, 0, W - 1, H - 1, D - 1, "stone");

  // connecting arch at top (stone spanning between pillars at y=7)
  for (let x = 3; x <= W - 4; x++) {
    for (let z = 0; z <= D - 1; z++) {
      add(b, x, H - 1, z, "stone");
    }
  }

  // iron bars between pillars (spruce_wood columns every 2 blocks, y=1-6)
  for (let x = 3; x <= 10; x += 2) {
    for (let z = 0; z <= D - 1; z++) {
      addColumn(b, x, z, 1, 6, "spruce_wood");
    }
  }

  // glowstone lanterns on top of pillars
  add(b, 1, H, 1, "glowstone");
  add(b, W - 2, H, 1, "glowstone");

  return sortBuild(b);
}

// ── dark_cathedral (CENTER)  24×22×18 ────────────────────────
function darkCathedral() {
  const b = [];
  const W = 24,
    D = 22,
    H = 18;
  const mx = Math.floor(W / 2);
  const mz = Math.floor(D / 2);

  // stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // massive stone walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "stone");

  // triple nave: 3 parallel interior halls (clear interior columns)
  // left nave columns
  for (let z = 3; z <= D - 4; z += 4) {
    addColumn(b, 6, z, 1, H - 2, "stone");
  }
  // right nave columns
  for (let z = 3; z <= D - 4; z += 4) {
    addColumn(b, W - 7, z, 1, H - 2, "stone");
  }

  // windows along sides
  for (let z = 3; z <= D - 4; z += 3) {
    for (let y = 3; y <= H - 4; y++) {
      add(b, 0, y, z, "glass");
      add(b, W - 1, y, z, "glass");
    }
  }

  // flying buttresses: stone protrusions every 4 blocks on exterior y=6-10
  for (let z = 2; z <= D - 3; z += 4) {
    for (let y = 6; y <= 10; y++) {
      // left side buttresses extending 2 blocks outward
      add(b, -1, y, z, "stone");
      add(b, -2, y, z, "stone");
      // right side buttresses
      add(b, W, y, z, "stone");
      add(b, W + 1, y, z, "stone");
    }
    // diagonal support: connect buttress to ground
    add(b, -1, 5, z, "stone");
    add(b, -2, 4, z, "stone");
    add(b, W, 5, z, "stone");
    add(b, W + 1, 4, z, "stone");
  }

  // massive rose window at back (5×5 pattern: glass border, gold center cross)
  for (let x = mx - 2; x <= mx + 2; x++) {
    for (let y = 8; y <= 12; y++) {
      const isCenter = x === mx && y === 10;
      const isCross = x === mx || y === 10;
      const type = isCenter ? "gold" : isCross ? "gold" : "glass";
      add(b, x, y, D - 1, type);
    }
  }

  // twin bell towers at front (3×3 stone extending to y=22)
  // left tower
  for (let y = 0; y <= 22; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 0; z <= 2; z++) {
        add(b, x, y, z, "stone");
      }
    }
  }
  add(b, 1, 22, 1, "glowstone");
  // right tower
  for (let y = 0; y <= 22; y++) {
    for (let x = W - 3; x <= W - 1; x++) {
      for (let z = 0; z <= 2; z++) {
        add(b, x, y, z, "stone");
      }
    }
  }
  add(b, W - 2, 22, 1, "glowstone");

  // central spire (1×1 stone column from y=12 to y=24 with gold tip)
  addColumn(b, mx, mz, 12, 24, "stone");
  add(b, mx, 25, mz, "gold");

  // pitched roof on main body
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // interior glowstone
  add(b, mx, 1, 4, "glowstone");
  add(b, mx, 1, mz, "glowstone");
  add(b, mx, 1, D - 4, "glowstone");
  add(b, 4, 1, mz, "glowstone");
  add(b, W - 5, 1, mz, "glowstone");
  add(b, mx, H - 2, mz, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// GOTHIC ENVIRONMENT EXPORT
// ═══════════════════════════════════════════════════════════════
export const GOTHIC = {
  id: "gothic",
  label: "Gothic Quarter",
  centerLandmark: "dark_cathedral",
  structures: [
    {
      id: "grand_cathedral",
      factory: grandCathedral,
      tags: ["religious", "grand", "dramatic"],
      chimneyH: 12,
      cascade: 10,
    },
    {
      id: "crypt",
      factory: crypt,
      tags: ["dramatic", "stone", "religious"],
      chimneyH: 4,
      cascade: 18,
    },
    {
      id: "haunted_mansion",
      factory: hauntedMansion,
      tags: ["residential", "dramatic", "tall"],
      chimneyH: 16,
      cascade: 10,
    },
    {
      id: "gargoyle_tower",
      factory: gargoyleTower,
      tags: ["tall", "dramatic", "stone"],
      chimneyH: 20,
      cascade: 8,
    },
    {
      id: "graveyard",
      factory: graveyard,
      tags: ["natural", "peaceful", "stone"],
      chimneyH: 5,
      cascade: 20,
    },
    {
      id: "iron_gate",
      factory: ironGate,
      tags: ["dramatic", "civic", "landmark"],
      chimneyH: 8,
      cascade: 15,
    },
    {
      id: "dark_cathedral",
      factory: darkCathedral,
      tags: ["landmark", "grand", "religious"],
      chimneyH: 25,
      cascade: 8,
    },
  ],
  defaultPalette: {
    wall: 0x3a3a42,
    floor: 0x2a2a30,
    accent: 0x1a151e,
    window: 0x8844cc,
    glow: 0xcc8800,
    roof: 0x3a3a42,
  },
};
