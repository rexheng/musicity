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

// ═══════════════════════════════════════════════════════════════
// FOREST — woodland village environment
// ═══════════════════════════════════════════════════════════════

function treehouse() {
  const b = [];

  // 4 spruce_wood trunk columns (2x2 each, corners at +-3)
  for (const cx of [-3, 3]) {
    for (const cz of [-3, 3]) {
      addBox(b, cx, 0, cz, cx + 1, 5, cz + 1, "spruce_wood");
    }
  }

  // oak_planks platform at y=6
  addFloor(b, -5, -5, 5, 5, 6, "oak_planks");

  // Cabin on platform: 7x7x4 oak_planks walls (centered)
  const cabX1 = -3,
    cabX2 = 3,
    cabZ1 = -3,
    cabZ2 = 3;
  const winSkip = new Set();
  // Glass windows: y=8-9 on all 4 sides, every other block
  for (let y = 8; y <= 9; y++) {
    for (let x = cabX1 + 1; x < cabX2; x += 2) {
      winSkip.add(`${x},${y},${cabZ1}`);
      winSkip.add(`${x},${y},${cabZ2}`);
    }
    for (let z = cabZ1 + 1; z < cabZ2; z += 2) {
      winSkip.add(`${cabX1},${y},${z}`);
      winSkip.add(`${cabX2},${y},${z}`);
    }
  }
  addWalls(b, cabX1, cabZ1, cabX2, cabZ2, 7, 10, "oak_planks", {
    skip: winSkip,
  });

  // Place glass where we skipped
  for (const key of winSkip) {
    const [x, y, z] = key.split(",").map(Number);
    add(b, x, y, z, "glass");
  }

  // Pitched leaf roof over cabin
  addPitchedRoof(b, cabX1, cabZ1, cabX2, cabZ2, 11, "leaves", 1);

  // Leaf canopy layers around trunk
  addDisc(b, 0, 0, 5, 10, "leaves");
  addDisc(b, 0, 0, 5, 11, "leaves");
  addDisc(b, 0, 0, 5, 12, "leaves");
  addDisc(b, 0, 0, 3, 13, "leaves");

  return sortBuild(b);
}

function rangerCabin() {
  const b = [];
  const W = 10,
    D = 8,
    H = 5;

  // Stone foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Spruce_wood log cabin walls
  const winSkip = new Set();
  // Glass windows on all sides y=2-3
  for (let y = 2; y <= 3; y++) {
    for (let x = 2; x <= W - 3; x += 3) {
      winSkip.add(`${x},${y},0`);
      winSkip.add(`${x},${y},${D - 1}`);
    }
    for (let z = 2; z <= D - 3; z += 3) {
      winSkip.add(`0,${y},${z}`);
      winSkip.add(`${W - 1},${y},${z}`);
    }
  }
  addWalls(b, 0, 0, W - 1, D - 1, 1, H, "spruce_wood", { skip: winSkip });
  for (const key of winSkip) {
    const [x, y, z] = key.split(",").map(Number);
    add(b, x, y, z, "glass");
  }

  // Stone chimney at back corner
  addColumn(b, W - 1, D - 1, 1, H + 2, "stone");

  // Pitched snow roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "snow", 1);

  // Porch: oak_planks floor extending 2 blocks at z=0
  addFloor(b, 0, -2, W - 1, -1, 0, "oak_planks");
  // Porch posts
  addColumn(b, 0, -2, 1, H, "spruce_wood");
  addColumn(b, W - 1, -2, 1, H, "spruce_wood");
  // Porch overhang
  addFlatRoof(b, 0, -2, W - 1, -1, H, "spruce_wood");

  return sortBuild(b);
}

function mushroomGrove() {
  const b = [];
  const cx = 7,
    cz = 7;

  // 3 mushrooms with different heights
  const mushrooms = [
    { sx: cx - 4, sz: cz - 4, h: 4, capR: 3 },
    { sx: cx, sz: cz, h: 6, capR: 4 },
    { sx: cx + 4, sz: cz + 4, h: 8, capR: 3 },
  ];

  for (const m of mushrooms) {
    // Stem: spruce_wood column, 2 blocks wide
    addBox(b, m.sx, 0, m.sz, m.sx + 1, m.h - 1, m.sz + 1, "spruce_wood");

    // Cap: red_wool disc at top
    addDisc(b, m.sx, m.sz, m.capR, m.h, "red_wool");
    addDisc(b, m.sx, m.sz, m.capR, m.h + 1, "red_wool");

    // Glow dots under cap
    const glowPositions = [
      [m.sx - 1, m.h - 1, m.sz],
      [m.sx + 2, m.h - 1, m.sz + 1],
      [m.sx, m.h - 1, m.sz + 2],
    ];
    for (const [gx, gy, gz] of glowPositions) {
      add(b, gx, gy, gz, "glowstone");
    }
  }

  return sortBuild(b);
}

function stoneBridge() {
  const b = [];
  const L = 20,
    W = 6,
    H = 7;

  // Solid stone floor at y=5
  addFloor(b, 0, 0, L - 1, W - 1, 5, "stone");

  // Stone base structure
  // Left pier (z=0-5, x=0-3)
  addBox(b, 0, 0, 0, 3, 4, W - 1, "stone");
  // Right pier (z=0-5, x=16-19)
  addBox(b, L - 4, 0, 0, L - 1, 4, W - 1, "stone");

  // Arch opening: clear middle 12 blocks (x=4..15), y=1-4
  // Arch border blocks at y=4 (top of arch)
  for (let x = 4; x <= 15; x++) {
    for (let z = 0; z <= W - 1; z++) {
      add(b, x, 0, z, "stone");
    }
  }

  // Railings at y=6 on edges (z=0 and z=W-1)
  for (let x = 0; x < L; x++) {
    add(b, x, 6, 0, "stone");
    add(b, x, 6, W - 1, "stone");
  }

  // Glowstone lamps at each end
  add(b, 0, 6, 0, "glowstone");
  add(b, 0, 6, W - 1, "glowstone");
  add(b, L - 1, 6, 0, "glowstone");
  add(b, L - 1, 6, W - 1, "glowstone");

  return sortBuild(b);
}

