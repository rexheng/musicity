import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';
import { _m4, _v3, _q4, _s3 } from './constants.js';

export class SnowSystem {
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
