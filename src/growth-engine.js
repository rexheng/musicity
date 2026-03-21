import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { RINGS, TERRAIN_RADIUS } from "./constants.js";
import { terrainHeight, generateTerrainRing } from "./noise.js";
import {
  offsetBlocks,
  sortBuild,
  evergreen,
  streetLamp,
  makePond,
} from "./structures.js";
import { Tonal } from "./music-analyzer.js";
import { DISCOVERY_STRUCTURES } from "./structure-library.js";
import { selectRandom } from "./environments/index.js";

const MIN_GAP = 3; // minimum blocks of empty space between structures

// Rotate blocks 0°/90°/180°/270° around origin (y-axis)
function rotateBlocks(blocks, rotation) {
  if (rotation === 0) return blocks;
  return blocks.map((b) => {
    switch (rotation) {
      case 1:
        return { x: -b.z, y: b.y, z: b.x, type: b.type }; // 90°
      case 2:
        return { x: -b.x, y: b.y, z: -b.z, type: b.type }; // 180°
      case 3:
        return { x: b.z, y: b.y, z: -b.x, type: b.type }; // 270°
      default:
        return b;
    }
  });
}

export class GrowthEngine {
  constructor(world, cascade, weather, fireworks, scene) {
    this.world = world;
    this.cascade = cascade;
    this.weather = weather;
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

    this.weatherStarted = false;
    this.lightsOn = false;
    this.terrainRing = 0;
    this.currentTerrainRadius = 0;

    // Collision tracking — bounding boxes of placed structures
    this.occupiedZones = []; // [{x1, z1, x2, z2}]
    this.vibeBias = []; // structural tags from vibe preset
    this.environment = null; // set by main.js after vibe selection
  }

  get elapsed() {
    return this.started ? performance.now() / 1000 - this.startTime : 0;
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.startTime = performance.now() / 1000;
  }

  reset() {
    // Remove point lights from scene
    for (const light of this.pointLights) {
      this.scene.remove(light);
      light.dispose();
    }

    // Clear all voxel data
    this.cascade.clear();
    this.world.clear();

    // Stop weather
    this.weather.active = false;

    // Reset growth state
    this.ringIdx = 0;
    this.slotIdx = 0;
    this.placed = 0;
    this.terrainReady = false;
    this.started = false;
    this.startTime = null;
    this.chimneys = [];
    this.pointLights = [];
    this.pathSet = new Set();
    this.weatherStarted = false;
    this.lightsOn = false;
    this.terrainRing = 0;
    this.currentTerrainRadius = 0;
    this.occupiedZones = [];

    // Trim dynamic rings back to original 4
    RINGS.length = 4;
  }

  // Dynamically create rings beyond the predefined ones
  _getOrCreateRing(idx) {
    while (idx >= RINGS.length) {
      const prevR = RINGS[RINGS.length - 1].r;
      const newR = prevR + 10;
      const newCount = Math.max(6, Math.floor((2 * Math.PI * newR) / 10));
      const offset = (RINGS.length % 3) * 0.3;
      RINGS.push({ r: newR, count: newCount, offset });
    }
    return RINGS[idx];
  }

  // Expand terrain to cover a new ring radius — instant (all blocks in one frame)
  _expandTerrain(targetRadius) {
    if (targetRadius <= this.currentTerrainRadius) return;
    const blocks = generateTerrainRing(this.currentTerrainRadius, targetRadius);
    this.cascade.add(blocks, blocks.length); // instant — all in one frame
    this.currentTerrainRadius = targetRadius;
  }

