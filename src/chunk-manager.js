import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { BLOCKS } from "./constants.js";

// ═══════════════════════════════════════════════════════════════
// CHUNK-BASED RENDERING — face-culled merged geometry
//
// Blocks cascade in via InstancedMesh (animated, temporary).
// Once cascades finish, blocks are "baked" into chunk geometry:
//   - Face culling: hidden faces between adjacent blocks are skipped
//   - Merged geometry: one draw call per 32×32 chunk
//   - InstancedMesh resets to 0, ready for the next cascade
//
// Result: unlimited growth with constant draw calls.
// ═══════════════════════════════════════════════════════════════

const CHUNK_SIZE = 32;

// Only opaque non-emissive blocks go into chunks.
// Transparent (glass, ice) and emissive (gold, glowstone) stay in InstancedMesh.
const BAKEABLE = new Set([
  "snow",
  "dirt",
  "stone",
  "oak_planks",
  "spruce_wood",
  "red_wool",
  "green_wool",
  "blue_wool",
  "leaves",
  "cobblestone",
]);

export { BAKEABLE };

// 6 cube faces — each is a quad (4 verts, 2 triangles)
const FACES = [
  {
    dir: [1, 0, 0],
    verts: [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  }, // +X
  {
    dir: [-1, 0, 0],
    verts: [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
      [0, 0, 0],
    ],
  }, // -X
  {
    dir: [0, 1, 0],
    verts: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  }, // +Y (top)
  {
    dir: [0, -1, 0],
    verts: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  }, // -Y (bottom)
  {
    dir: [0, 0, 1],
    verts: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  }, // +Z
  {
    dir: [0, 0, -1],
    verts: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  }, // -Z
];

function chunkKey(x, z) {
  return `${Math.floor(x / CHUNK_SIZE)},${Math.floor(z / CHUNK_SIZE)}`;
}

// Deterministic per-block color variation (replaces random in InstancedMesh)
function colorVar(x, y, z) {
  const h = ((x * 374761393 + y * 668265263 + z * 1274126177) >>> 0) % 100;
  return 0.93 + h * 0.0014; // 0.93 → 1.07
}

export class ChunkManager {
  constructor(scene) {
    this.scene = scene;
    // Global block lookup: "x,y,z" → blockType
    this.occupancy = new Map();
    // Per-chunk block index: "cx,cz" → Set<"x,y,z">
    this.chunkIndex = new Map();
    // Chunk meshes: "cx,cz" → THREE.Mesh
    this.chunks = new Map();
    // Chunks needing rebuild
    this.dirtyChunks = new Set();

    this.material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      metalness: 0,
    });

    // Pre-compute RGB for each block type
    this.rgb = {};
    for (const [name, props] of Object.entries(BLOCKS)) {
      const c = new THREE.Color(props.color);
      this.rgb[name] = [c.r, c.g, c.b];
    }
  }

  // Register a block in the occupancy map (marks chunk dirty)
  addBlock(x, y, z, type) {
    // Round to handle fractional positions (paths at y+0.01)
    const bx = Math.round(x),
      by = Math.round(y),
      bz = Math.round(z);
    const key = `${bx},${by},${bz}`;
    this.occupancy.set(key, type);

    const ck = chunkKey(bx, bz);
    if (!this.chunkIndex.has(ck)) this.chunkIndex.set(ck, new Set());
    this.chunkIndex.get(ck).add(key);
    this.dirtyChunks.add(ck);
  }

  // Is the block at (x,y,z) opaque? (used for face culling)
  _isOpaque(x, y, z) {
    const type = this.occupancy.get(`${x},${y},${z}`);
    if (!type) return false;
    return !BLOCKS[type]?.transparent;
  }

  clear() {
    for (const [, mesh] of this.chunks) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
    }
    this.chunks.clear();
    this.occupancy.clear();
    this.chunkIndex.clear();
    this.dirtyChunks.clear();
  }

  get hasDirty() {
    return this.dirtyChunks.size > 0;
  }

  // Rebuild up to maxChunks dirty chunks per call. Returns true if more remain.
  rebuildDirty(maxChunks = 2) {
    let done = 0;
    for (const ck of this.dirtyChunks) {
      if (done >= maxChunks) return true;
      this._rebuildChunk(ck);
      this.dirtyChunks.delete(ck);
      done++;
    }
    return this.dirtyChunks.size > 0;
  }

  _rebuildChunk(ck) {
    const blockKeys = this.chunkIndex.get(ck);

    // Remove old mesh
    const existing = this.chunks.get(ck);
    if (existing) {
      this.scene.remove(existing);
      existing.geometry.dispose();
      this.chunks.delete(ck);
    }

    if (!blockKeys || blockKeys.size === 0) return;

    // Collect bakeable blocks
    const blocks = [];
    for (const key of blockKeys) {
      const type = this.occupancy.get(key);
      if (!type || !BAKEABLE.has(type)) continue;
      const parts = key.split(",");
      blocks.push({
        x: +parts[0],
        y: +parts[1],
        z: +parts[2],
        type,
      });
    }

    if (blocks.length === 0) return;

    // Build face-culled geometry
    const positions = [];
    const normals = [];
    const colors = [];
    const indices = [];

    for (const b of blocks) {
      const [cr, cg, cb] = this.rgb[b.type];
      const v = colorVar(b.x, b.y, b.z);
      const r = cr * v,
        g = cg * v,
        bl = cb * v;

      for (const face of FACES) {
        const nx = b.x + face.dir[0];
        const ny = b.y + face.dir[1];
        const nz = b.z + face.dir[2];

        // Skip face if neighbor is opaque (face culling)
        if (this._isOpaque(nx, ny, nz)) continue;

        const vi = positions.length / 3;
        for (const vt of face.verts) {
          positions.push(b.x + vt[0], b.y + vt[1], b.z + vt[2]);
          normals.push(face.dir[0], face.dir[1], face.dir[2]);
          colors.push(r, g, bl);
        }
        indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3);
      }
    }

    if (positions.length === 0) return;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);

    const mesh = new THREE.Mesh(geo, this.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.chunks.set(ck, mesh);
  }
}
