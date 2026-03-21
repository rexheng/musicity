import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { _m4, _v3, _q4, _s3 } from "./constants.js";

// ═══════════════════════════════════════════════════════════════
// WEATHER SYSTEM — adapts to vibe preset
// rain, snow, dust, ash, bubbles, fireflies, embers, spores, sparkles
// ═══════════════════════════════════════════════════════════════
export class WeatherSystem {
  constructor(scene) {
    this.active = false;
    this.scene = scene;
    this.config = {
      type: "snow",
      color: 0xffffff,
      count: 1200,
      speed: 1.5,
      size: 0.1,
    };
    const N = 1500; // max particles
    const geo = new THREE.BoxGeometry(1, 1, 1); // scaled per-instance
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, N);
    this.mesh.count = 0;
    this.mesh.visible = false;
    scene.add(this.mesh);
    this.ps = [];
    this.time = 0;
  }

  // Apply weather config from vibe preset
  applyConfig(weatherConfig) {
    if (!weatherConfig) return;
    this.config = { ...weatherConfig };
    this.mat.color.setHex(this.config.color);

    // Reinitialize particles for new config
    this.ps = [];
    const n = Math.min(this.config.count, 1500);
    for (let i = 0; i < n; i++) {
      this.ps.push(this._newParticle(true));
    }
    this._sync();
  }

  _newParticle(randomY = false) {
    const spread = 70;
    const p = {
      x: (Math.random() - 0.5) * spread,
      y: randomY ? Math.random() * 35 : 28 + Math.random() * 10,
      z: (Math.random() - 0.5) * spread,
      phase: Math.random() * Math.PI * 2,
    };
    return p;
  }

  start() {
    this.active = true;
    this.mesh.visible = true;
    this.mesh.count = this.ps.length;
  }

  update(dt) {
    if (!this.active || this.ps.length === 0) return;
    this.time += dt;
    const { type, speed, size } = this.config;
    const absSpeed = Math.abs(speed);

    for (const p of this.ps) {
      switch (type) {
        case "rain":
          p.y -= absSpeed * dt;
          p.x += Math.sin(p.phase) * 0.01;
          if (p.y < -2) Object.assign(p, this._newParticle());
          break;
        case "snow":
          p.y -= absSpeed * dt;
          p.x += (0.2 + Math.sin(p.y * 0.3 + p.phase) * 0.1) * dt;
          if (p.y < -2) Object.assign(p, this._newParticle());
          break;
        case "dust":
        case "ash":
        case "spores":
          p.y -= absSpeed * 0.3 * dt;
          p.x += Math.sin(this.time * 0.5 + p.phase) * absSpeed * dt;
          p.z +=
            Math.cos(this.time * 0.3 + p.phase * 1.7) * absSpeed * 0.5 * dt;
          if (p.y < -2) Object.assign(p, this._newParticle());
          break;
        case "bubbles":
          p.y += absSpeed * dt; // rise up
          p.x += Math.sin(this.time + p.phase) * 0.3 * dt;
          p.z += Math.cos(this.time * 0.7 + p.phase) * 0.3 * dt;
          if (p.y > 35) Object.assign(p, { ...this._newParticle(), y: -2 });
          break;
        case "fireflies":
        case "sparkles":
          p.x += Math.sin(this.time * 0.8 + p.phase) * absSpeed * dt;
          p.y +=
            Math.sin(this.time * 0.5 + p.phase * 2.3) * absSpeed * 0.5 * dt;
          p.z += Math.cos(this.time * 0.6 + p.phase * 1.5) * absSpeed * dt;
          // Keep in bounds
          if (Math.abs(p.x) > 35) p.x *= 0.9;
          if (p.y < 1) p.y = 1 + Math.random() * 3;
          if (p.y > 25) p.y = 20;
          if (Math.abs(p.z) > 35) p.z *= 0.9;
          break;
        case "embers":
          p.y += absSpeed * dt;
          p.x += Math.sin(this.time + p.phase) * 0.4 * dt;
          if (p.y > 30) Object.assign(p, { ...this._newParticle(), y: 0 });
          break;
        default:
          p.y -= absSpeed * dt;
          if (p.y < -2) Object.assign(p, this._newParticle());
      }
    }
    this._sync();
  }

  _sync() {
    const s = this.config.size;
    const _scale = new THREE.Vector3(s, s, s);
    // For rain, make particles elongated
    if (this.config.type === "rain") {
      _scale.set(s * 0.3, s * 4, s * 0.3);
    }
    for (let i = 0; i < this.ps.length; i++) {
      const p = this.ps[i];
      _v3.set(p.x, p.y, p.z);
      _m4.compose(_v3, _q4, _scale);
      this.mesh.setMatrixAt(i, _m4);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ═══════════════════════════════════════════════════════════════
// FIREWORK SYSTEM (unchanged)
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
