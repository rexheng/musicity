// ═══════════════════════════════════════════════════════════════
// WINTER ENVIRONMENT — festive holiday village, snow & warmth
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

// ── grand_christmas_tree  11×11×16 ───────────────────────────
function grandChristmasTree() {
  const b = [];
  const cx = 5,
    cz = 5;

  // trunk: spruce_wood at center, y=0 to y=2
  addColumn(b, cx, cz, 0, 2, "spruce_wood");

  // tiered leaf layers as diamond shapes from y=3 (r=5) to y=14 (r=0)
  for (let y = 3; y <= 14; y++) {
    const r = 5 - Math.floor(((y - 3) * 5) / 11);
    if (r < 0) break;

    for (let x = cx - r; x <= cx + r; x++) {
      for (let z = cz - r; z <= cz + r; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx + dz > r) continue;

        // ornaments at edges using deterministic placement
        const isEdge = dx + dz === r;
        if (isEdge && (x + y * 3) % 4 === 0) {
          const ornType =
            (x + y) % 3 === 0
              ? "red_wool"
              : (x + y) % 3 === 1
                ? "blue_wool"
                : "gold";
          add(b, x, y, z, ornType);
        } else {
          add(b, x, y, z, "leaves");
        }
      }
    }
  }

  // gold + glowstone star at y=15-16
  add(b, cx, 15, cz, "gold");
  add(b, cx - 1, 15, cz, "glowstone");
  add(b, cx + 1, 15, cz, "glowstone");
  add(b, cx, 15, cz - 1, "glowstone");
  add(b, cx, 15, cz + 1, "glowstone");
  add(b, cx, 16, cz, "gold");

  return sortBuild(b);
}

// ── gingerbread_house  12×10×8 ───────────────────────────────
function gingerbreadHouse() {
  const b = [];
  const W = 12,
    D = 10,
    H = 8;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "oak_planks");

  // oak_planks walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 3, "oak_planks");

  // red_wool trim bands at y=1 and y=4
  for (let x = 0; x <= W - 1; x++) {
    for (let z = 0; z <= D - 1; z++) {
      if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
      add(b, x, 1, z, "red_wool");
      add(b, x, 4, z, "red_wool");
    }
  }

  // spruce_wood corner posts
  const corners = [
    [0, 0],
    [0, D - 1],
    [W - 1, 0],
    [W - 1, D - 1],
  ];
  for (const [cx, cz] of corners) {
    addColumn(b, cx, cz, 0, H - 3, "spruce_wood");
  }

  // glass candy windows on front and back
  for (let x = 3; x <= W - 4; x += 3) {
    add(b, x, 2, 0, "glass");
    add(b, x, 3, 0, "glass");
    add(b, x, 2, D - 1, "glass");
    add(b, x, 3, D - 1, "glass");
  }

  // glass candy windows on sides
  for (let z = 3; z <= D - 4; z += 3) {
    add(b, 0, 2, z, "glass");
    add(b, 0, 3, z, "glass");
    add(b, W - 1, 2, z, "glass");
    add(b, W - 1, 3, z, "glass");
  }

  // glowstone doorway light
  add(b, Math.floor(W / 2), 4, 0, "glowstone");

  // pitched snow roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H - 2, "snow");

  return sortBuild(b);
}

// ── ice_castle  16×16×14 ─────────────────────────────────────
function iceCastle() {
  const b = [];
  const W = 16,
    D = 16,
    H = 14;

  // glass walls (translucent ice look)
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");
  addWalls(b, 2, 2, W - 3, D - 3, 1, 9, "glass");

  // snow roof on main body
  addFlatRoof(b, 2, 2, W - 3, D - 3, 10, "snow");

  // 4 corner turrets: addRing r=2, y=0-12
  const turretPositions = [
    [2, 2],
    [2, D - 3],
    [W - 3, 2],
    [W - 3, D - 3],
  ];
  for (const [tcx, tcz] of turretPositions) {
    for (let y = 0; y <= 12; y++) {
      addRing(b, tcx, tcz, 2, y, "glass");
    }
    // pointed glass caps on turrets
    addDisc(b, tcx, tcz, 2, 13, "glass");
    addDisc(b, tcx, tcz, 1, 14, "glass");
    add(b, tcx, 15, tcz, "glass");
  }

  // central throne room interior glowstone
  const mx = Math.floor(W / 2);
  const mz = Math.floor(D / 2);
  add(b, mx, 1, mz, "glowstone");
  add(b, mx - 2, 1, mz, "glowstone");
  add(b, mx + 2, 1, mz, "glowstone");
  add(b, mx, 1, mz - 2, "glowstone");
  add(b, mx, 1, mz + 2, "glowstone");
  add(b, mx, 5, mz, "glowstone");

  return sortBuild(b);
}

