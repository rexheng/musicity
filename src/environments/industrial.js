// ═══════════════════════════════════════════════════════════════
// INDUSTRIAL ENVIRONMENT — factories, warehouses, heavy infrastructure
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

// ── factory  18×14×10 ─────────────────────────────────────────
function factory() {
  const b = [];
  const W = 18,
    D = 14,
    H = 10;

  // stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "stone");

  // large glass window bays on long walls (z=0 and z=D-1), y=3-7
  for (let y = 3; y <= 7; y++) {
    for (let x = 2; x <= W - 3; x += 2) {
      add(b, x, y, 0, "glass");
      add(b, x, y, D - 1, "glass");
    }
  }

  // sawtooth roof: repeating triangle per 6-block section along X
  for (let section = 0; section < W; section += 6) {
    const xEnd = Math.min(section + 5, W - 1);
    for (let x = section; x <= xEnd; x++) {
      const localX = x - section;
      // rises from y=10 to y=13 over 3 blocks, then drops
      const roofY = localX <= 3 ? H + localX : H + (5 - localX);
      for (let z = 0; z <= D - 1; z++) {
        add(b, x, roofY, z, "stone");
      }
    }
  }

  // tall chimney stack at corner (x=W-1, z=D-1)
  addColumn(b, W - 1, D - 1, 0, 14, "stone");
  add(b, W - 1, 15, D - 1, "glowstone");
  add(b, W - 1, 16, D - 1, "glowstone");

  // interior glow
  add(b, 9, 1, 7, "glowstone");

  return sortBuild(b);
}

// ── warehouse  20×16×8 ────────────────────────────────────────
function warehouse() {
  const b = [];
  const W = 20,
    D = 16,
    H = 8;

  // stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls — skip front opening (z=0, x=4-15, y=1-6)
  const skip = new Set();
  for (let x = 4; x <= 15; x++) {
    for (let y = 1; y <= 6; y++) {
      skip.add(`${x},${y},0`);
    }
  }
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "stone", { skip });

  // corrugated texture: alternating stone/spruce_wood columns on walls
  for (let x = 0; x <= W - 1; x += 2) {
    for (let y = 1; y <= H - 1; y++) {
      // back wall
      add(b, x, y, D - 1, "spruce_wood");
    }
  }
  for (let z = 0; z <= D - 1; z += 2) {
    for (let y = 1; y <= H - 1; y++) {
      // side walls
      add(b, 0, y, z, "spruce_wood");
      add(b, W - 1, y, z, "spruce_wood");
    }
  }

  // flat oak_planks roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "oak_planks");

  // interior glow
  add(b, 10, 1, 8, "glowstone");

  return sortBuild(b);
}

// ── smokestack  6×6×24 ───────────────────────────────────────
function smokestack() {
  const b = [];
  const cx = 3,
    cz = 3;

  // octagonal stone tower — addRing r=2 for each y level
  for (let y = 0; y <= 22; y++) {
    addRing(b, cx, cz, 2, y, "stone");
  }

  // spruce_wood accent bands at y=6, 12, 18
  for (const y of [6, 12, 18]) {
    addRing(b, cx, cz, 2, y, "spruce_wood");
  }

  // glowstone top at y=23-24
  addRing(b, cx, cz, 2, 23, "glowstone");
  addRing(b, cx, cz, 2, 24, "glowstone");

  return sortBuild(b);
}

// ── rail_depot  22×10×7 ──────────────────────────────────────
function railDepot() {
  const b = [];
  const W = 22,
    D = 10,
    H = 7;

  // stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls on sides only (z=0 and z=D-1 open for open-ended hall)
  for (let y = 1; y <= H - 1; y++) {
    for (let z = 0; z <= D - 1; z++) {
      add(b, 0, y, z, "stone");
      add(b, W - 1, y, z, "stone");
    }
  }

  // stone arch roof — arches at each x slice
  for (let x = 1; x <= W - 2; x++) {
    for (let z = 0; z <= D - 1; z++) {
      // arch profile across z: peak at center
      const centerZ = (D - 1) / 2;
      const dist = Math.abs(z - centerZ) / centerZ;
      const roofY = H - 1 + Math.round((1 - dist * dist) * 2);
      add(b, x, roofY, z, "stone");
    }
  }

  // 2 rail tracks on floor (spruce_wood lines at z=3 and z=7)
  for (let x = 0; x <= W - 1; x++) {
    add(b, x, 0, 3, "spruce_wood");
    add(b, x, 0, 7, "spruce_wood");
  }

  // stone platform edges at z=0 and z=D-1
  for (let x = 0; x <= W - 1; x++) {
    add(b, x, 1, 0, "stone");
    add(b, x, 1, D - 1, "stone");
  }

  // interior glow
  add(b, 11, 1, 5, "glowstone");

  return sortBuild(b);
}

