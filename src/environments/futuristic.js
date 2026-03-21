// ═══════════════════════════════════════════════════════════════
// FUTURISTIC ENVIRONMENT — neon towers, data centers, sky bridges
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

// ── neon_tower  12×12×22 ──────────────────────────────────────
function neonTower() {
  const b = [];
  const W = 12,
    D = 12,
    H = 22;

  // glass curtain walls with glowstone bands every 3rd y-level
  for (let y = 0; y <= H - 1; y++) {
    const type = y % 3 === 0 ? "glowstone" : "glass";
    addWalls(b, 0, 0, W - 1, D - 1, y, y, type);
  }

  // spruce_wood frame edges at corners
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
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "glass");

  // interior glow
  add(b, 6, 1, 6, "glowstone");
  add(b, 6, 11, 6, "glowstone");

  return sortBuild(b);
}

// ── hab_pod  10×10×8 ──────────────────────────────────────────
function habPod() {
  const b = [];
  const cx = 5,
    cz = 5;

  // spherical shape: varying radius by y-level
  const radii = [2, 3, 4, 4, 4, 3, 2, 1];
  for (let y = 0; y < radii.length; y++) {
    // glass equator ring at y=3-4, stone rest
    const type = y === 3 || y === 4 ? "glass" : "stone";
    addDisc(b, cx, cz, radii[y], y, type);
  }

  // interior glow
  add(b, cx, 1, cz, "glowstone");

  return sortBuild(b);
}

// ── antenna_spire  5×5×26 ─────────────────────────────────────
function antennaSpire() {
  const b = [];
  const cx = 2,
    cz = 2;

  // ultra-thin stone column (1×1 center, y=0-22)
  addColumn(b, cx, cz, 0, 22, "stone");

  // dish platforms: addDisc r=2 at y=8 and y=16
  addDisc(b, cx, cz, 2, 8, "oak_planks");
  addDisc(b, cx, cz, 2, 16, "oak_planks");

  // glowstone tip at y=23-25
  add(b, cx, 23, cz, "glowstone");
  add(b, cx, 24, cz, "glowstone");
  add(b, cx, 25, cz, "glowstone");

  return sortBuild(b);
}

// ── landing_pad  18×18×3 ──────────────────────────────────────
function landingPad() {
  const b = [];
  const W = 18,
    D = 18;
  const cx = 9,
    cz = 9;

  // 4 stone support columns at corners, y=0-2
  addColumn(b, 0, 0, 0, 2, "stone");
  addColumn(b, 0, D - 1, 0, 2, "stone");
  addColumn(b, W - 1, 0, 0, 2, "stone");
  addColumn(b, W - 1, D - 1, 0, 2, "stone");

  // flat stone platform at y=3
  addFloor(b, 0, 0, W - 1, D - 1, 3, "stone");

  // glowstone ring border at y=3
  addRing(b, cx, cz, 8, 3, "glowstone");

  // "H" pattern in spruce_wood on surface (y=4, on top of platform)
  // two vertical lines
  for (let z = 4; z <= 13; z++) {
    add(b, 6, 4, z, "spruce_wood");
    add(b, 11, 4, z, "spruce_wood");
  }
  // horizontal bar
  for (let x = 6; x <= 11; x++) {
    add(b, x, 4, 9, "spruce_wood");
  }

  return sortBuild(b);
}

// ── data_center  16×12×8 ─────────────────────────────────────
function dataCenter() {
  const b = [];
  const W = 16,
    D = 12,
    H = 8;

  // stone floor
  addFloor(b, 0, 0, W - 1, D - 1, 0, "stone");

  // stone walls (NO windows)
  addWalls(b, 0, 0, W - 1, D - 1, 1, H - 1, "stone");

  // horizontal glow vent strips at y=2 and y=5 on all walls
  for (const y of [2, 5]) {
    for (let x = 0; x <= W - 1; x++) {
      add(b, x, y, 0, "glowstone");
      add(b, x, y, D - 1, "glowstone");
    }
    for (let z = 0; z <= D - 1; z++) {
      add(b, 0, y, z, "glowstone");
      add(b, W - 1, y, z, "glowstone");
    }
  }

  // flat stone roof
  addFlatRoof(b, 0, 0, W - 1, D - 1, H, "stone");

  // interior server rack rows: spruce_wood grid at y=1
  for (let x = 2; x <= W - 3; x += 3) {
    for (let z = 2; z <= D - 3; z += 2) {
      add(b, x, 1, z, "spruce_wood");
    }
  }

  return sortBuild(b);
}