// ── ski_lodge  18×12×8 ───────────────────────────────────────
function skiLodge() {
  const b = [];
  const W = 18,
    D = 12,
    H = 8;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // oak_planks walls only y=1-3
  addWalls(b, 0, 0, W - 1, D - 1, 1, 3, "oak_planks");

  // large glass front wall (z=0, nearly all glass y=1-6)
  for (let x = 2; x <= W - 3; x++) {
    for (let y = 1; y <= 6; y++) {
      add(b, x, y, 0, "glass");
    }
  }

  // steep pitched snow roof starting at y=4 with overhang=2
  addPitchedRoof(b, 0, 0, W - 1, D - 1, 4, "snow", 2);

  // stone chimney on one side
  addColumn(b, W - 2, D - 2, 1, H + 2, "stone");
  addColumn(b, W - 3, D - 2, 1, H + 2, "stone");

  // spruce_wood porch posts along front
  for (let x = 1; x <= W - 2; x += 4) {
    addColumn(b, x, -1, 1, 3, "spruce_wood");
  }

  // interior glow
  add(b, Math.floor(W / 2), 1, Math.floor(D / 2), "glowstone");
  add(b, 3, 1, Math.floor(D / 2), "glowstone");

  return sortBuild(b);
}

// ── snowman_field  14×14×5 ───────────────────────────────────
function snowmanField() {
  const b = [];

  // snow ground
  addFloor(b, 0, 0, 13, 13, 0, "snow");

  // 3 snowmen at different positions
  const snowmenPositions = [
    [3, 3],
    [10, 5],
    [6, 11],
  ];
  for (const [sx, sz] of snowmenPositions) {
    // bottom disc r=2 at y=1
    addDisc(b, sx, sz, 2, 1, "snow");
    // middle disc r=1 at y=2 (approximate 1.5)
    addDisc(b, sx, sz, 1, 2, "snow");
    add(b, sx - 1, 2, sz, "snow");
    add(b, sx + 1, 2, sz, "snow");
    add(b, sx, 2, sz - 1, "snow");
    add(b, sx, 2, sz + 1, "snow");
    // head disc r=1 at y=3
    addDisc(b, sx, sz, 1, 3, "snow");
    // spruce_wood arms
    add(b, sx - 2, 2, sz, "spruce_wood");
    add(b, sx + 2, 2, sz, "spruce_wood");
    add(b, sx - 3, 2, sz, "spruce_wood");
    add(b, sx + 3, 2, sz, "spruce_wood");
    // gold button eyes
    add(b, sx - 1, 3, sz - 1, "gold");
    add(b, sx + 1, 3, sz - 1, "gold");
    // carrot nose (glowstone)
    add(b, sx, 3, sz - 2, "glowstone");
  }

  // scattered small snow-covered evergreen trees
  const treePositions = [
    [0, 8],
    [12, 1],
    [1, 13],
    [13, 12],
  ];
  for (const [tx, tz] of treePositions) {
    // trunk
    addColumn(b, tx, tz, 1, 3, "spruce_wood");
    // small leaf layers
    for (let dy = 2; dy <= 3; dy++) {
      add(b, tx - 1, dy, tz, "leaves");
      add(b, tx + 1, dy, tz, "leaves");
      add(b, tx, dy, tz - 1, "leaves");
      add(b, tx, dy, tz + 1, "leaves");
    }
    // snow cap
    add(b, tx, 4, tz, "snow");
  }

  return sortBuild(b);
}

// ── reindeer_stable  16×8×5 ─────────────────────────────────
function reindeerStable() {
  const b = [];
  const W = 16,
    D = 8,
    H = 5;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "oak_planks");

  // back wall (z=D-1)
  for (let x = 0; x <= W - 1; x++) {
    for (let y = 1; y <= H - 1; y++) {
      add(b, x, y, D - 1, "oak_planks");
    }
  }

  // side walls
  for (let z = 0; z <= D - 1; z++) {
    for (let y = 1; y <= H - 1; y++) {
      add(b, 0, y, z, "spruce_wood");
      add(b, W - 1, y, z, "spruce_wood");
    }
  }

  // spruce_wood stall dividers every 4 blocks (z=0 front is open)
  for (let sx = 4; sx <= W - 5; sx += 4) {
    for (let z = 1; z <= D - 2; z++) {
      for (let y = 1; y <= 3; y++) {
        add(b, sx, y, z, "spruce_wood");
      }
    }
  }

  // hay bales inside each stall (gold blocks stacked 2 high)
  for (let sx = 1; sx <= W - 3; sx += 4) {
    add(b, sx + 1, 1, D - 2, "gold");
    add(b, sx + 1, 2, D - 2, "gold");
  }

  // pitched snow roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H, "snow");

  return sortBuild(b);
}

