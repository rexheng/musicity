import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { PRESETS } from "./presets.js";
import { BLOCKS } from "../constants.js";
import { getEnvironment } from "../environments/index.js";

// Fetch vibe preset from API
export async function fetchVibe(prompt) {
  try {
    const res = await fetch("/api/vibe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const data = await res.json();
    return data.preset || "synthwave";
  } catch {
    return "synthwave";
  }
}

// Apply a preset to the entire scene
export function applyPreset(
  presetName,
  { scene, sun, ambient, hemi, skyMat, bloomPass, fog, world, weather },
) {
  const p = PRESETS[presetName];
  if (!p) return;

  // 1. Block palette — update InstancedMesh materials
  for (const [blockName, hex] of Object.entries(p.palette)) {
    const d = world.types[blockName];
    if (!d) continue;
    d.mat.color.setHex(hex);
    if (BLOCKS[blockName].emissive) {
      d.mat.emissive.setHex(hex);
      d.mat.emissiveIntensity = p.glowIntensity || 1.5;
    }
  }

  // 2. Update ChunkManager color table
  for (const [blockName, hex] of Object.entries(p.palette)) {
    const c = new THREE.Color(hex);
    world.chunkManager.rgb[blockName] = [c.r, c.g, c.b];
  }

  // 3. Sky dome
  skyMat.uniforms.uTop.value.setHex(p.sky.top);
  skyMat.uniforms.uBottom.value.setHex(p.sky.bottom);

  // 4. Fog
  fog.color.setHex(p.fog.color);
  fog.density = p.fog.density;

  // 5. Sun
  sun.color.setHex(p.sun.color);
  sun.intensity = p.sun.intensity;

  // 6. Ambient
  ambient.color.setHex(p.ambient.color);
  ambient.intensity = p.ambient.intensity;

  // 7. Hemisphere light
  if (hemi) {
    hemi.color.setHex(p.hemi.sky);
    hemi.groundColor.setHex(p.hemi.ground);
    hemi.intensity = p.hemi.intensity;
  }

  // 8. Bloom
  bloomPass.strength = p.bloom.strength;
  bloomPass.threshold = p.bloom.threshold;

  // 9. Weather particles
  if (weather && p.weather) {
    weather.applyConfig(p.weather);
  }

  scene.userData.vibePreset = p;
  scene.userData.vibeName = presetName;
}

// Get structural bias tags for a preset
export function getStructuralBias(presetName) {
  const p = PRESETS[presetName];
  return p ? p.structuralBias : [];
}

// Map vibes → environments
const VIBE_ENV_MAP = {
  cyberpunk: "futuristic",
  synthwave: "futuristic",
  noir: "urban",
  industrial: "industrial",
  steampunk: "industrial",
  gothic_cathedral: "gothic",
  bioluminescent_cave: "gothic",
  celestial: "gothic",
  ancient_ruins: "ruins",
  solar_desert: "ruins",
  deep_ocean: "ruins",
  enchanted_forest: "forest",
  overgrown_city: "forest",
  ice_palace: "winter",
  christmas: "winter",
};

export function resolveEnvironment(presetName) {
  const envId = VIBE_ENV_MAP[presetName] ?? "village";
  return getEnvironment(envId);
}
