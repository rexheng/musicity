import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { BLOCKS, MAX_INST, _m4, _c3 } from "./constants.js";
import { ChunkManager, BAKEABLE } from "./chunk-manager.js";

// ═══════════════════════════════════════════════════════════════
// TWO-PHASE VOXEL RENDERER
//
// Phase 1 (cascade): blocks appear via InstancedMesh (animated)
// Phase 2 (baked):   blocks move to face-culled chunk geometry
//
// InstancedMesh is a temporary staging area. After cascades idle,
// blocks are baked into chunks and instances freed.
// ═══════════════════════════════════════════════════════════════
export class VoxelWorld {
  constructor(scene) {
    this.scene = scene;
    this.types = {};
    this.dirty = new Set();
    this.pending = [];
    this.bakeReady = false;
    this.chunkManager = new ChunkManager(scene);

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
    this.pending.push({ x, y, z, type });
  }

  flush() {
    for (const name of this.dirty) {
      const d = this.types[name];
      d.mesh.instanceMatrix.needsUpdate = true;
      if (d.mesh.instanceColor) d.mesh.instanceColor.needsUpdate = true;
    }
    this.dirty.clear();
  }

  // Move pending blocks into chunk manager
  bake() {
    if (this.pending.length === 0) return;
    for (const b of this.pending) {
      if (BAKEABLE.has(b.type)) {
        this.chunkManager.addBlock(b.x, b.y, b.z, b.type);
      }
    }
    this.pending = [];
    this.bakeReady = true;
  }

  // Rebuild dirty chunks (throttled). Free InstancedMesh when done.
  rebuildChunks() {
    const moreWork = this.chunkManager.rebuildDirty(2);
    if (!moreWork && this.bakeReady) {
      for (const name of BAKEABLE) {
        const d = this.types[name];
        d.count = 0;
        d.mesh.count = 0;
      }
      this.bakeReady = false;
    }
  }

  clear() {
    for (const d of Object.values(this.types)) {
      d.count = 0;
      d.mesh.count = 0;
      d.mesh.instanceMatrix.needsUpdate = true;
      if (d.mesh.instanceColor) d.mesh.instanceColor.needsUpdate = true;
    }
    this.pending = [];
    this.dirty.clear();
    this.bakeReady = false;
    this.chunkManager.clear();
  }

  get hasPending() {
    return this.pending.length > 0;
  }
}