// ── north_pole_workshop (CENTER)  22×18×14 ───────────────────
function northPoleWorkshop() {
  const b = [];
  const W = 22,
    D = 18,
    H = 14;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // large oak_planks building walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 4, "oak_planks");

  // spruce_wood trim at top of walls
  for (let x = 0; x <= W - 1; x++) {
    for (let z = 0; z <= D - 1; z++) {
      if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
      add(b, x, H - 4, z, "spruce_wood");
    }
  }

  // red_wool + snow candy-cane striped columns at entrance
  const entranceCols = [3, 5, W - 6, W - 4];
  for (const cx of entranceCols) {
    for (let y = 1; y <= H - 4; y++) {
      const type = y % 2 === 0 ? "red_wool" : "snow";
      add(b, cx, y, 0, type);
    }
  }

  // glass display windows showing interior
  for (let x = 7; x <= W - 8; x += 2) {
    for (let y = 2; y <= 6; y++) {
      add(b, x, y, 0, "glass");
    }
  }

  // side windows
  for (let z = 3; z <= D - 4; z += 3) {
    for (let y = 2; y <= 6; y++) {
      add(b, 0, y, z, "glass");
      add(b, W - 1, y, z, "glass");
    }
  }

  // gold + glowstone conveyor line on floor (center row)
  const convZ = Math.floor(D / 2);
  for (let x = 3; x <= W - 4; x++) {
    const type = x % 2 === 0 ? "glowstone" : "gold";
    add(b, x, 1, convZ, type);
  }

  // stone chimney
  addColumn(b, W - 3, D - 3, 1, H + 1, "stone");
  addColumn(b, W - 4, D - 3, 1, H + 1, "stone");
  addColumn(b, W - 3, D - 4, 1, H + 1, "stone");
  addColumn(b, W - 4, D - 4, 1, H + 1, "stone");

  // snow roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H - 3, "snow");

  // interior glow
  add(b, 5, 1, 5, "glowstone");
  add(b, 5, 1, D - 5, "glowstone");
  add(b, W - 6, 1, 5, "glowstone");
  add(b, W - 6, 1, D - 5, "glowstone");
  add(b, Math.floor(W / 2), 6, Math.floor(D / 2), "glowstone");

  return sortBuild(b);
}

// ── candy_cane_arch  10×3×12 ──────────────────────────────────
function candyCaneArch() {
  const b = [];
  // Two candy cane pillars: alternating red_wool / snow
  for (let y = 0; y <= 10; y++) {
    const t = y % 2 === 0 ? "red_wool" : "snow";
    add(b, 0, y, 0, t);
    add(b, 1, y, 0, t);
    add(b, 8, y, 0, t);
    add(b, 9, y, 0, t);
  }
  // Arch span across top
  for (let x = 2; x <= 7; x++) {
    const t = x % 2 === 0 ? "red_wool" : "snow";
    add(b, x, 11, 0, t);
    add(b, x, 10, 0, t);
  }
  // Gold star at center top
  add(b, 4, 12, 0, "gold");
  add(b, 5, 12, 0, "gold");
  add(b, 4, 11, 0, "glowstone");
  add(b, 5, 11, 0, "glowstone");
  return sortBuild(b);
}

// ── gift_pile  8×8×6 ─────────────────────────────────────────
function giftPile() {
  const b = [];
  const gifts = [
    { x: 0, z: 0, w: 3, d: 3, h: 2, color: "red_wool" },
    { x: 4, z: 0, w: 4, d: 3, h: 3, color: "blue_wool" },
    { x: 1, z: 4, w: 3, d: 3, h: 2, color: "green_wool" },
    { x: 5, z: 4, w: 3, d: 4, h: 2, color: "red_wool" },
    { x: 2, z: 2, w: 2, d: 2, h: 4, color: "gold" },
  ];
  for (const g of gifts) {
    for (let x = g.x; x < g.x + g.w; x++)
      for (let z = g.z; z < g.z + g.d; z++)
        for (let y = 0; y < g.h; y++) add(b, x, y, z, g.color);
    // Ribbon on top (spruce_wood cross)
    const cx = g.x + Math.floor(g.w / 2);
    const cz = g.z + Math.floor(g.d / 2);
    for (let x = g.x; x < g.x + g.w; x++) add(b, x, g.h, cz, "spruce_wood");
    for (let z = g.z; z < g.z + g.d; z++) add(b, cx, g.h, z, "spruce_wood");
    // Bow (gold dot)
    add(b, cx, g.h + 1, cz, "gold");
  }
  return sortBuild(b);
}

