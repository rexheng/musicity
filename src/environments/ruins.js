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
// RUINS — crumbling ancient civilization environment
// ═══════════════════════════════════════════════════════════════

function brokenColosseum() {
  const b = [];
  const cx = 9,
    cz = 9;

  // Oval stone walls — addRing for y=0-8, DELETE ~30% via deterministic hash
  for (let y = 0; y <= 8; y++) {
    for (let x = cx - 8; x <= cx + 8; x++) {
      for (let z = cz - 8; z <= cz + 8; z++) {
        const dx = x - cx,
          dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 8 * 8 || d2 < 7 * 7) continue;

        // Deterministic hash: skip if (x*7+z*13+y*3)%10 < 3
        if ((x * 7 + z * 13 + y * 3) % 10 < 3) continue;

        b.push({ x, y, z, type: "stone" });
      }
    }
  }

  // Tiered interior seating (stone steps at y=1-3, shrinking inward)
  for (let tier = 0; tier < 3; tier++) {
    const r = 6 - tier;
    const y = tier + 1;
    addRing(b, cx, cz, r, y, "stone");
  }

  // Floor
  addDisc(b, cx, cz, 3, 0, "cobblestone");

  return sortBuild(b);
}

function crumbledTemple() {
  const b = [];
  const W = 14,
    D = 10,
    H = 7;

  // Stone foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Front colonnade: 6 stone columns
  const columnXs = [1, 3, 5, 7, 9, 11];
  for (const cx of columnXs) {
    // Columns at x=5 and x=9 are broken (shorter)
    const topY = cx === 5 || cx === 9 ? 3 : 5;
    addColumn(b, cx, 0, 1, topY, "stone");
  }

  // Partial pitched stone roof (only z=0-5, rest missing)
  addPitchedRoof(b, 0, 0, W - 1, 5, H, "stone", 0);

  // Interior walls (partial — back and sides z=1-9)
  for (let y = 1; y <= H - 1; y++) {
    for (let z = 1; z < D; z++) {
      add(b, 0, y, z, "stone");
      add(b, W - 1, y, z, "stone");
    }
  }
  // Back wall
  for (let y = 1; y <= H - 1; y++) {
    for (let x = 0; x < W; x++) {
      add(b, x, y, D - 1, "stone");
    }
  }

  // Interior altar
  addBox(b, 6, 1, 7, 8, 2, 8, "stone");
  add(b, 7, 3, 7, "gold");

  return sortBuild(b);
}

function obelisk() {
  const b = [];

  // Tapered stone column
  // y=0-14: full 5x5 walls
  addWalls(b, 0, 0, 4, 4, 0, 14, "stone");

  // y=15: 3x3
  addWalls(b, 1, 1, 3, 3, 15, 15, "stone");

  // y=16: 1x1
  add(b, 2, 16, 2, "stone");

  // Gold capstone at y=17
  add(b, 2, 17, 2, "gold");

  // Accent bands (spruce_wood) at y=4,8,12
  for (const y of [4, 8, 12]) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 4; z++) {
        if (x > 0 && x < 4 && z > 0 && z < 4) continue;
        add(b, x, y, z, "spruce_wood");
      }
    }
  }

  return sortBuild(b);
}

function sunkenPlaza() {
  const b = [];
  const S = 16;

  // Floor at y=-2 (below terrain), cracked pattern
  for (let x = 0; x < S; x++) {
    for (let z = 0; z < S; z++) {
      // Alternate cobblestone and stone every 2 blocks
      const type =
        (Math.floor(x / 2) + Math.floor(z / 2)) % 2 === 0
          ? "cobblestone"
          : "stone";
      add(b, x, -2, z, type);
    }
  }

  // Central pool (ice blocks 4x4 at y=-2)
  const poolX1 = 6,
    poolZ1 = 6;
  for (let x = poolX1; x < poolX1 + 4; x++) {
    for (let z = poolZ1; z < poolZ1 + 4; z++) {
      add(b, x, -2, z, "ice");
    }
  }

  // Broken perimeter wall (stone, 1 high, with gaps)
  for (let x = 0; x < S; x++) {
    // Skip gaps deterministically
    if (x % 4 !== 3) add(b, x, -1, 0, "stone");
    if (x % 5 !== 2) add(b, x, -1, S - 1, "stone");
  }
  for (let z = 1; z < S - 1; z++) {
    if (z % 4 !== 1) add(b, 0, -1, z, "stone");
    if (z % 5 !== 3) add(b, S - 1, -1, z, "stone");
  }

  return sortBuild(b);
}

function aqueductSegment() {
  const b = [];
  const L = 22,
    W = 5,
    H = 12;

  // 3 stone arches, each 6 wide with 4-block opening
  // Arches at x: 0-5, 8-13, 16-21 (gaps at 6-7, 14-15 are pillars)
  for (let archIdx = 0; archIdx < 3; archIdx++) {
    const startX = archIdx * 8;

    // Solid side walls of each arch
    for (let y = 0; y <= 9; y++) {
      for (let z = 0; z < W; z++) {
        add(b, startX, y, z, "stone");
        add(b, startX + 5, y, z, "stone");
      }
    }

    // Top of arch (bridge between pillars)
    for (let x = startX; x <= startX + 5; x++) {
      for (let z = 0; z < W; z++) {
        add(b, x, 9, z, "stone");
      }
    }

    // Arch floor at bottom
    for (let x = startX; x <= startX + 5; x++) {
      for (let z = 0; z < W; z++) {
        add(b, x, 0, z, "stone");
      }
    }
  }

  // Supporting pillars between arches
  for (const px of [6, 7, 14, 15]) {
    for (let y = 0; y <= 9; y++) {
      for (let z = 0; z < W; z++) {
        add(b, px, y, z, "stone");
      }
    }
  }

  // Water channel on top (ice blocks at y=10 across full length)
  for (let x = 0; x < L; x++) {
    for (let z = 1; z < W - 1; z++) {
      add(b, x, 10, z, "ice");
    }
  }

  // Side walls of channel
  for (let x = 0; x < L; x++) {
    add(b, x, 10, 0, "stone");
    add(b, x, 10, W - 1, "stone");
  }

  return sortBuild(b);
}

