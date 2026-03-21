import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';

export const BLOCKS = {
  snow:        { color: 0xf0f0f0 },
  dirt:        { color: 0x6d4c41 },
  stone:       { color: 0x9e9e9e },
  oak_planks:  { color: 0xd7ccc8 },
  spruce_wood: { color: 0x5d4037 },
  glass:       { color: 0xadd8e6, transparent: true, opacity: 0.45 },
  red_wool:    { color: 0xe53935 },
  green_wool:  { color: 0x43a047 },
  gold:        { color: 0xffd600, emissive: 0xffd600, ei: 0.8 },
  blue_wool:   { color: 0x1e88e5 },
  glowstone:   { color: 0xffe082, emissive: 0xffe082, ei: 1.5 },
  leaves:      { color: 0x2e7d32 },
  ice:         { color: 0xb3e5fc, transparent: true, opacity: 0.55 },
  cobblestone: { color: 0x757575 },
};

export const MAX_INST = 8000;
export const WORLD_R = 28;
export const FLAT_R = 14;
export const TOTAL_SLOTS = 25;

export const _m4 = new THREE.Matrix4();
export const _c3 = new THREE.Color();
export const _v3 = new THREE.Vector3();
export const _q4 = new THREE.Quaternion();
export const _s3 = new THREE.Vector3(1, 1, 1);

export const DAY_SUN     = new THREE.Color(0xffeedd);
export const NIGHT_SUN   = new THREE.Color(0x2233aa);
export const DAY_SKY_T   = new THREE.Color(0x3a7bd5);
export const NIGHT_SKY_T = new THREE.Color(0x050510);
export const DAY_SKY_B   = new THREE.Color(0x87ceeb);
export const NIGHT_SKY_B = new THREE.Color(0x0c1445);
export const DAY_FOG     = new THREE.Color(0x87ceeb);
export const NIGHT_FOG   = new THREE.Color(0x0a0a1a);

export const RINGS = [
  { r: 0,  count: 1,  offset: 0 },
  { r: 10, count: 6,  offset: 0 },
  { r: 18, count: 8,  offset: Math.PI / 8 },
  { r: 24, count: 10, offset: Math.PI / 10 },
];

export const TERRAIN_RADIUS = [8, 15, 23, 30];
