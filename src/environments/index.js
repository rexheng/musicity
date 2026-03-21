// ═══════════════════════════════════════════════════════════════
// ENVIRONMENT REGISTRY — maps environment IDs to structure pools
// ═══════════════════════════════════════════════════════════════
import { URBAN } from "./urban.js";
import { VILLAGE } from "./village.js";
import { FOREST } from "./forest.js";
import { RUINS } from "./ruins.js";
import { INDUSTRIAL } from "./industrial.js";
import { FUTURISTIC } from "./futuristic.js";
import { WINTER } from "./winter.js";
import { GOTHIC } from "./gothic.js";

export const ENVIRONMENTS = {
  urban: URBAN,
  village: VILLAGE,
  forest: FOREST,
  ruins: RUINS,
  industrial: INDUSTRIAL,
  futuristic: FUTURISTIC,
  winter: WINTER,
  gothic: GOTHIC,
};

export function getEnvironment(id) {
  return ENVIRONMENTS[id] ?? ENVIRONMENTS.village;
}

// Backward compat — flat list of all structures across all environments
export const STRUCTURE_LIBRARY = Object.values(ENVIRONMENTS).flatMap((e) => [
  e.centerLandmark,
  ...e.structures,
]);

// Select random structure matching tags from a specific pool
export function selectRandom(tags = [], pool = null) {
  const lib = pool ?? STRUCTURE_LIBRARY;
  if (tags.length === 0) {
    return lib[Math.floor(Math.random() * lib.length)];
  }
  const matching = lib.filter((s) => s.tags.some((t) => tags.includes(t)));
  if (matching.length === 0) {
    return lib[Math.floor(Math.random() * lib.length)];
  }
  return matching[Math.floor(Math.random() * matching.length)];
}
