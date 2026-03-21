// ═══════════════════════════════════════════════════════════════
// Voxel Christmas Village — standalone JS entry point
// Usage: <script type="module" src="index.js"></script>
// ═══════════════════════════════════════════════════════════════

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/OutputPass.js';

// ═══════════════════════════════════════════════════════════════
// DOM SETUP
// ═══════════════════════════════════════════════════════════════
(function setupDOM() {
  document.title = 'Voxel Christmas Village';

  // Google Font
  const fontLink = document.createElement('link');
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap';
  fontLink.rel = 'stylesheet';
  document.head.appendChild(fontLink);

  // Meta viewport
  const meta = document.createElement('meta');
  meta.name = 'viewport';
  meta.content = 'width=device-width, initial-scale=1.0';
  document.head.appendChild(meta);

  // Styles
  const style = document.createElement('style');
  style.textContent = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; }
    canvas { display: block; }
    #chord {
      position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
      font: 24px 'Press Start 2P', monospace; color: #fff;
      text-shadow: 3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000;
      z-index: 10; pointer-events: none; opacity: 0; transition: opacity 0.3s;
    }
    #chord.show { opacity: 1; }
    #hud {
      position: fixed; bottom: 8px; left: 8px;
      font: 11px 'Courier New', monospace; color: #999;
      z-index: 10; display: none; white-space: pre;
    }
    #splash {
      position: fixed; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 14px;
      background: #0d1117; color: #c9d1d9; font-family: 'Press Start 2P', 'Courier New', monospace;
      z-index: 100; cursor: pointer;
    }
    #splash h1 { font-size: 18px; letter-spacing: 2px; line-height: 1.6; text-align: center; }
    #splash p { font-size: 10px; color: #7d8590; line-height: 1.8; text-align: center; }
  `;
  document.head.appendChild(style);

  // HTML elements
  document.body.innerHTML = `
    <canvas id="c"></canvas>
    <div id="chord"></div>
    <div id="hud"></div>
    <div id="splash">
      <h1>VOXEL CHRISTMAS<br>VILLAGE</h1>
      <p>click to start</p>
      <p>play MIDI keyboard — chords build the village<br>
      N = next (no MIDI) | R = reset | H = hud | F = fullscreen</p>
    </div>
  `;
})();

// ═══════════════════════════════════════════════════════════════
// TONAL (optional chord detection library)
// ═══════════════════════════════════════════════════════════════
let Tonal = null;
try {
  Tonal = await import('https://esm.sh/tonal@6.4.3');
  if (!Tonal?.Midi?.midiToNoteName || !Tonal?.Chord?.detect) Tonal = null;
} catch (e) { console.warn('Tonal not loaded — chord names disabled'); }

// ═══════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════
const BLOCKS = {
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

const MAX_INST = 8000;
const WORLD_R = 28;
const FLAT_R = 14;
const TOTAL_SLOTS = 25; // 1 + 6 + 8 + 10

// Reusable objects (avoid GC pressure)
const _m4 = new THREE.Matrix4();
const _c3 = new THREE.Color();
const _v3 = new THREE.Vector3();
const _q4 = new THREE.Quaternion();
const _s3 = new THREE.Vector3(1, 1, 1);

// Cached colors for night transition
const DAY_SUN   = new THREE.Color(0xffeedd);
const NIGHT_SUN = new THREE.Color(0x2233aa);
const DAY_SKY_T = new THREE.Color(0x3a7bd5);
const NIGHT_SKY_T = new THREE.Color(0x050510);
const DAY_SKY_B = new THREE.Color(0x87ceeb);
const NIGHT_SKY_B = new THREE.Color(0x0c1445);
const DAY_FOG   = new THREE.Color(0x87ceeb);
const NIGHT_FOG = new THREE.Color(0x0a0a1a);

// Ring layout
const RINGS = [
  { r: 0,  count: 1,  offset: 0 },
  { r: 10, count: 6,  offset: 0 },
  { r: 18, count: 8,  offset: Math.PI / 8 },
  { r: 24, count: 10, offset: Math.PI / 10 },
];

// ═══════════════════════════════════════════════════════════════
// NOISE
// ═══════════════════════════════════════════════════════════════
function hash2D(ix, iy) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 1013;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h & 0x7fffffff) / 0x7fffffff;
}

function noise2D(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy), b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1), d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x, y, oct = 4) {
  let v = 0, a = 1, f = 1, m = 0;
  for (let i = 0; i < oct; i++) {
    v += noise2D(x * f, y * f) * a;
    m += a; a *= 0.5; f *= 2;
  }
  return v / m;
}

function terrainHeight(x, z) {
  const d = Math.sqrt(x * x + z * z);
  const flat = Math.max(0, 1 - d / FLAT_R);
  const n = fbm(x * 0.04 + 100, z * 0.04 + 100, 3);
  return Math.floor(n * 4.5 * (1 - flat * flat));
}

// ═══════════════════════════════════════════════════════════════
// VOXEL WORLD
// ═══════════════════════════════════════════════════════════════
class VoxelWorld {
  constructor(scene) {
    this.scene = scene;
    this.types = {};
    const geo = new THREE.BoxGeometry(1, 1, 1);
    for (const [name, props] of Object.entries(BLOCKS)) {
      const mat = new THREE.MeshStandardMaterial({
        color: props.color,
        emissive: props.emissive || 0x000000,
        emissiveIntensity: props.ei || 0,
        transparent: !!props.transparent,
        opacity: props.opacity ?? 1,
        roughness: 1,
        metalness: 0,
      });
      const mesh = new THREE.InstancedMesh(geo, mat, MAX_INST);
      mesh.count = 0;
      mesh.castShadow = !props.transparent;
      mesh.receiveShadow = true;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);
      this.types[name] = { mesh, mat, count: 0 };
    }
    this.dirty = new Set();
  }

  addBlock(x, y, z, type) {
    const d = this.types[type];
    if (!d || d.count >= MAX_INST) return;
    _m4.identity().setPosition(x, y, z);
    d.mesh.setMatrixAt(d.count, _m4);
    _c3.setHex(BLOCKS[type].color);
    _c3.offsetHSL(0, 0, (Math.random() - 0.5) * 0.07);
    d.mesh.setColorAt(d.count, _c3);
    d.count++;
    d.mesh.count = d.count;
    this.dirty.add(type);
  }

  flush() {
    for (const name of this.dirty) {
      const d = this.types[name];
      d.mesh.instanceMatrix.needsUpdate = true;
      if (d.mesh.instanceColor) d.mesh.instanceColor.needsUpdate = true;
    }
    this.dirty.clear();
  }
}

// ═══════════════════════════════════════════════════════════════
// STRUCTURE HELPERS
// ═══════════════════════════════════════════════════════════════
function sortBuild(blocks) {
  return [...blocks].sort((a, b) =>
    a.y !== b.y ? a.y - b.y : a.z !== b.z ? a.z - b.z : a.x - b.x
  );
}

function offsetBlocks(blocks, wx, wy, wz) {
  if (!blocks.length) return blocks;
  let mnX = Infinity, mxX = -Infinity, mnZ = Infinity, mxZ = -Infinity;
  for (const b of blocks) {
    if (b.x < mnX) mnX = b.x; if (b.x > mxX) mxX = b.x;
    if (b.z < mnZ) mnZ = b.z; if (b.z > mxZ) mxZ = b.z;
  }
  const cx = Math.floor((mnX + mxX) / 2);
  const cz = Math.floor((mnZ + mxZ) / 2);
  return blocks.map(b => ({
    x: b.x - cx + wx, y: b.y + wy, z: b.z - cz + wz, type: b.type
  }));
}

// ═══════════════════════════════════════════════════════════════
// STRUCTURES
// ═══════════════════════════════════════════════════════════════
function smallCottage() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  const W = 7, D = 6, H = 4;

  // Foundation
  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) a(x, 0, z, 'stone');

  // Walls
  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        if (z === 0 && x === 3 && y <= 2) continue; // door
        if (y >= 2 && y <= 3) {
          if (z === 0 && (x === 1 || x === 5)) { a(x, y, z, 'glass'); continue; }
          if (z === D - 1 && (x === 1 || x === 5)) { a(x, y, z, 'glass'); continue; }
          if (x === 0 && z === 3) { a(x, y, z, 'glass'); continue; }
          if (x === W - 1 && z === 3) { a(x, y, z, 'glass'); continue; }
        }
        const corner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        a(x, y, z, corner ? 'spruce_wood' : 'oak_planks');
      }

  // Roof
  for (let r = 0; r <= 3; r++) {
    const xL = r, xR = W - 1 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = -1; z <= D; z++) a(x, H + 1 + r, z, 'snow');
  }

  // Chimney + interior light
  a(5, H + 1, 1, 'stone'); a(5, H + 2, 1, 'stone'); a(5, H + 3, 1, 'stone');
  a(3, 1, 3, 'glowstone');
  return sortBuild(b);
}

function largeCottage() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  const W = 9, D = 7, H = 5;

  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) a(x, 0, z, 'stone');

  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        if (z === 0 && (x === 3 || x === 4) && y <= 2) continue;
        if (y >= 2 && y <= 4) {
          if (z === 0 && (x === 1 || x === 6)) { a(x, y, z, 'glass'); continue; }
          if (z === D - 1 && (x === 2 || x === 6)) { a(x, y, z, 'glass'); continue; }
          if (x === 0 && (z === 2 || z === 5)) { a(x, y, z, 'glass'); continue; }
          if (x === W - 1 && (z === 2 || z === 5)) { a(x, y, z, 'glass'); continue; }
        }
        const corner = (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
        a(x, y, z, corner ? 'spruce_wood' : 'oak_planks');
      }

  // Second floor
  for (let x = 1; x < W - 1; x++)
    for (let z = 1; z < D - 1; z++) a(x, 3, z, 'oak_planks');

  // Roof
  for (let r = 0; r <= 4; r++) {
    const xL = r, xR = W - 1 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = -1; z <= D; z++) a(x, H + 1 + r, z, 'snow');
  }

  a(7, H + 1, 2, 'stone'); a(7, H + 2, 2, 'stone');
  a(7, H + 3, 2, 'stone'); a(7, H + 4, 2, 'stone');
  a(4, 1, 3, 'glowstone'); a(4, 4, 3, 'glowstone');
  return sortBuild(b);
}

function church() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  const W = 9, D = 13, H = 7;

  for (let x = 0; x < W; x++)
    for (let z = 0; z < D; z++) a(x, 0, z, 'stone');

  for (let y = 1; y <= H; y++)
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        if (z === 0 && x >= 3 && x <= 5 && y <= 3) continue;
        if (y >= 3 && y <= 6) {
          if ((x === 0 || x === W - 1) && (z === 3 || z === 6 || z === 10)) {
            a(x, y, z, 'glass'); continue;
          }
        }
        if (z === D - 1 && y >= 4 && y <= 6 && x >= 3 && x <= 5) {
          a(x, y, z, 'glass'); continue;
        }
        a(x, y, z, 'stone');
      }

  // Interior lights
  a(4, 1, D - 3, 'glowstone'); a(4, 2, D - 3, 'glowstone');
  a(2, 1, D - 3, 'glowstone'); a(6, 1, D - 3, 'glowstone');

  // Roof
  for (let r = 0; r <= 4; r++) {
    const xL = r, xR = W - 1 - r;
    if (xL > xR) break;
    for (let x = xL; x <= xR; x++)
      for (let z = -1; z <= D; z++) a(x, H + 1 + r, z, 'stone');
  }

  // Steeple
  const sx = 3, sz = 1;
  for (let y = H + 2; y <= H + 8; y++)
    for (let x = sx; x < sx + 3; x++)
      for (let z = sz; z < sz + 3; z++) {
        if (x > sx && x < sx + 2 && z > sz && z < sz + 2) {
          if (y === H + 7) a(x, y, z, 'glowstone');
          continue;
        }
        a(x, y, z, 'stone');
      }
  a(sx + 1, H + 9, sz + 1, 'stone');
  a(sx + 1, H + 10, sz + 1, 'gold');
  return sortBuild(b);
}

function christmasTree() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  a(0, 0, 0, 'spruce_wood'); a(0, 1, 0, 'spruce_wood');

  const layers = [
    { y: 2, r: 3 }, { y: 3, r: 3 }, { y: 4, r: 2 }, { y: 5, r: 2 },
    { y: 6, r: 2 }, { y: 7, r: 1 }, { y: 8, r: 1 }, { y: 9, r: 0 },
  ];
  for (const { y, r } of layers)
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        if (Math.abs(x) + Math.abs(z) > r + 1) continue;
        const dist = Math.abs(x) + Math.abs(z);
        if (dist === r && r > 0 && ((x + y * 3) % 4 === 0)) {
          a(x, y, z, ['red_wool', 'blue_wool', 'gold'][(x + y) % 3]);
        } else {
          a(x, y, z, 'leaves');
        }
      }
  a(0, 10, 0, 'gold');
  return sortBuild(b);
}

function evergreen() {
  const b = [];
  const a = (x, y, z, t) => b.push({ x, y, z, type: t });
  a(0, 0, 0, 'spruce_wood'); a(0, 1, 0, 'spruce_wood');
  const layers = [
    { y: 2, r: 2 }, { y: 3, r: 2 }, { y: 4, r: 1 },
    { y: 5, r: 1 }, { y: 6, r: 0 },
  ];
  for (const { y, r } of layers)
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++)
        if (x * x + z * z <= r * r + 1) a(x, y, z, 'leaves');
  return sortBuild(b);
}

function streetLamp() {
  return [
    { x: 0, y: 0, z: 0, type: 'spruce_wood' },
    { x: 0, y: 1, z: 0, type: 'spruce_wood' },
    { x: 0, y: 2, z: 0, type: 'spruce_wood' },
    { x: 0, y: 3, z: 0, type: 'glowstone' },
  ];
}

function makePond(w = 7, d = 5) {
  const b = [];
  for (let x = 0; x < w; x++)
    for (let z = 0; z < d; z++) {
      const edge = x === 0 || x === w - 1 || z === 0 || z === d - 1;
      b.push({ x, y: 0, z, type: edge ? 'snow' : 'ice' });
    }
  return sortBuild(b);
}

// ═══════════════════════════════════════════════════════════════
// TERRAIN — generates ring-by-ring, expanding as village grows
// ═══════════════════════════════════════════════════════════════
function generateTerrainRing(innerR, outerR) {
  const blocks = [];
  const ir2 = innerR * innerR;
  const or2 = outerR * outerR;
  for (let x = -outerR; x <= outerR; x++)
    for (let z = -outerR; z <= outerR; z++) {
      const d2 = x * x + z * z;
      if (d2 > or2 || d2 < ir2) continue;
      const h = terrainHeight(x, z);
      blocks.push({ x, y: h, z, type: 'snow' });
      if (h > 0) blocks.push({ x, y: h - 1, z, type: 'dirt' });
    }
  blocks.sort((a, b) => (a.x * a.x + a.z * a.z) - (b.x * b.x + b.z * b.z));
  return blocks;
}

// Terrain radius per growth ring
const TERRAIN_RADIUS = [8, 15, 23, 30];

// ═══════════════════════════════════════════════════════════════
// CASCADE ANIMATOR
// ═══════════════════════════════════════════════════════════════
class Cascade {
  constructor(world) {
    this.world = world;
    this.queues = [];
  }

  add(blocks, speed = 15) {
    if (blocks.length === 0) return;
    this.queues.push({ blocks, idx: 0, speed });
  }

  update() {
    let any = false;
    for (const q of this.queues) {
      if (q.idx >= q.blocks.length) continue;
      const end = Math.min(q.idx + q.speed, q.blocks.length);
      for (let i = q.idx; i < end; i++) {
        const { x, y, z, type } = q.blocks[i];
        this.world.addBlock(x, y, z, type);
      }
      q.idx = end;
      any = true;
    }
    this.queues = this.queues.filter(q => q.idx < q.blocks.length);
    return any;
  }

  get active() { return this.queues.length > 0; }
}

// ═══════════════════════════════════════════════════════════════
// MUSIC ANALYZER
// ═══════════════════════════════════════════════════════════════
class MusicAnalyzer {
  constructor() {
    this.notes = new Map();
    this.noteCount = 0;
    this.velocity = 0;
    this.chordName = '';
    this.isPlaying = false;
    this.onNoteOn = null;
    this.onChord = null;
    this.midiConnected = false;
    this._chordTimer = null;
  }

  async initMIDI() {
    if (!navigator.requestMIDIAccess) return;
    try {
      const midi = await navigator.requestMIDIAccess();
      const bind = inp => { inp.onmidimessage = e => this._handle(e); };
      for (const inp of midi.inputs.values()) bind(inp);
      midi.onstatechange = e => {
        if (e.port.type === 'input' && e.port.state === 'connected') bind(e.port);
      };
      this.midiConnected = midi.inputs.size > 0;
    } catch (e) { console.warn('MIDI error:', e); }
  }

  _handle(e) {
    const [st, note, vel] = e.data;
    const cmd = st & 0xf0;
    if (cmd === 0x90 && vel > 0) {
      this.notes.set(note, vel);
      this._refresh();
      if (this.onNoteOn) this.onNoteOn(note, vel);
      // Debounce chord detection — wait 50ms for more notes
      clearTimeout(this._chordTimer);
      this._chordTimer = setTimeout(() => {
        if (this.noteCount >= 2 && this.onChord) {
          this.onChord(this.chordName, this.noteCount, this.velocity);
        }
      }, 50);
    } else if (cmd === 0x80 || (cmd === 0x90 && vel === 0)) {
      this.notes.delete(note);
      this._refresh();
    }
  }

  _refresh() {
    this.noteCount = this.notes.size;
    this.isPlaying = this.noteCount > 0;
    if (this.noteCount > 0) {
      let s = 0;
      for (const v of this.notes.values()) s += v;
      this.velocity = s / this.noteCount;
    }
    this._detectChord();
  }

  _detectChord() {
    if (!Tonal || this.noteCount < 1) { this.chordName = ''; return; }
    try {
      const sorted = [...this.notes.keys()].sort((a, b) => a - b);
      if (sorted.length === 1) {
        this.chordName = Tonal.Midi.midiToNoteName(sorted[0]);
        return;
      }
      const pcs = [...new Set(sorted.map(n =>
        Tonal.Midi.midiToNoteName(n, { pitchClass: true, sharps: true })
      ))];
      const det = Tonal.Chord.detect(pcs);
      this.chordName = det[0] || pcs.join('-');
    } catch (e) { this.chordName = ''; }
  }

  decay() { if (!this.isPlaying) this.velocity *= 0.93; }

  // Simulate for N key
  simChord(notes) {
    for (const n of notes) this.notes.set(n, 80);
    this._refresh();
    if (this.onNoteOn) this.onNoteOn(notes[0], 80);
    if (this.noteCount >= 2 && this.onChord)
      this.onChord(this.chordName, this.noteCount, 80);
    setTimeout(() => {
      for (const n of notes) this.notes.delete(n);
      this._refresh();
    }, 300);
  }
}

// ═══════════════════════════════════════════════════════════════
// GROWTH ENGINE — chord-driven radial village growth
// ═══════════════════════════════════════════════════════════════
class GrowthEngine {
  constructor(world, cascade, snow, fireworks, scene) {
    this.world = world;
    this.cascade = cascade;
    this.snow = snow;
    this.fireworks = fireworks;
    this.scene = scene;

    this.ringIdx = 0;
    this.slotIdx = 0;
    this.placed = 0;
    this.terrainReady = false;
    this.started = false;
    this.startTime = null;
    this.chimneys = [];
    this.pointLights = [];
    this.pathSet = new Set();

    this.snowStarted = false;
    this.lightsOn = false;
    this.nightStarted = false;
    this.nightStartTime = null;
    this.nightProgress = 0;
    this.terrainRing = 0; // tracks which terrain ring is revealed
  }

  get elapsed() {
    return this.started ? (performance.now() / 1000 - this.startTime) : 0;
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.startTime = performance.now() / 1000;
  }

  // Called on chord (2+ notes)
  onChord(chordName, noteCount, velocity) {
    this.start();

    // First chord → initial terrain (small circle) + center tree
    if (!this.terrainReady) {
      this.cascade.add(generateTerrainRing(0, TERRAIN_RADIUS[0]), 200);
      this.terrainRing = 1;
      setTimeout(() => {
        const gy = terrainHeight(0, 0) + 1;
        this.cascade.add(offsetBlocks(christmasTree(), 0, gy, 0), 8);
        this._addPointLight(0, gy + 11, 0);
      }, 600);
      this.terrainReady = true;
      this.ringIdx = 1;
      this.slotIdx = 0;
      this.placed++;
      this._checkMilestones();
      return;
    }

    // Fireworks on big chords
    if (noteCount >= 5) {
      this.fireworks.launch(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      );
      return;
    }

    // Village full?
    if (this.ringIdx >= RINGS.length) {
      // Keep launching fireworks when village is complete
      this.fireworks.launch(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      );
      return;
    }

    const ring = RINGS[this.ringIdx];
    const pos = this._slotPos(this.ringIdx, this.slotIdx);
    const gy = terrainHeight(pos.x, pos.z) + 1;
    const structType = this._chordToStructure(chordName, noteCount, this.ringIdx);

    this._placeStructure(structType, pos.x, gy, pos.z);
    this._generatePath(pos.x, pos.z);

    // Advance
    this.slotIdx++;
    if (this.slotIdx >= ring.count) {
      this.ringIdx++;
      this.slotIdx = 0;
      // Expand terrain for the new ring
      if (this.terrainRing < TERRAIN_RADIUS.length) {
        const prevR = TERRAIN_RADIUS[this.terrainRing - 1];
        const nextR = TERRAIN_RADIUS[this.terrainRing];
        this.cascade.add(generateTerrainRing(prevR, nextR), 150);
        this.terrainRing++;
      }
    }
    this.placed++;
    this._checkMilestones();
  }

  // Slot world position
  _slotPos(rIdx, sIdx) {
    const ring = RINGS[rIdx];
    if (ring.r === 0) return { x: 0, z: 0 };
    const angle = (sIdx / ring.count) * Math.PI * 2 + ring.offset - Math.PI / 2;
    return {
      x: Math.round(Math.cos(angle) * ring.r),
      z: Math.round(Math.sin(angle) * ring.r),
    };
  }

  // Map chord quality → structure type
  _chordToStructure(chordName, noteCount, rIdx) {
    if (!chordName || !Tonal) {
      // Fallback without Tonal
      return noteCount >= 4 ? 'large_cottage' : noteCount >= 3 ? 'cottage' : 'trees';
    }
    const q = chordName.replace(/^[A-G][#b]?/, ''); // quality only

    if (rIdx <= 1) {
      // Inner ring: small structures
      if (/^m(?!aj)/.test(q)) return 'trees';
      return 'cottage';
    }
    // Outer rings: full variety
    if (q.includes('dim')) return 'pond';
    if (q.includes('aug')) return 'lamps_cluster';
    if (q.includes('maj7') || q.includes('M7')) return 'large_cottage';
    if (/^m7/.test(q)) return 'church';
    if (q.includes('7')) return 'lamps_cluster';
    if (/^m(?!aj)/.test(q)) return 'trees';
    return noteCount >= 4 ? 'large_cottage' : 'cottage';
  }

  _placeStructure(type, x, y, z) {
    switch (type) {
      case 'cottage':
        this.cascade.add(offsetBlocks(smallCottage(), x, y, z), 15);
        this.chimneys.push({ x, y: y + 7, z });
        break;
      case 'large_cottage':
        this.cascade.add(offsetBlocks(largeCottage(), x, y, z), 15);
        this.chimneys.push({ x, y: y + 9, z });
        break;
      case 'church':
        this.cascade.add(offsetBlocks(church(), x, y, z), 12);
        this.chimneys.push({ x, y: y + 12, z });
        break;
      case 'trees': {
        this.cascade.add(offsetBlocks(evergreen(), x, y, z), 8);
        this.cascade.add(offsetBlocks(evergreen(), x + 4, y, z + 2), 8);
        if (Math.random() > 0.4)
          this.cascade.add(offsetBlocks(evergreen(), x - 3, y, z + 3), 8);
        break;
      }
      case 'pond':
        this.cascade.add(offsetBlocks(makePond(), x, y - 1, z), 15);
        break;
      case 'lamps_cluster': {
        const lamps = [];
        for (let i = 0; i < 4; i++) {
          const ang = i * Math.PI / 2;
          const lx = x + Math.round(Math.cos(ang) * 2);
          const lz = z + Math.round(Math.sin(ang) * 2);
          const ly = terrainHeight(lx, lz) + 1;
          lamps.push(...streetLamp().map(b => ({
            x: b.x + lx, y: b.y + ly, z: b.z + lz, type: b.type
          })));
          this._addPointLight(lx, ly + 4, lz);
        }
        this.cascade.add(sortBuild(lamps), 6);
        break;
      }
    }
  }

  _generatePath(sx, sz) {
    const blocks = [];
    const dist = Math.max(Math.abs(sx), Math.abs(sz));
    if (dist < 3) return;
    for (let i = 2; i <= dist - 2; i++) {
      const t = i / dist;
      const px = Math.round(sx * (1 - t));
      const pz = Math.round(sz * (1 - t));
      const key = `${px},${pz}`;
      if (!this.pathSet.has(key)) {
        this.pathSet.add(key);
        blocks.push({ x: px, y: terrainHeight(px, pz) + 0.01, z: pz, type: 'cobblestone' });
        // Second block for width
        const k2 = `${px + 1},${pz}`;
        if (!this.pathSet.has(k2)) {
          this.pathSet.add(k2);
          blocks.push({
            x: px + 1, y: terrainHeight(px + 1, pz) + 0.01, z: pz, type: 'cobblestone'
          });
        }
      }
    }
    if (blocks.length > 0) this.cascade.add(sortBuild(blocks), 25);
  }

  _checkMilestones() {
    if (!this.snowStarted && this.placed >= 3) {
      this.snow.start();
      this.snowStarted = true;
    }
    if (!this.lightsOn && this.placed >= 8) {
      this._turnOnLights();
      this.lightsOn = true;
    }
    if (!this.nightStarted && this.placed >= 22) {
      this.nightStartTime = performance.now() / 1000;
      this.nightStarted = true;
    }
  }

  _turnOnLights() {
    for (const ch of this.chimneys) {
      this._addPointLight(ch.x, ch.y - 4, ch.z);
    }
  }

  _addPointLight(x, y, z) {
    if (this.pointLights.length >= 30) return;
    const light = new THREE.PointLight(0xffe082, 0, 12, 1.5);
    light.position.set(x, y + 0.5, z);
    this.scene.add(light);
    this.pointLights.push(light);
  }

  updateNight() {
    if (!this.nightStarted) return;
    const elapsed = performance.now() / 1000 - this.nightStartTime;
    this.nightProgress = Math.min(1, elapsed / 20); // slower transition (20s)
    const intensity = this.nightProgress * 3.5; // brighter point lights
    for (const pl of this.pointLights) pl.intensity = intensity;
  }
}

// ═══════════════════════════════════════════════════════════════
// SNOW SYSTEM
// ═══════════════════════════════════════════════════════════════
class SnowSystem {
  constructor(scene) {
    this.active = false;
    const N = 1200;
    const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, mat, N);
    this.mesh.count = N;
    this.mesh.visible = false;
    scene.add(this.mesh);
    this.ps = [];
    for (let i = 0; i < N; i++) this.ps.push({
      x: (Math.random() - 0.5) * 65,
      y: Math.random() * 30 + 5,
      z: (Math.random() - 0.5) * 65,
      vy: -0.8 - Math.random() * 1.2,
      vx: 0.15 + Math.random() * 0.25,
    });
    this._sync();
  }

  start() { this.active = true; this.mesh.visible = true; }

  update(dt) {
    if (!this.active) return;
    for (const p of this.ps) {
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.y * 0.3) * 0.03) * dt;
      if (p.y < -2) {
        p.y = 25 + Math.random() * 10;
        p.x = (Math.random() - 0.5) * 65;
        p.z = (Math.random() - 0.5) * 65;
      }
    }
    this._sync();
  }

  _sync() {
    for (let i = 0; i < this.ps.length; i++) {
      _m4.identity().setPosition(this.ps[i].x, this.ps[i].y, this.ps[i].z);
      this.mesh.setMatrixAt(i, _m4);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ═══════════════════════════════════════════════════════════════
// FIREWORK SYSTEM
// ═══════════════════════════════════════════════════════════════
class FireworkSystem {
  constructor(scene) {
    const geo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, mat, 300);
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.ps = [];
  }

  launch(x, z) {
    const by = 20 + Math.random() * 8;
    const colors = [0xe53935, 0x43a047, 0xffd600, 0x1e88e5, 0xff6f00];
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 40; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI;
      const sp = 2 + Math.random() * 5;
      this.ps.push({
        x: x + (Math.random() - 0.5), y: by, z: z + (Math.random() - 0.5),
        vx: Math.sin(ph) * Math.cos(th) * sp,
        vy: Math.cos(ph) * sp * 0.5 + 2,
        vz: Math.sin(ph) * Math.sin(th) * sp,
        color: new THREE.Color(col), life: 1.2 + Math.random() * 0.8, age: 0,
      });
    }
  }

  burst(x, y, z) {
    for (let i = 0; i < 8; i++) {
      this.ps.push({
        x: x + (Math.random() - 0.5) * 0.5, y, z: z + (Math.random() - 0.5) * 0.5,
        vx: (Math.random() - 0.5) * 2, vy: 3 + Math.random() * 3,
        vz: (Math.random() - 0.5) * 2,
        color: new THREE.Color(0xf5f5f5), life: 0.7, age: 0,
      });
    }
  }

  update(dt) {
    for (const p of this.ps) {
      p.age += dt;
      p.vy -= 9.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
    this.ps = this.ps.filter(p => p.age < p.life);

    const count = Math.min(this.ps.length, 300);
    this.mesh.count = count;
    for (let i = 0; i < count; i++) {
      const p = this.ps[i];
      const s = Math.max(0.01, 1 - p.age / p.life);
      _v3.set(p.x, p.y, p.z);
      _s3.set(s, s, s);
      _m4.compose(_v3, _q4, _s3);
      this.mesh.setMatrixAt(i, _m4);
      this.mesh.setColorAt(i, p.color);
    }
    if (count > 0) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// SKY DOME
// ═══════════════════════════════════════════════════════════════
function createSky(scene) {
  const geo = new THREE.SphereGeometry(300, 32, 16);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTop:    { value: new THREE.Color(0x3a7bd5) },
      uBottom: { value: new THREE.Color(0x87ceeb) },
      uExp:    { value: 0.4 },
    },
    vertexShader: `
      varying vec3 vWP;
      void main() {
        vWP = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uBottom;
      uniform float uExp;
      varying vec3 vWP;
      void main() {
        float h = normalize(vWP - cameraPosition).y;
        float t = pow(max(h, 0.0), uExp);
        gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1000;
  scene.add(mesh);
  return mat;
}

// ═══════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════
let renderer, scene, camera, composer, bloomPass;
let world, cascade, music, growth, snow, fireworks, skyMat;
let sun, ambient;
let cameraShake = null;
let hudEl, chordEl;
let showHud = false;

async function init() {
  const canvas = document.getElementById('c');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x87ceeb, 0.006);

  camera = new THREE.PerspectiveCamera(
    50, window.innerWidth / window.innerHeight, 0.1, 600
  );
  camera.position.set(20, 15, 25);
  camera.lookAt(0, 0, 0);

  // Sky
  skyMat = createSky(scene);

  // Lighting
  sun = new THREE.DirectionalLight(0xffeedd, 1.2);
  sun.position.set(25, 45, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -40;
  sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 40;
  sun.shadow.camera.bottom = -40;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 120;
  scene.add(sun);
  scene.add(sun.target);

  ambient = new THREE.AmbientLight(0x6080a0, 0.35);
  scene.add(ambient);

  // Post-processing
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.15, 0.4, 0.9
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // World
  world = new VoxelWorld(scene);
  cascade = new Cascade(world);

  // Effects
  snow = new SnowSystem(scene);
  fireworks = new FireworkSystem(scene);

  // Growth engine
  growth = new GrowthEngine(world, cascade, snow, fireworks, scene);

  // Music
  music = new MusicAnalyzer();
  await music.initMIDI();

  // Chord callback → growth engine
  music.onChord = (chordName, noteCount, velocity) => {
    growth.onChord(chordName, noteCount, velocity);
  };

  // Note callback → reactive micro-animations
  music.onNoteOn = (note, vel) => {
    if (!growth.started) growth.start();

    // First single note also triggers terrain if no chord yet
    if (!growth.terrainReady && music.noteCount === 1) {
      // Wait a beat — they might be about to play a chord
      setTimeout(() => {
        if (!growth.terrainReady) growth.onChord('', 2, vel);
      }, 200);
    }

    // Glowstone pulse
    const glow = world.types.glowstone;
    if (glow.count > 0) {
      glow.mat.emissiveIntensity = 2.5;
      setTimeout(() => { glow.mat.emissiveIntensity = 1.5; }, 250);
    }

    // Chimney sparks on chords
    if (music.noteCount >= 2 && growth.chimneys.length > 0) {
      const ch = growth.chimneys[Math.floor(Math.random() * growth.chimneys.length)];
      fireworks.burst(ch.x, ch.y, ch.z);
    }

    // Camera shake on hard hits
    if (vel > 100) {
      cameraShake = { intensity: 0.08, duration: 0.15, elapsed: 0 };
    }

    // Fog pulse on low notes
    if (note < 48) {
      scene.fog.density = 0.012;
      setTimeout(() => {
        scene.fog.density = growth.nightProgress > 0
          ? THREE.MathUtils.lerp(0.006, 0.01, growth.nightProgress) : 0.006;
      }, 400);
    }
  };

  // UI
  hudEl = document.getElementById('hud');
  chordEl = document.getElementById('chord');

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  // Keyboard
  window.addEventListener('keydown', e => {
    switch (e.key.toLowerCase()) {
      case 'r': location.reload(); break;
      case 'n': {
        // Simulate a random chord for testing
        const roots = [60, 62, 64, 65, 67, 69, 71];
        const root = roots[Math.floor(Math.random() * roots.length)];
        const types = [[0, 4, 7], [0, 3, 7], [0, 4, 7, 11], [0, 3, 7, 10]];
        const intervals = types[Math.floor(Math.random() * types.length)];
        music.simChord(intervals.map(i => root + i));
        break;
      }
      case 'h':
        showHud = !showHud;
        hudEl.style.display = showHud ? 'block' : 'none';
        break;
      case 'f':
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
        break;
    }
  });

  // Animation loop
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    music.decay();
    growth.updateNight();

    // Cascade
    if (cascade.update()) world.flush();

    // Effects
    snow.update(dt);
    fireworks.update(dt);

    // Chimney smoke (ambient)
    if (growth.chimneys.length > 0 && Math.random() < 0.12) {
      const ch = growth.chimneys[Math.floor(Math.random() * growth.chimneys.length)];
      fireworks.ps.push({
        x: ch.x + (Math.random() - 0.5) * 0.3, y: ch.y,
        z: ch.z + (Math.random() - 0.5) * 0.3,
        vx: (Math.random() - 0.5) * 0.3 + 0.1,
        vy: 0.8 + Math.random() * 0.6,
        vz: (Math.random() - 0.5) * 0.3,
        color: new THREE.Color(0x888888), life: 2 + Math.random() * 2, age: 0,
      });
    }

    // Night transition
    const np = growth.nightProgress;
    if (np > 0) {
      sun.intensity = THREE.MathUtils.lerp(1.2, 0.2, np);
      sun.color.copy(DAY_SUN).lerp(NIGHT_SUN, np);
      ambient.intensity = THREE.MathUtils.lerp(0.35, 0.12, np);

      skyMat.uniforms.uTop.value.copy(DAY_SKY_T).lerp(NIGHT_SKY_T, np);
      skyMat.uniforms.uBottom.value.copy(DAY_SKY_B).lerp(NIGHT_SKY_B, np);

      scene.fog.color.copy(DAY_FOG).lerp(NIGHT_FOG, np);
      scene.fog.density = THREE.MathUtils.lerp(0.006, 0.01, np);

      bloomPass.strength = THREE.MathUtils.lerp(0.15, 0.6, np);
      bloomPass.threshold = THREE.MathUtils.lerp(0.9, 0.6, np);
    }

    // Camera — orbit + pull back based on growth
    const progress = Math.min(1, growth.placed / TOTAL_SLOTS);
    const camRadius = 15 + progress * 30;
    const camHeight = 8 + progress * 22;
    const camAngle = growth.elapsed * 0.04;
    camera.position.set(
      Math.sin(camAngle) * camRadius,
      camHeight,
      Math.cos(camAngle) * camRadius
    );
    camera.lookAt(0, 2 + progress * 2, 0);

    // Camera shake
    if (cameraShake) {
      cameraShake.elapsed += dt;
      if (cameraShake.elapsed < cameraShake.duration) {
        const s = cameraShake.intensity * (1 - cameraShake.elapsed / cameraShake.duration);
        camera.position.x += (Math.random() - 0.5) * s;
        camera.position.y += (Math.random() - 0.5) * s;
      } else cameraShake = null;
    }

    // UI — chord display
    if (music.chordName) {
      chordEl.textContent = music.chordName;
      chordEl.classList.add('show');
    } else {
      chordEl.classList.remove('show');
    }

    // HUD
    if (showHud) {
      hudEl.textContent = [
        `FPS: ${Math.round(1 / dt)}`,
        `Notes: ${music.noteCount}`,
        `Chord: ${music.chordName || '-'}`,
        `Vel: ${Math.round(music.velocity)}`,
        `Placed: ${growth.placed}/${TOTAL_SLOTS}`,
        `Ring: ${growth.ringIdx}/${RINGS.length}`,
        `T: ${growth.elapsed.toFixed(1)}s`,
        `Night: ${(np * 100).toFixed(0)}%`,
        `MIDI: ${music.midiConnected ? 'YES' : 'NO'}`,
        `Cascades: ${cascade.queues.length}`,
        `Blocks: ${Object.values(world.types).reduce((s, d) => s + d.count, 0)}`,
      ].join('\n');
    }

    composer.render();
  }

  requestAnimationFrame(animate);
}

// Splash
document.getElementById('splash').addEventListener('click', () => {
  document.getElementById('splash').style.display = 'none';
  init();
});
