import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { _m4, _v3, _q4, _s3 } from "./constants.js";

// ═══════════════════════════════════════════════════════════════
// COMPOSITE WEATHER SYSTEM — multiple particle layers + effects
//
// Particle types: rain, snow, hail, dust, ash, sand, leaves,
//   bubbles, fireflies, sparkles, embers, spores, pollen,
//   steam, meteors, lanterns
//
// Effect types: lightning, fog_bank, aurora
//
// Composites: weather config is an array of layers, each rendered
// as its own InstancedMesh (separate draw call, separate color).
// ═══════════════════════════════════════════════════════════════

const MAX_PARTICLES_PER_LAYER = 1200;
const SPREAD = 70;

class WeatherLayer {
  constructor(scene, config) {
    this.config = config;
    this.time = 0;
    const n = Math.min(config.count || 500, MAX_PARTICLES_PER_LAYER);
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: config.color || 0xffffff,
    });
    if (config.opacity && config.opacity < 1) {
      mat.transparent = true;
      mat.opacity = config.opacity;
    }
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.count = n;
    this.mesh.visible = false;
    scene.add(this.mesh);

    this.ps = [];
    for (let i = 0; i < n; i++) this.ps.push(this._spawn(true));
    this._sync();
  }

  _spawn(randomY = false) {
    return {
      x: (Math.random() - 0.5) * SPREAD,
      y: randomY ? Math.random() * 35 : 28 + Math.random() * 10,
      z: (Math.random() - 0.5) * SPREAD,
      phase: Math.random() * Math.PI * 2,
      life: 0,
    };
  }

  start() {
    this.mesh.visible = true;
  }

  update(dt) {
    this.time += dt;
    const { type, speed = 1, size = 0.1 } = this.config;
    const sp = Math.abs(speed);

    for (const p of this.ps) {
      p.life += dt;
      switch (type) {
        case "rain":
          p.y -= sp * dt;
          p.x += Math.sin(p.phase) * 0.01;
          if (p.y < -2) Object.assign(p, this._spawn());
          break;

        case "snow":
          p.y -= sp * dt;
          p.x += (0.2 + Math.sin(p.y * 0.3 + p.phase) * 0.1) * dt;
          if (p.y < -2) Object.assign(p, this._spawn());
          break;

        case "hail":
          p.y -= sp * 1.5 * dt;
          p.x += (Math.random() - 0.5) * 0.3 * dt;
          if (p.y < -2) Object.assign(p, this._spawn());
          break;

        case "dust":
        case "ash":
        case "spores":
        case "pollen":
          p.y -= sp * 0.3 * dt;
          p.x += Math.sin(this.time * 0.5 + p.phase) * sp * dt;
          p.z += Math.cos(this.time * 0.3 + p.phase * 1.7) * sp * 0.5 * dt;
          if (p.y < -2) Object.assign(p, this._spawn());
          break;

        case "sand":
          p.x += sp * 2 * dt;
          p.y -= sp * 0.1 * dt;
          p.z += Math.sin(this.time + p.phase) * sp * 0.3 * dt;
          if (p.x > SPREAD / 2 || p.y < -2)
            Object.assign(p, { ...this._spawn(), x: -SPREAD / 2 });
          break;

        case "leaves":
          p.y -= sp * 0.4 * dt;
          p.x += Math.sin(this.time * 0.3 + p.phase) * sp * 1.2 * dt;
          p.z += Math.cos(this.time * 0.2 + p.phase * 0.7) * sp * 0.8 * dt;
          if (p.y < -2) Object.assign(p, this._spawn());
          break;

        case "bubbles":
          p.y += sp * dt;
          p.x += Math.sin(this.time + p.phase) * 0.3 * dt;
          p.z += Math.cos(this.time * 0.7 + p.phase) * 0.3 * dt;
          if (p.y > 35) Object.assign(p, { ...this._spawn(), y: -2 });
          break;

        case "fireflies":
        case "sparkles":
          p.x += Math.sin(this.time * 0.8 + p.phase) * sp * dt;
          p.y += Math.sin(this.time * 0.5 + p.phase * 2.3) * sp * 0.5 * dt;
          p.z += Math.cos(this.time * 0.6 + p.phase * 1.5) * sp * dt;
          if (Math.abs(p.x) > 35) p.x *= 0.9;
          if (p.y < 1) p.y = 1 + Math.random() * 3;
          if (p.y > 25) p.y = 20;
          if (Math.abs(p.z) > 35) p.z *= 0.9;
          break;

        case "embers":
          p.y += sp * dt;
          p.x += Math.sin(this.time + p.phase) * 0.4 * dt;
          if (p.y > 30) Object.assign(p, { ...this._spawn(), y: 0 });
          break;

        case "steam":
          p.y += sp * 0.8 * dt;
          p.x += Math.sin(this.time * 0.4 + p.phase) * 0.5 * dt;
          p.z += Math.cos(this.time * 0.3 + p.phase) * 0.5 * dt;
          // Fade out by shrinking (handled in sync via life)
          if (p.y > 20 || p.life > 4)
            Object.assign(p, { ...this._spawn(), y: 0 });
          break;

        case "meteors":
          p.y -= sp * 3 * dt;
          p.x += sp * 2 * dt;
          if (p.y < -2)
            Object.assign(p, { ...this._spawn(), y: 30 + Math.random() * 10 });
          break;

        case "lanterns":
          p.y += sp * 0.3 * dt;
          p.x += Math.sin(this.time * 0.2 + p.phase) * 0.2 * dt;
          p.z += Math.cos(this.time * 0.15 + p.phase * 1.3) * 0.2 * dt;
          if (p.y > 35)
            Object.assign(p, { ...this._spawn(), y: 1 + Math.random() * 3 });
          break;

        default:
          p.y -= sp * dt;
          if (p.y < -2) Object.assign(p, this._spawn());
      }
    }
    this._sync();
  }

  _sync() {
    const { type, size = 0.1 } = this.config;
    const sx =
      type === "rain"
        ? size * 0.3
        : type === "meteors"
          ? size * 0.4
          : type === "leaves"
            ? size * 2
            : size;
    const sy =
      type === "rain" ? size * 4 : type === "meteors" ? size * 6 : size;
    const sz = type === "leaves" ? size * 1.5 : sx;

    for (let i = 0; i < this.ps.length; i++) {
      const p = this.ps[i];
      _v3.set(p.x, p.y, p.z);
      // Steam fades (shrinks) with age
      let scale = 1;
      if (type === "steam" && p.life > 2)
        scale = Math.max(0.1, 1 - (p.life - 2) / 2);
      if (type === "lanterns")
        scale = 1 + Math.sin(this.time * 2 + p.phase) * 0.2; // pulse
      _s3.set(sx * scale, sy * scale, sz * scale);
      _m4.compose(_v3, _q4, _s3);
      this.mesh.setMatrixAt(i, _m4);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(scene) {
    scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

// ═══════════════════════════════════════════════════════════════
// WEATHER SYSTEM — manages multiple layers + non-particle effects
// ═══════════════════════════════════════════════════════════════
export class WeatherSystem {
  constructor(scene) {
    this.active = false;
    this.scene = scene;
    this.layers = [];
    this.time = 0;

    // Lightning state
    this.lightning = null; // { interval, intensity, nextFlash, flashRemaining }
    this.lightningLight = null;

    // Fog bank state
    this.fogBank = null; // { density, baseDensity }
  }

  // Accept single config (backward compat) or array of layers
  applyConfig(config) {
    // Dispose old layers
    for (const layer of this.layers) layer.dispose(this.scene);
    this.layers = [];
    this.lightning = null;
    this.fogBank = null;

    if (!config) return;

    // Normalize to array
    const configs = Array.isArray(config) ? config : [config];

    for (const c of configs) {
      if (c.type === "lightning") {
        this.lightning = {
          interval: c.interval || 8,
          intensity: c.intensity || 2.0,
          color: c.color || 0xffffff,
          nextFlash: 2 + Math.random() * c.interval,
          flashRemaining: 0,
        };
        if (!this.lightningLight) {
          this.lightningLight = new THREE.PointLight(0xffffff, 0, 200);
          this.lightningLight.position.set(0, 40, 0);
          this.scene.add(this.lightningLight);
        }
        continue;
      }

      if (c.type === "fog_bank") {
        this.fogBank = {
          density: c.density || 0.02,
          pulse: c.pulse || false,
        };
        continue;
      }

      // Particle layer
      this.layers.push(new WeatherLayer(this.scene, c));
    }
  }

  start() {
    this.active = true;
    for (const layer of this.layers) layer.start();
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;

    // Update particle layers
    for (const layer of this.layers) layer.update(dt);

    // Lightning
    if (this.lightning) {
      this.lightning.nextFlash -= dt;
      if (this.lightning.nextFlash <= 0) {
        this.lightning.flashRemaining = 0.1 + Math.random() * 0.1;
        this.lightning.nextFlash =
          this.lightning.interval * (0.5 + Math.random());
        // Double flash chance
        if (Math.random() < 0.3) {
          setTimeout(() => {
            this.lightning.flashRemaining = 0.08;
          }, 150);
        }
      }
      if (this.lightning.flashRemaining > 0) {
        this.lightning.flashRemaining -= dt;
        const t = this.lightning.flashRemaining / 0.15;
        this.lightningLight.intensity =
          this.lightning.intensity * Math.max(0, t);
        this.lightningLight.color.setHex(this.lightning.color);
      } else if (this.lightningLight) {
        this.lightningLight.intensity = 0;
      }
    }

    // Fog bank pulsing
    if (this.fogBank && this.fogBank.pulse && this.scene.fog) {
      const base = this.fogBank.density;
      this.scene.fog.density = base + Math.sin(this.time * 0.3) * base * 0.3;
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// FIREWORK SYSTEM
// ═══════════════════════════════════════════════════════════════
export class FireworkSystem {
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
        x: x + (Math.random() - 0.5),
        y: by,
        z: z + (Math.random() - 0.5),
        vx: Math.sin(ph) * Math.cos(th) * sp,
        vy: Math.cos(ph) * sp * 0.5 + 2,
        vz: Math.sin(ph) * Math.sin(th) * sp,
        color: new THREE.Color(col),
        life: 1.2 + Math.random() * 0.8,
        age: 0,
      });
    }
  }

  burst(x, y, z, color = 0xf5f5f5) {
    for (let i = 0; i < 8; i++) {
      this.ps.push({
        x: x + (Math.random() - 0.5) * 0.5,
        y,
        z: z + (Math.random() - 0.5) * 0.5,
        vx: (Math.random() - 0.5) * 2,
        vy: 3 + Math.random() * 3,
        vz: (Math.random() - 0.5) * 2,
        color: new THREE.Color(color),
        life: 0.7,
        age: 0,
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
    this.ps = this.ps.filter((p) => p.age < p.life);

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