function tombEntrance() {
  const b = [];
  const W = 10,
    D = 8,
    H = 6;

  // Stone base/floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // Side walls
  for (let y = 1; y <= H; y++) {
    for (let z = 0; z < D; z++) {
      add(b, 0, y, z, "stone");
      add(b, W - 1, y, z, "stone");
    }
  }

  // Back wall
  for (let y = 1; y <= H; y++) {
    for (let x = 1; x < W - 1; x++) {
      add(b, x, y, D - 1, "stone");
    }
  }

  // Front wall with door opening (3 wide, 3 high, centered)
  const doorX1 = Math.floor(W / 2) - 1;
  const doorX2 = doorX1 + 2;
  for (let y = 1; y <= H; y++) {
    for (let x = 1; x < W - 1; x++) {
      // Skip door opening
      if (x >= doorX1 && x <= doorX2 && y >= 1 && y <= 3) continue;
      add(b, x, y, 0, "stone");
    }
  }

  // Triangular pediment at front
  for (let row = 0; row <= 3; row++) {
    const xL = row + 1;
    const xR = W - 2 - row;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++) {
      add(b, x, H + 1 + row, 0, "stone");
    }
  }

  // Stone sarcophagus inside
  addBox(b, 4, 1, 3, 6, 1, 7, "stone");
  addBox(b, 4, 2, 3, 6, 2, 7, "cobblestone");

  // Glowstone torches flanking entry
  add(b, doorX1 - 1, 3, 0, "glowstone");
  add(b, doorX2 + 1, 3, 0, "glowstone");

  return sortBuild(b);
}

function ziggurat() {
  const b = [];

  // 5-tier stepped pyramid
  const tiers = [
    { size: 22, yStart: 0, yEnd: 2 },
    { size: 18, yStart: 3, yEnd: 5 },
    { size: 14, yStart: 6, yEnd: 8 },
    { size: 10, yStart: 9, yEnd: 11 },
    { size: 6, yStart: 12, yEnd: 14 },
  ];

  for (const tier of tiers) {
    const half = Math.floor(tier.size / 2);
    const x1 = 11 - half,
      z1 = 11 - half;
    const x2 = x1 + tier.size - 1,
      z2 = z1 + tier.size - 1;

    // Solid tier
    for (let y = tier.yStart; y <= tier.yEnd; y++) {
      addFloor(b, x1, z1, x2, z2, y, "stone");
    }
  }

  // Central staircase (3 wide, z=0 face, steps going up)
  const stairCx = 11;
  for (let tier = 0; tier < 5; tier++) {
    const yBase = tier * 3;
    const tierHalf = Math.floor((22 - tier * 4) / 2);
    const tierZ1 = 11 - tierHalf;

    for (let step = 0; step < 3; step++) {
      const y = yBase + step;
      const z = tierZ1 - 1 - step;
      for (let x = stairCx - 1; x <= stairCx + 1; x++) {
        add(b, x, y, z, "cobblestone");
      }
    }
  }

  // Gold altar at summit with glowstone
  addBox(b, 10, 15, 10, 12, 15, 12, "stone");
  add(b, 11, 16, 11, "gold");
  add(b, 10, 15, 10, "glowstone");
  add(b, 12, 15, 10, "glowstone");
  add(b, 10, 15, 12, "glowstone");
  add(b, 12, 15, 12, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// RUINS ENVIRONMENT
// ═══════════════════════════════════════════════════════════════

export const RUINS = {
  id: "ruins",
  label: "Ancient Ruins",
  centerLandmark: {
    id: "ziggurat",
    factory: ziggurat,
    tags: ["landmark", "grand", "religious"],
  },
  structures: [
    {
      id: "broken_colosseum",
      factory: brokenColosseum,
      tags: ["grand", "stone", "dramatic"],
    },
    {
      id: "crumbled_temple",
      factory: crumbledTemple,
      tags: ["religious", "stone", "peaceful"],
    },
    {
      id: "obelisk",
      factory: obelisk,
      tags: ["tall", "dramatic", "landmark"],
    },
    {
      id: "sunken_plaza",
      factory: sunkenPlaza,
      tags: ["wide", "stone", "peaceful"],
    },
    {
      id: "aqueduct_segment",
      factory: aqueductSegment,
      tags: ["utility", "stone", "wide"],
    },
    {
      id: "tomb_entrance",
      factory: tombEntrance,
      tags: ["dramatic", "stone", "religious"],
    },
  ],
  defaultPalette: {
    wall: 0xc2b280,
    floor: 0x8b7355,
    accent: 0x6b5b3a,
    window: 0xd4c090,
    glow: 0xffd700,
    roof: 0xc2b280,
  },
};