function druidCircle() {
  const b = [];
  const cx = 8,
    cz = 8;
  const pillarR = 6;

  // 8 stone pillars in a circle
  const pillarCount = 8;
  for (let i = 0; i < pillarCount; i++) {
    const angle = (i / pillarCount) * Math.PI * 2;
    const px = cx + Math.round(pillarR * Math.cos(angle));
    const pz = cz + Math.round(pillarR * Math.sin(angle));
    addColumn(b, px, pz, 0, 3, "stone");
  }

  // Central stone altar (3x3x2 with gold on top)
  addBox(b, cx - 1, 0, cz - 1, cx + 1, 1, cz + 1, "stone");
  add(b, cx, 2, cz, "gold");

  // Glowstone inlay ring on floor
  addRing(b, cx, cz, 4, 0, "glowstone");

  return sortBuild(b);
}

function lumberMill() {
  const b = [];
  const W = 16,
    D = 10,
    H = 6;

  // Stone foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Back wall (z=D-1)
  for (let y = 1; y <= H; y++) {
    for (let x = 0; x < W; x++) {
      add(b, x, y, D - 1, "spruce_wood");
    }
  }

  // One side wall (x=0)
  for (let y = 1; y <= H; y++) {
    for (let z = 0; z < D; z++) {
      add(b, 0, y, z, "spruce_wood");
    }
  }

  // Oak_planks support posts (open-sided shed)
  addColumn(b, W - 1, 0, 1, H, "oak_planks");
  addColumn(b, W - 1, D - 1, 1, H, "oak_planks");
  addColumn(b, Math.floor(W / 2), 0, 1, H, "oak_planks");

  // Spruce_wood roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H + 1, "spruce_wood", 1);

  // Log pile: stacked spruce_wood blocks 3 high in corner
  addBox(b, W - 4, 1, D - 4, W - 2, 3, D - 2, "spruce_wood");

  return sortBuild(b);
}

function ancientOak() {
  const b = [];
  const cx = 10,
    cz = 10;

  // Massive trunk (3x3 for y=0-8)
  addBox(b, cx - 1, 0, cz - 1, cx + 1, 8, cz + 1, "spruce_wood");

  // Branches extending at y=9 in 4 directions
  for (let i = 1; i <= 4; i++) {
    add(b, cx + i, 9, cz, "spruce_wood");
    add(b, cx - i, 9, cz, "spruce_wood");
    add(b, cx, 9, cz + i, "spruce_wood");
    add(b, cx, 9, cz - i, "spruce_wood");
  }

  // Layered leaf canopy
  for (let y = 10; y <= 13; y++) addDisc(b, cx, cz, 8, y, "leaves");
  for (let y = 14; y <= 17; y++) addDisc(b, cx, cz, 6, y, "leaves");
  for (let y = 18; y <= 20; y++) addDisc(b, cx, cz, 3, y, "leaves");

  // Glowstone vines (scattered glow blocks hanging from canopy)
  const vineSpots = [
    [cx - 5, 9, cz],
    [cx + 5, 9, cz],
    [cx, 9, cz - 5],
    [cx, 9, cz + 5],
    [cx - 3, 8, cz - 3],
    [cx + 3, 8, cz + 3],
    [cx + 3, 8, cz - 3],
    [cx - 3, 8, cz + 3],
    [cx - 6, 9, cz - 2],
    [cx + 6, 9, cz + 2],
    [cx - 2, 9, cz + 6],
    [cx + 2, 9, cz - 6],
  ];
  for (const [vx, vy, vz] of vineSpots) {
    add(b, vx, vy, vz, "glowstone");
  }

  // Hollow interior with glowstone altar
  // Clear a 1x1 column inside trunk
  add(b, cx, 1, cz, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// FOREST ENVIRONMENT
// ═══════════════════════════════════════════════════════════════

export const FOREST = {
  id: "forest",
  label: "Enchanted Forest",
  centerLandmark: {
    id: "ancient_oak",
    factory: ancientOak,
    tags: ["landmark", "natural", "grand"],
  },
  structures: [
    {
      id: "treehouse",
      factory: treehouse,
      tags: ["natural", "cozy", "wooden"],
    },
    {
      id: "ranger_cabin",
      factory: rangerCabin,
      tags: ["residential", "small", "warm"],
    },
    {
      id: "mushroom_grove",
      factory: mushroomGrove,
      tags: ["natural", "dramatic", "peaceful"],
    },
    {
      id: "stone_bridge",
      factory: stoneBridge,
      tags: ["utility", "stone", "wide"],
    },
    {
      id: "druid_circle",
      factory: druidCircle,
      tags: ["religious", "stone", "peaceful"],
    },
    {
      id: "lumber_mill",
      factory: lumberMill,
      tags: ["utility", "wide", "wooden"],
    },
  ],
  defaultPalette: {
    wall: 0x2e7d32,
    floor: 0x3e2723,
    accent: 0x5d4037,
    window: 0x88cc44,
    glow: 0xffee44,
    roof: 0x228b22,
  },
};
