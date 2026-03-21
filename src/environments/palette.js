// ═══════════════════════════════════════════════════════════════
// SEMANTIC PALETTE — structures use abstract roles, not block names
// User can swap palettes via coolors.co URLs later
// ═══════════════════════════════════════════════════════════════

export const SEMANTIC_SLOTS = [
  "wall",
  "floor",
  "accent",
  "window",
  "glow",
  "roof",
];

// Parse coolors.co URL → semantic palette
// e.g. https://coolors.co/4a4a4a-2a2a2a-cc8800-8a9aa0-ff8800-5a5a5a
export function paletteFromCoolorsURL(url) {
  const hexes = url.split("/").pop().split("-");
  return paletteFromHexArray(hexes);
}

// Array of 6 hex strings → semantic palette object
export function paletteFromHexArray(hexArr) {
  return Object.fromEntries(
    SEMANTIC_SLOTS.map((slot, i) => [
      slot,
      parseInt(hexArr[i] || "888888", 16),
    ]),
  );
}

// Convert semantic palette → the 14-key block palette the renderer expects
export function toBlockPalette(sp) {
  return {
    snow: sp.roof,
    dirt: sp.floor,
    stone: sp.wall,
    oak_planks: sp.wall,
    spruce_wood: sp.accent,
    glass: sp.window,
    red_wool: sp.accent,
    green_wool: sp.glow,
    blue_wool: sp.accent,
    gold: sp.glow,
    glowstone: sp.glow,
    leaves: sp.wall,
    ice: sp.window,
    cobblestone: sp.floor,
  };
}