// ── water_tower  8×8×16 ──────────────────────────────────────
function waterTower() {
  const b = [];
  const cx = 4,
    cz = 4;

  // 4 spruce_wood leg columns at corners, y=0-8
  addColumn(b, 1, 1, 0, 8, "spruce_wood");
  addColumn(b, 1, 7, 0, 8, "spruce_wood");
  addColumn(b, 7, 1, 0, 8, "spruce_wood");
  addColumn(b, 7, 7, 0, 8, "spruce_wood");

  // cylindrical stone tank at top (addRing r=3, y=9-14)
  for (let y = 9; y <= 14; y++) {
    addRing(b, cx, cz, 3, y, "stone");
  }

  // cap with flat roof at y=15
  addDisc(b, cx, cz, 3, 15, "stone");

  // spruce_wood ladder on one leg (x=1, z=1)
  for (let y = 0; y <= 8; y++) {
    add(b, 2, y, 1, "spruce_wood");
  }

  return sortBuild(b);
}

// ── crane  6×6×20 ────────────────────────────────────────────
function crane() {
  const b = [];

  // lattice tower: 4 corner posts only, y=0-16
  addColumn(b, 0, 0, 0, 16, "stone");
  addColumn(b, 0, 5, 0, 16, "stone");
  addColumn(b, 5, 0, 0, 16, "stone");
  addColumn(b, 5, 5, 0, 16, "stone");

  // horizontal cross braces every 4 levels for lattice effect
  for (const y of [4, 8, 12, 16]) {
    for (let x = 1; x <= 4; x++) {
      add(b, x, y, 0, "stone");
      add(b, x, y, 5, "stone");
    }
    for (let z = 1; z <= 4; z++) {
      add(b, 0, y, z, "stone");
      add(b, 5, y, z, "stone");
    }
  }

  // horizontal boom arm: oak_planks extending 10 blocks in +x at y=16
  for (let x = 6; x <= 15; x++) {
    add(b, x, 16, 2, "oak_planks");
    add(b, x, 16, 3, "oak_planks");
  }

  // counterweight at boom end (stone 2×2)
  addBox(b, 14, 17, 2, 15, 18, 3, "stone");

  return sortBuild(b);
}

// ── blast_furnace (CENTER)  18×18×20 ─────────────────────────
function blastFurnace() {
  const b = [];
  const cx = 9,
    cz = 9;

  // massive cylindrical body: addRing r=7, y=0-16, stone
  for (let y = 0; y <= 16; y++) {
    addRing(b, cx, cz, 7, y, "stone");
  }

  // fill floor
  addDisc(b, cx, cz, 7, 0, "stone");

  // 4 buttress supports at compass points
  for (const [bx, bz] of [
    [cx, cz - 8],
    [cx, cz + 8],
    [cx - 8, cz],
    [cx + 8, cz],
  ]) {
    addBox(b, bx - 1, 0, bz - 1, bx + 1, 10, bz + 1, "stone");
  }

  // glow vents: glowstone blocks at y=4, 8, 12 around perimeter
  for (const y of [4, 8, 12]) {
    addRing(b, cx, cz, 7, y, "glowstone");
  }

  // catwalk ring at y=17 (addRing r=8, oak_planks)
  addRing(b, cx, cz, 8, 17, "oak_planks");

  // gold cap at summit
  addDisc(b, cx, cz, 3, 18, "gold");
  addDisc(b, cx, cz, 2, 19, "gold");
  add(b, cx, 20, cz, "gold");

  // interior glow
  add(b, cx, 1, cz, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// INDUSTRIAL ENVIRONMENT EXPORT
// ═══════════════════════════════════════════════════════════════
export const INDUSTRIAL = {
  id: "industrial",
  label: "Industrial District",
  centerLandmark: "blast_furnace",
  structures: [
    {
      id: "factory",
      factory: factory,
      tags: ["utility", "wide", "commercial"],
      chimneyH: 16,
      cascade: 12,
    },
    {
      id: "warehouse",
      factory: warehouse,
      tags: ["utility", "wide", "commercial"],
      chimneyH: 8,
      cascade: 18,
    },
    {
      id: "smokestack",
      factory: smokestack,
      tags: ["tall", "dramatic", "utility"],
      chimneyH: 24,
      cascade: 8,
    },
    {
      id: "rail_depot",
      factory: railDepot,
      tags: ["utility", "wide", "civic"],
      chimneyH: 9,
      cascade: 15,
    },
    {
      id: "water_tower",
      factory: waterTower,
      tags: ["tall", "utility", "landmark"],
      chimneyH: 16,
      cascade: 10,
    },
    {
      id: "crane",
      factory: crane,
      tags: ["tall", "dramatic", "utility"],
      chimneyH: 20,
      cascade: 10,
    },
    {
      id: "blast_furnace",
      factory: blastFurnace,
      tags: ["landmark", "grand", "dramatic"],
      chimneyH: 20,
      cascade: 8,
    },
  ],
  defaultPalette: {
    wall: 0x5a5a5a,
    floor: 0x3a3a3a,
    accent: 0x8b4513,
    window: 0x8a9aa0,
    glow: 0xff8800,
    roof: 0x4a4a4a,
  },
};
