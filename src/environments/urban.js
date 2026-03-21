// ═══════════════════════════════════════════════════════════════
// URBAN ENVIRONMENT — skyscrapers, offices, civic buildings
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

// ── office_tower  15×15×22 ──────────────────────────────────
function officeTower() {
  const b = [];
  const W = 15,
    D = 15,
    H = 22;

  // stone walls
  addWalls(b, 0, 0, W - 1, D - 1, 0, H - 1, "stone");

  // glass grid windows every 2nd block on y 2-20
  for (let y = 2; y <= 20; y += 2) {
    for (let x = 2; x <= W - 3; x += 3) {
      add(b, x, y, 0, "glass");
      add(b, x, y, D - 1, "glass");
    }
    for (let z = 2; z <= D - 3; z += 3) {
      add(b, 0, y, z, "glass");
      add(b, W - 1, y, z, "glass");
    }
  }

  // accent column corners
  const corners = [
    [0, 0],
    [0, D - 1],
    [W - 1, 0],
    [W - 1, D - 1],
  ];
  for (const [cx, cz] of corners) {
    addColumn(b, cx, cz, 0, H - 1, "spruce_wood");
  }

  // flat roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // interior glow
  add(b, 7, 1, 7, "glowstone");
  add(b, 7, 11, 7, "glowstone");

  return sortBuild(b);
}

// ── apartment_block  18×12×14 ───────────────────────────────
function apartmentBlock() {
  const b = [];
  const W = 18,
    D = 12,
    H = 14;

  // 3 floors — oak_planks walls per floor
  for (let floor = 0; floor < 3; floor++) {
    const yBase = floor * 5;
    const yTop = Math.min(yBase + 4, H - 1);

    // floor slab
    addFloor(b, 0, 0, W - 1, D - 1, yBase, "oak_planks");

    // walls for this floor
    addWalls(b, 0, 0, W - 1, D - 1, yBase + 1, yTop, "oak_planks");

    // repeating glass windows on all 4 faces
    for (let y = yBase + 1; y <= yTop; y++) {
      for (let x = 2; x <= W - 3; x += 3) {
        add(b, x, y, 0, "glass");
        add(b, x, y, D - 1, "glass");
      }
      for (let z = 2; z <= D - 3; z += 3) {
        add(b, 0, y, z, "glass");
        add(b, W - 1, y, z, "glass");
      }
    }
  }

  // balcony overhangs at y=5 and y=10
  for (const by of [5, 10]) {
    addFloor(b, -1, 0, W, D - 1, by, "stone");
  }

  // flat roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // interior glow
  add(b, 9, 1, 6, "glowstone");
  add(b, 9, 6, 6, "glowstone");
  add(b, 9, 11, 6, "glowstone");

  return sortBuild(b);
}

// ── parking_garage  20×16×10 ────────────────────────────────
function parkingGarage() {
  const b = [];
  const W = 20,
    D = 16,
    H = 10;

  // flat floor slabs at y=0, 4, 8
  for (const fy of [0, 4, 8]) {
    addFloor(b, 0, 0, W - 1, D - 1, fy, "stone");
  }

  // walls only on short faces (x=0 and x=W-1), long faces open
  for (let y = 1; y <= H - 1; y++) {
    for (let z = 0; z < D; z++) {
      add(b, 0, y, z, "stone");
      add(b, W - 1, y, z, "stone");
    }
  }

  // stone columns every 4 blocks on interior
  for (let x = 4; x <= W - 5; x += 4) {
    for (let z = 0; z <= D - 1; z += 4) {
      addColumn(b, x, z, 1, H - 1, "stone");
    }
  }

  // flat roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  return sortBuild(b);
}

// ── skyscraper  12×12×28 ────────────────────────────────────
function skyscraper() {
  const b = [];
  const W = 12,
    D = 12;

  // tier 1: y=1-10 full width
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");
  for (let y = 1; y <= 10; y++) {
    const type = y % 2 === 0 ? "glass" : "stone";
    addWalls(b, 0, 0, W - 1, D - 1, y, y, type);
  }

  // tier 2: y=11-20 width-2 (inset by 1)
  addFloor(b, 1, 1, W - 2, D - 2, 11, "stone");
  for (let y = 11; y <= 20; y++) {
    const type = y % 2 === 0 ? "glass" : "stone";
    addWalls(b, 1, 1, W - 2, D - 2, y, y, type);
  }

  // tier 3: y=21-28 width-4 (inset by 2)
  addFloor(b, 2, 2, W - 3, D - 3, 21, "stone");
  for (let y = 21; y <= 28; y++) {
    const type = y % 2 === 0 ? "glass" : "stone";
    addWalls(b, 2, 2, W - 3, D - 3, y, y, type);
  }

  // flat roof on top tier
  addFlatRoof(b, 2, 2, W - 3, D - 3, 29, "stone");

  // gold antenna
  addColumn(b, 5, 5, 29, 33, "gold");

  // interior glow
  add(b, 5, 1, 5, "glowstone");
  add(b, 5, 12, 5, "glowstone");
  add(b, 5, 22, 5, "glowstone");

  return sortBuild(b);
}

