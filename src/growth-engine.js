import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';
import { RINGS, TERRAIN_RADIUS } from './constants.js';
import { terrainHeight, generateTerrainRing } from './noise.js';
import {
  offsetBlocks, sortBuild, christmasTree, smallCottage, largeCottage,
  church, evergreen, streetLamp, makePond
} from './structures.js';
import { Tonal } from './music-analyzer.js';

export class GrowthEngine {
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
    this.terrainRing = 0;
  }

  get elapsed() {
    return this.started ? (performance.now() / 1000 - this.startTime) : 0;
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.startTime = performance.now() / 1000;
  }

  onChord(chordName, noteCount, velocity) {
    this.start();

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

    if (noteCount >= 5) {
      this.fireworks.launch(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      );
      return;
    }

    if (this.ringIdx >= RINGS.length) {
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

    this.slotIdx++;
    if (this.slotIdx >= ring.count) {
      this.ringIdx++;
      this.slotIdx = 0;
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

  _slotPos(rIdx, sIdx) {
    const ring = RINGS[rIdx];
    if (ring.r === 0) return { x: 0, z: 0 };
    const angle = (sIdx / ring.count) * Math.PI * 2 + ring.offset - Math.PI / 2;
    return {
      x: Math.round(Math.cos(angle) * ring.r),
      z: Math.round(Math.sin(angle) * ring.r),
    };
  }

  _chordToStructure(chordName, noteCount, rIdx) {
    if (!chordName || !Tonal) {
      return noteCount >= 4 ? 'large_cottage' : noteCount >= 3 ? 'cottage' : 'trees';
    }
    const q = chordName.replace(/^[A-G][#b]?/, '');

    if (rIdx <= 1) {
      if (/^m(?!aj)/.test(q)) return 'trees';
      return 'cottage';
    }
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
    this.nightProgress = Math.min(1, elapsed / 20);
    const intensity = this.nightProgress * 3.5;
    for (const pl of this.pointLights) pl.intensity = intensity;
  }
}