  onChord(chordName, noteCount, velocity, discovery = null) {
    this.start();

    if (!this.terrainReady) {
      const initR = TERRAIN_RADIUS[0];
      const initBlocks = generateTerrainRing(0, initR);
      this.cascade.add(initBlocks, initBlocks.length); // instant terrain
      this.currentTerrainRadius = initR;
      this.terrainRing = 1;
      setTimeout(() => {
        const gy = terrainHeight(0, 0) + 1;
        const landmark = this.environment?.centerLandmark;
        if (landmark) {
          const blocks = landmark.factory();
          this.cascade.add(
            offsetBlocks(blocks, 0, gy, 0),
            landmark.cascade || 8,
          );
          this._addPointLight(0, gy + (landmark.chimneyH || 16), 0);
          this._registerFootprint(blocks, 0, gy, 0);
        }
      }, 100);
      this.terrainReady = true;
      this.ringIdx = 1;
      this.slotIdx = 0;
      this.placed++;
      this._checkMilestones();
      return;
    }

    if (noteCount >= 5) {
      this.fireworks.launch(
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 40,
      );
      return;
    }

    // No cap — get or create the ring
    const ring = this._getOrCreateRing(this.ringIdx);

    // Ensure terrain covers this ring
    this._expandTerrain(ring.r + 8);

    // Determine what we're placing so we can compute its actual size
    let entry;
    let preGenBlocks = null;
    let preGenRotation = 0;

    if (discovery) {
      const dStruct = DISCOVERY_STRUCTURES[discovery.name];
      if (dStruct) entry = dStruct;
    }
    if (!entry) {
      const chordTags = this._chordToTags(chordName, noteCount, this.ringIdx);
      const tags = [...chordTags, ...this.vibeBias];
      const pool = this.environment?.structures ?? null;
      entry = selectRandom(tags, pool);
    }

    // Pre-generate blocks for library structures to measure actual extents
    let halfW = 8, halfD = 8;
    if (entry && entry.factory) {
      preGenRotation = Math.floor(Math.random() * 4);
      preGenBlocks = rotateBlocks(entry.factory(), preGenRotation);
      const ext = this._blockExtents(preGenBlocks);
      halfW = ext.halfW;
      halfD = ext.halfD;
    }

    // Find a non-overlapping position using actual building size
    const pos = this._findValidPosition(ring, halfW, halfD);
    if (!pos) return; // extremely unlikely edge case

    const gy = terrainHeight(pos.x, pos.z) + 1;

    this._placeStructure(entry, pos.x, gy, pos.z, preGenBlocks, preGenRotation);
    this._generatePath(pos.x, pos.z);

    // Advance slot
    this.slotIdx++;
    if (this.slotIdx >= ring.count) {
      this.ringIdx++;
      this.slotIdx = 0;
    }
    this.placed++;
    this._checkMilestones();
  }

  // Compute half-extents of a block array (from origin)
  _blockExtents(blocks) {
    let mnX = Infinity, mxX = -Infinity, mnZ = Infinity, mxZ = -Infinity;
    for (const b of blocks) {
      if (b.x < mnX) mnX = b.x;
      if (b.x > mxX) mxX = b.x;
      if (b.z < mnZ) mnZ = b.z;
      if (b.z > mxZ) mxZ = b.z;
    }
    return {
      halfW: Math.max(Math.abs(mnX), Math.abs(mxX), 1),
      halfD: Math.max(Math.abs(mnZ), Math.abs(mxZ), 1),
    };
  }

  // Find a position with MIN_GAP clearance from all existing structures
  _findValidPosition(ring, halfW = 8, halfD = 8) {
    const basePos = this._slotPos(this.ringIdx, this.slotIdx);

    if (this._hasGap(basePos.x, basePos.z, halfW, halfD)) return basePos;

    // Try tangent offsets along the ring
    const angle =
      (this.slotIdx / ring.count) * Math.PI * 2 + ring.offset - Math.PI / 2;
    const tangentX = -Math.sin(angle);
    const tangentZ = Math.cos(angle);

    for (const offset of [4, -4, 8, -8, 12, -12]) {
      const tx = Math.round(basePos.x + tangentX * offset);
      const tz = Math.round(basePos.z + tangentZ * offset);
      if (this._hasGap(tx, tz, halfW, halfD)) return { x: tx, z: tz };
    }

    // Push outward
    const radialX = Math.cos(angle);
    const radialZ = Math.sin(angle);
    for (const push of [6, 12, 18]) {
      const tx = Math.round(basePos.x + radialX * push);
      const tz = Math.round(basePos.z + radialZ * push);
      if (this._hasGap(tx, tz, halfW, halfD)) return { x: tx, z: tz };
    }

    return basePos;
  }

  // Check if placing a structure at (cx,cz) has MIN_GAP clearance
  _hasGap(cx, cz, halfW = 8, halfD = 8) {
    const newZone = {
      x1: cx - halfW - MIN_GAP,
      z1: cz - halfD - MIN_GAP,
      x2: cx + halfW + MIN_GAP,
      z2: cz + halfD + MIN_GAP,
    };
    for (const zone of this.occupiedZones) {
      // Check if expanded zone overlaps any existing zone
      if (
        newZone.x1 < zone.x2 &&
        newZone.x2 > zone.x1 &&
        newZone.z1 < zone.z2 &&
        newZone.z2 > zone.z1
      ) {
        return false;
      }
    }
    return true;
  }

  // Register a placed structure's footprint for collision checks
  _registerFootprint(blocks, wx, wy, wz) {
    let mnX = Infinity,
      mxX = -Infinity,
      mnZ = Infinity,
      mxZ = -Infinity;
    for (const b of blocks) {
      const bx = b.x + wx,
        bz = b.z + wz;
      if (bx < mnX) mnX = bx;
      if (bx > mxX) mxX = bx;
      if (bz < mnZ) mnZ = bz;
      if (bz > mxZ) mxZ = bz;
    }
    this.occupiedZones.push({ x1: mnX, z1: mnZ, x2: mxX, z2: mxZ });
  }