// ── advent_house  14×10×10 ───────────────────────────────────
function adventHouse() {
  const b = [];
  const W = 14,
    D = 10,
    H = 7;
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");
  addWalls(b, 0, 0, W - 1, D - 1, 1, H, "oak_planks");
  // 24 tiny "doors" on the front wall (colored squares in grid)
  const colors = ["red_wool", "green_wool", "blue_wool", "gold"];
  let doorNum = 0;
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 6; col++) {
      const x = 1 + col * 2;
      const y = 1 + row;
      add(b, x, y, 0, colors[doorNum % colors.length]);
      doorNum++;
    }
  // Star door at center for #25
  add(b, 6, 5, 0, "gold");
  add(b, 7, 5, 0, "gold");
  add(b, 6, 6, 0, "glowstone");
  add(b, 7, 6, 0, "glowstone");
  // Pitched snow roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H + 1, "snow");
  // Chimney
  addColumn(b, 11, 2, H + 1, H + 4, "stone");
  add(b, 6, 1, 5, "glowstone");
  return sortBuild(b);
}

// ── wreath_tower  8×8×14 ─────────────────────────────────────
function wreathTower() {
  const b = [];
  // Stone tower base
  for (let y = 0; y <= 10; y++) addRing(b, 4, 4, 3, y, "stone");
  // Wreath ring at top (leaves + red_wool berries)
  for (let y = 8; y <= 10; y++) {
    addRing(b, 4, 4, 4, y, "leaves");
    // Red berries at cardinal points
    for (const [dx, dz] of [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
    ]) {
      add(b, 4 + dx, y, 4 + dz, "red_wool");
    }
  }
  // Bow at bottom of wreath
  add(b, 4, 7, 0, "red_wool");
  add(b, 3, 7, 0, "red_wool");
  add(b, 5, 7, 0, "red_wool");
  // Glowing candle at top center
  addColumn(b, 4, 4, 11, 13, "gold");
  add(b, 4, 14, 4, "glowstone");
  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// WINTER ENVIRONMENT EXPORT
// ═══════════════════════════════════════════════════════════════
const _npw = {
  id: "north_pole_workshop",
  factory: northPoleWorkshop,
  tags: ["landmark", "grand", "festive", "christmas", "warm"],
  chimneyH: 15,
  cascade: 8,
};

export const WINTER = {
  id: "winter",
  label: "Winter Wonderland",
  centerLandmark: _npw,
  structures: [
    {
      id: "grand_christmas_tree",
      factory: grandChristmasTree,
      tags: ["natural", "tall", "festive", "christmas"],
      chimneyH: 16,
      cascade: 8,
    },
    {
      id: "gingerbread_house",
      factory: gingerbreadHouse,
      tags: ["residential", "cozy", "festive", "christmas", "warm"],
      chimneyH: 10,
      cascade: 15,
    },
    {
      id: "ice_castle",
      factory: iceCastle,
      tags: ["grand", "dramatic", "landmark", "festive"],
      chimneyH: 15,
      cascade: 8,
    },
    {
      id: "ski_lodge",
      factory: skiLodge,
      tags: ["residential", "large", "warm", "cozy"],
      chimneyH: 10,
      cascade: 12,
    },
    {
      id: "snowman_field",
      factory: snowmanField,
      tags: ["natural", "small", "festive", "christmas"],
      chimneyH: 5,
      cascade: 20,
    },
    {
      id: "reindeer_stable",
      factory: reindeerStable,
      tags: ["utility", "wide", "festive", "christmas", "warm"],
      chimneyH: 7,
      cascade: 15,
    },
    {
      id: "candy_cane_arch",
      factory: candyCaneArch,
      tags: ["festive", "christmas", "landmark", "small"],
      chimneyH: 12,
      cascade: 10,
    },
    {
      id: "gift_pile",
      factory: giftPile,
      tags: ["festive", "christmas", "small", "cozy"],
      chimneyH: 5,
      cascade: 20,
    },
    {
      id: "advent_house",
      factory: adventHouse,
      tags: ["residential", "festive", "christmas", "cozy", "warm"],
      chimneyH: 10,
      cascade: 15,
    },
    {
      id: "wreath_tower",
      factory: wreathTower,
      tags: ["festive", "christmas", "tall", "landmark", "natural"],
      chimneyH: 14,
      cascade: 10,
    },
    _npw,
  ],
  defaultPalette: {
    wall: 0xd7ccc8,
    floor: 0x9e9e9e,
    accent: 0xe53935,
    window: 0xadd8e6,
    glow: 0xffd600,
    roof: 0xf0f0f0,
  },
};