// ── sky_bridge  24×4×3 ───────────────────────────────────────
function skyBridge() {
  const b = [];
  const W = 24,
    D = 4;

  // 3 stone support pylons at x=0, 12, 24
  for (const px of [0, 12, W - 1]) {
    for (let z = 0; z <= D - 1; z++) {
      addColumn(b, px, z, 0, 2, "stone");
    }
  }

  // glowstone strip along bottom center at y=2
  for (let x = 0; x <= W - 1; x++) {
    add(b, x, 2, 1, "glowstone");
    add(b, x, 2, 2, "glowstone");
  }

  // glass floor at y=3
  addFloor(b, 0, 0, W - 1, D - 1, 3, "glass");

  // spruce_wood railings at y=4 on edges (z=0 and z=D-1)
  for (let x = 0; x <= W - 1; x++) {
    add(b, x, 4, 0, "spruce_wood");
    add(b, x, 4, D - 1, "spruce_wood");
  }

  return sortBuild(b);
}

// ── monolith (CENTER)  16×16×28 ──────────────────────────────
function monolith() {
  const b = [];

  // tier 1: y=0-14, full 16×16
  addFloor(b, 0, 0, 15, 15, 0, "stone");
  addWalls(b, 0, 0, 15, 15, 1, 14, "stone");

  // tier 2: y=15-22, 14×14 (inset by 1)
  addFloor(b, 1, 1, 14, 14, 15, "stone");
  addWalls(b, 1, 1, 14, 14, 16, 22, "stone");

  // tier 3: y=23-28, 12×12 (inset by 2)
  addFloor(b, 2, 2, 13, 13, 23, "stone");
  addWalls(b, 2, 2, 13, 13, 24, 28, "stone");

  // glowstone edge strips on every face at y=7, 14, 21
  for (const y of [7, 14, 21]) {
    // determine which tier bounds apply
    let x1, z1, x2, z2;
    if (y <= 14) {
      x1 = 0;
      z1 = 0;
      x2 = 15;
      z2 = 15;
    } else if (y <= 22) {
      x1 = 1;
      z1 = 1;
      x2 = 14;
      z2 = 14;
    } else {
      x1 = 2;
      z1 = 2;
      x2 = 13;
      z2 = 13;
    }

    // front and back face strips
    for (let x = x1; x <= x2; x++) {
      add(b, x, y, z1, "glowstone");
      add(b, x, y, z2, "glowstone");
    }
    // left and right face strips
    for (let z = z1; z <= z2; z++) {
      add(b, x1, y, z, "glowstone");
      add(b, x2, y, z, "glowstone");
    }
  }

  // gold beacon at summit: 3×3 glowstone platform
  for (let x = 6; x <= 8; x++) {
    for (let z = 6; z <= 8; z++) {
      add(b, x, 29, z, "glowstone");
    }
  }
  add(b, 7, 30, 7, "gold");

  // interior glow
  add(b, 8, 1, 8, "glowstone");
  add(b, 8, 16, 8, "glowstone");

  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// FUTURISTIC ENVIRONMENT EXPORT
// ═══════════════════════════════════════════════════════════════
export const FUTURISTIC = {
  id: "futuristic",
  label: "Futuristic Cityscape",
  centerLandmark: "monolith",
  structures: [
    {
      id: "neon_tower",
      factory: neonTower,
      tags: ["tall", "dramatic", "commercial"],
      chimneyH: 22,
      cascade: 10,
    },
    {
      id: "hab_pod",
      factory: habPod,
      tags: ["residential", "small", "cozy"],
      chimneyH: 8,
      cascade: 20,
    },
    {
      id: "antenna_spire",
      factory: antennaSpire,
      tags: ["tall", "dramatic", "utility"],
      chimneyH: 26,
      cascade: 8,
    },
    {
      id: "landing_pad",
      factory: landingPad,
      tags: ["utility", "wide", "civic"],
      chimneyH: 4,
      cascade: 18,
    },
    {
      id: "data_center",
      factory: dataCenter,
      tags: ["utility", "commercial", "wide"],
      chimneyH: 8,
      cascade: 15,
    },
    {
      id: "sky_bridge",
      factory: skyBridge,
      tags: ["utility", "dramatic", "wide"],
      chimneyH: 5,
      cascade: 15,
    },
    {
      id: "monolith",
      factory: monolith,
      tags: ["landmark", "grand", "dramatic"],
      chimneyH: 30,
      cascade: 8,
    },
  ],
  defaultPalette: {
    wall: 0x2a2a3e,
    floor: 0x1a1a2e,
    accent: 0x0a0a1a,
    window: 0x00ccff,
    glow: 0x00ffcc,
    roof: 0x2a2a3e,
  },
};