// ── convenience_store  12×10×5 ──────────────────────────────
function convenienceStore() {
  const b = [];
  const W = 12,
    D = 10,
    H = 5;

  // floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // oak_planks walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "oak_planks");

  // glass storefront: z=0, x=1-8, y=1-3
  for (let x = 1; x <= 8; x++) {
    for (let y = 1; y <= 3; y++) {
      add(b, x, y, 0, "glass");
    }
  }

  // flat roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // glowstone sign — 3 blocks above door (y=H on storefront face)
  add(b, 4, H, 0, "glowstone");
  add(b, 5, H, 0, "glowstone");
  add(b, 6, H, 0, "glowstone");

  // interior glow
  add(b, 5, 1, 5, "glowstone");

  return sortBuild(b);
}

// ── police_station  16×12×8 ─────────────────────────────────
function policeStation() {
  const b = [];
  const W = 16,
    D = 12,
    H = 8;

  // stone foundation
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone facade walls
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "stone");

  // windows with spruce_wood accent bars on every other window block
  for (let y = 2; y <= H - 2; y++) {
    for (let x = 2; x <= W - 3; x += 3) {
      // front face
      add(b, x, y, 0, "glass");
      if (x % 6 === 2) add(b, x + 1, y, 0, "spruce_wood");
      // back face
      add(b, x, y, D - 1, "glass");
      if (x % 6 === 2) add(b, x + 1, y, D - 1, "spruce_wood");
    }
    for (let z = 2; z <= D - 3; z += 3) {
      add(b, 0, y, z, "glass");
      if (z % 6 === 2) add(b, 0, y, z + 1, "spruce_wood");
      add(b, W - 1, y, z, "glass");
      if (z % 6 === 2) add(b, W - 1, y, z + 1, "spruce_wood");
    }
  }

  // pitched roof
  addPitchedRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // interior glow
  add(b, 8, 1, 6, "glowstone");
  add(b, 4, 1, 3, "glowstone");

  return sortBuild(b);
}

// ── city_hall (CENTER)  22×18×16 ────────────────────────────
function cityHall() {
  const b = [];
  const W = 22,
    D = 18,
    H = 16;

  // grand stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls up to y=9
  addWalls(b, 0, 0, W - 1, D - 1, 1, 9, "stone");

  // windows
  for (let y = 2; y <= 8; y += 2) {
    for (let x = 3; x <= W - 4; x += 3) {
      add(b, x, y, 0, "glass");
      add(b, x, y, D - 1, "glass");
    }
    for (let z = 3; z <= D - 4; z += 3) {
      add(b, 0, y, z, "glass");
      add(b, W - 1, y, z, "glass");
    }
  }

  // 6 front columns (spruce_wood, y=1-8)
  for (let i = 0; i < 6; i++) {
    const cx = 3 + i * 3;
    addColumn(b, cx, 0, 1, 8, "spruce_wood");
  }

  // dome: layered discs from y=10 to y=16 shrinking radius
  const domeCX = Math.floor(W / 2);
  const domeCZ = Math.floor(D / 2);
  const maxR = 7;
  for (let layer = 0; layer <= 6; layer++) {
    const r = maxR - layer;
    if (r < 1) break;
    addDisc(b, domeCX, domeCZ, r, 10 + layer, "stone");
  }

  // clock face — gold block at y=12 on each side
  add(b, Math.floor(W / 2), 12, 0, "gold");
  add(b, Math.floor(W / 2), 12, D - 1, "gold");
  add(b, 0, 12, Math.floor(D / 2), "gold");
  add(b, W - 1, 12, Math.floor(D / 2), "gold");

  // glowstone interior
  add(b, domeCX, 1, domeCZ, "glowstone");
  add(b, domeCX - 4, 1, domeCZ, "glowstone");
  add(b, domeCX + 4, 1, domeCZ, "glowstone");
  add(b, domeCX, 1, domeCZ - 4, "glowstone");
  add(b, domeCX, 1, domeCZ + 4, "glowstone");
  add(b, domeCX, 8, domeCZ, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// URBAN ENVIRONMENT EXPORT
// ═══════════════════════════════════════════════════════════════
export const URBAN = {
  id: "urban",
  label: "Urban Metropolis",
  centerLandmark: "city_hall",
  structures: [
    {
      id: "office_tower",
      factory: officeTower,
      tags: ["tall", "commercial", "civic"],
      chimneyH: 22,
      cascade: 10,
    },
    {
      id: "apartment_block",
      factory: apartmentBlock,
      tags: ["residential", "large", "tall"],
      chimneyH: 14,
      cascade: 12,
    },
    {
      id: "parking_garage",
      factory: parkingGarage,
      tags: ["utility", "wide", "commercial"],
      chimneyH: 10,
      cascade: 18,
    },
    {
      id: "skyscraper",
      factory: skyscraper,
      tags: ["tall", "dramatic", "landmark"],
      chimneyH: 33,
      cascade: 8,
    },
    {
      id: "convenience_store",
      factory: convenienceStore,
      tags: ["commercial", "small", "social"],
      chimneyH: 5,
      cascade: 20,
    },
    {
      id: "police_station",
      factory: policeStation,
      tags: ["civic", "stone", "utility"],
      chimneyH: 12,
      cascade: 15,
    },
    {
      id: "city_hall",
      factory: cityHall,
      tags: ["grand", "civic", "landmark"],
      chimneyH: 16,
      cascade: 8,
    },
  ],
  defaultPalette: {
    wall: 0x6a6a6a,
    floor: 0x4a4a4a,
    accent: 0x3a3a3a,
    window: 0x88aacc,
    glow: 0xffcc44,
    roof: 0x5a5a5a,
  },
};