  _slotPos(rIdx, sIdx) {
    const ring = this._getOrCreateRing(rIdx);
    if (ring.r === 0) return { x: 0, z: 0 };
    const angle = (sIdx / ring.count) * Math.PI * 2 + ring.offset - Math.PI / 2;
    return {
      x: Math.round(Math.cos(angle) * ring.r),
      z: Math.round(Math.sin(angle) * ring.r),
    };
  }

  _chordToTags(chordName, noteCount, rIdx) {
    if (!chordName || !Tonal) {
      if (noteCount >= 4) return ["grand", "large"];
      if (noteCount >= 3) return ["residential", "medium"];
      return ["natural", "small"];
    }
    const q = chordName.replace(/^[A-G][#b]?/, "");

    if (/^m(?!aj)/.test(q) && !q.includes("7"))
      return ["cozy", "warm", "natural"];
    if (q.includes("dim")) return ["dramatic", "stone", "military"];
    if (q.includes("aug")) return ["festive", "landmark"];
    if (q.includes("maj7") || q.includes("M7")) return ["grand", "large"];
    if (/^m7/.test(q)) return ["religious", "peaceful"];
    if (q.includes("7")) return ["commercial", "social"];
    if (noteCount >= 4) return ["grand", "residential"];
    return ["residential", "cozy"];
  }

  _placeStructure(entry, x, y, z, preGenBlocks = null, preGenRotation = 0) {
    if (entry === "trees") {
      this.cascade.add(offsetBlocks(evergreen(), x, y, z), 8);
      this.cascade.add(offsetBlocks(evergreen(), x + 4, y, z + 2), 8);
      if (Math.random() > 0.4)
        this.cascade.add(offsetBlocks(evergreen(), x - 3, y, z + 3), 8);
      this.occupiedZones.push({ x1: x - 3, z1: z, x2: x + 4, z2: z + 3 });
      return;
    }
    if (entry === "pond") {
      this.cascade.add(offsetBlocks(makePond(), x, y - 1, z), 15);
      this.occupiedZones.push({ x1: x - 3, z1: z - 2, x2: x + 3, z2: z + 2 });
      return;
    }
    if (entry === "lamps_cluster") {
      const lamps = [];
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const lx = x + Math.round(Math.cos(ang) * 2);
        const lz = z + Math.round(Math.sin(ang) * 2);
        const ly = terrainHeight(lx, lz) + 1;
        lamps.push(
          ...streetLamp().map((b) => ({
            x: b.x + lx,
            y: b.y + ly,
            z: b.z + lz,
            type: b.type,
          })),
        );
        this._addPointLight(lx, ly + 4, lz);
      }
      this.cascade.add(sortBuild(lamps), 6);
      this.occupiedZones.push({ x1: x - 2, z1: z - 2, x2: x + 2, z2: z + 2 });
      return;
    }

    // Library-based structure — use pre-generated blocks if available
    if (entry && entry.factory) {
      const blocks = preGenBlocks || rotateBlocks(entry.factory(), preGenRotation);
      this.cascade.add(offsetBlocks(blocks, x, y, z), entry.cascade || 15);
      this.chimneys.push({ x, y: y + (entry.chimneyH || 8), z });
      this._registerFootprint(blocks, x, y, z);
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
        blocks.push({
          x: px,
          y: terrainHeight(px, pz) + 0.01,
          z: pz,
          type: "cobblestone",
        });
        const k2 = `${px + 1},${pz}`;
        if (!this.pathSet.has(k2)) {
          this.pathSet.add(k2);
          blocks.push({
            x: px + 1,
            y: terrainHeight(px + 1, pz) + 0.01,
            z: pz,
            type: "cobblestone",
          });
        }
      }
    }
    if (blocks.length > 0) this.cascade.add(sortBuild(blocks), 25);
  }

  _checkMilestones() {
    if (!this.weatherStarted && this.placed >= 3) {
      this.weather.start();
      this.weatherStarted = true;
    }
    if (!this.lightsOn && this.placed >= 8) {
      this._turnOnLights();
      this.lightsOn = true;
    }
  }

  _turnOnLights() {
    for (const ch of this.chimneys) {
      this._addPointLight(ch.x, ch.y - 4, ch.z);
    }
  }

  _addPointLight(x, y, z) {
    if (this.pointLights.length >= 30) return;
    const light = new THREE.PointLight(0xffe082, 1.5, 12, 1.5);
    light.position.set(x, y + 0.5, z);
    this.scene.add(light);
    this.pointLights.push(light);
  }
}
