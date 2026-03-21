import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";

const FLY_KEYS = new Set(["w", "a", "s", "d", " ", "shift"]);

export class CameraController {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.mode = "orbit";

    // Orbit state
    this.orbitAngle = 0;
    this.orbitElevation = 0; // user drag offset
    this.orbitRadius = 30;
    this.orbitTarget = new THREE.Vector3(0, 2, 0);
    this.autoRotate = true;
    this._orbitDragging = false;
    this._orbitDragStart = { x: 0, y: 0 };
    this._orbitAngleOffset = 0;
    this._orbitElevationOffset = 0;
    this._orbitZoom = 1; // multiplier on orbit radius (scroll to zoom)

    // Pan state
    this.panOffset = new THREE.Vector3(0, 18, 0);
    this.panZoom = 40;
    this.panAngle = -Math.PI / 4; // fixed 45-degree angle
    this._panDragging = false;
    this._panDragStart = { x: 0, y: 0 };
    this._panOffsetStart = new THREE.Vector3();

    // Fly state
    this.flyYaw = 0;
    this.flyPitch = -0.3;
    this._flyKeys = new Set();
    this._flySpeed = 20;
    this._pointerLocked = false;

    // Shake state
    this._shake = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.canvas.addEventListener("mousedown", (e) => this._onMouseDown(e));
    window.addEventListener("mousemove", (e) => this._onMouseMove(e));
    window.addEventListener("mouseup", (e) => this._onMouseUp(e));
    this.canvas.addEventListener("wheel", (e) => this._onWheel(e), {
      passive: false,
    });

    window.addEventListener("keydown", (e) => this._onKeyDown(e));
    window.addEventListener("keyup", (e) => this._onKeyUp(e));

    document.addEventListener(
      "pointerlockchange",
      () => this._onPointerLockChange(),
    );
  }

  setMode(mode) {
    // Exit current mode
    if (this.mode === "fly" && this._pointerLocked) {
      document.exitPointerLock();
    }
    if (this.mode === "fly") {
      window.__cameraFlyActive = false;
      this._flyKeys.clear();
    }

    this.mode = mode;

    if (mode === "orbit") {
      this.autoRotate = true;
      this._orbitAngleOffset = 0;
      this._orbitElevationOffset = 0;
      this._orbitZoom = 1;
    } else if (mode === "fly") {
      window.__cameraFlyActive = true;
      // Initialize fly orientation from current camera
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.flyYaw = Math.atan2(dir.x, dir.z);
      this.flyPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
    }
  }

  applyShake(intensity, duration) {
    this._shake = { intensity, duration, elapsed: 0 };
  }

  update(dt, progress, elapsed) {
    switch (this.mode) {
      case "orbit":
        this._updateOrbit(dt, progress, elapsed);
        break;
      case "pan":
        this._updatePan(dt);
        break;
      case "fly":
        this._updateFly(dt);
        break;
    }

    // Camera shake (works in all modes)
    if (this._shake) {
      this._shake.elapsed += dt;
      if (this._shake.elapsed < this._shake.duration) {
        const s =
          this._shake.intensity *
          (1 - this._shake.elapsed / this._shake.duration);
        this.camera.position.x += (Math.random() - 0.5) * s;
        this.camera.position.y += (Math.random() - 0.5) * s;
      } else {
        this._shake = null;
      }
    }
  }

  _updateOrbit(dt, progress, elapsed) {
    const baseRadius = 30 + progress * 35;
    const camRadius = baseRadius * this._orbitZoom;
    const camHeight = (18 + progress * 25) * this._orbitZoom;

    if (this.autoRotate && !this._orbitDragging) {
      this.orbitAngle = elapsed * 0.04;
    }

    const angle = this.orbitAngle + this._orbitAngleOffset;
    const elevOffset = this._orbitElevationOffset * 15;

    this.camera.position.set(
      Math.sin(angle) * camRadius,
      camHeight + elevOffset,
      Math.cos(angle) * camRadius,
    );
    this.orbitTarget.y = 2 + progress * 2;
    this.camera.lookAt(this.orbitTarget);
  }

  _updatePan(_dt) {
    const dir = new THREE.Vector3(
      Math.sin(this.panAngle),
      -0.8,
      Math.cos(this.panAngle),
    ).normalize();

    this.camera.position
      .copy(this.panOffset)
      .addScaledVector(dir, -this.panZoom);
    this.camera.lookAt(this.panOffset);
  }

  _updateFly(dt) {
    const forward = new THREE.Vector3();
    forward.set(
      Math.sin(this.flyYaw) * Math.cos(this.flyPitch),
      Math.sin(this.flyPitch),
      Math.cos(this.flyYaw) * Math.cos(this.flyPitch),
    );

    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const speed = this._flySpeed * dt;

    if (this._flyKeys.has("w"))
      this.camera.position.addScaledVector(forward, speed);
    if (this._flyKeys.has("s"))
      this.camera.position.addScaledVector(forward, -speed);
    if (this._flyKeys.has("a"))
      this.camera.position.addScaledVector(right, -speed);
    if (this._flyKeys.has("d"))
      this.camera.position.addScaledVector(right, speed);
    if (this._flyKeys.has(" ")) this.camera.position.y += speed;
    if (this._flyKeys.has("shift")) this.camera.position.y -= speed;

    // Apply look direction
    const target = this.camera.position.clone().add(forward);
    this.camera.lookAt(target);
  }

  _onMouseDown(e) {
    if (this.mode === "orbit") {
      this._orbitDragging = true;
      this._orbitDragStart = { x: e.clientX, y: e.clientY };
      this._orbitAngleBase = this._orbitAngleOffset;
      this._orbitElevBase = this._orbitElevationOffset;
    } else if (this.mode === "pan") {
      this._panDragging = true;
      this._panDragStart = { x: e.clientX, y: e.clientY };
      this._panOffsetStart.copy(this.panOffset);
    } else if (this.mode === "fly" && !this._pointerLocked) {
      this.canvas.requestPointerLock();
    }
  }

  _onMouseMove(e) {
    if (this.mode === "orbit" && this._orbitDragging) {
      const dx = (e.clientX - this._orbitDragStart.x) * 0.005;
      const dy = (e.clientY - this._orbitDragStart.y) * 0.005;
      this._orbitAngleOffset = this._orbitAngleBase - dx;
      this._orbitElevationOffset = THREE.MathUtils.clamp(
        this._orbitElevBase - dy,
        -1,
        1.5,
      );
    } else if (this.mode === "pan" && this._panDragging) {
      const dx = (e.clientX - this._panDragStart.x) * 0.05;
      const dy = (e.clientY - this._panDragStart.y) * 0.05;
      // Pan in XZ based on camera angle, Y for vertical
      this.panOffset.x = this._panOffsetStart.x - dx * Math.cos(this.panAngle);
      this.panOffset.z =
        this._panOffsetStart.z + dx * Math.sin(this.panAngle);
      this.panOffset.y = this._panOffsetStart.y + dy;
    } else if (this.mode === "fly" && this._pointerLocked) {
      this.flyYaw -= e.movementX * 0.002;
      this.flyPitch = THREE.MathUtils.clamp(
        this.flyPitch - e.movementY * 0.002,
        -Math.PI / 2 + 0.1,
        Math.PI / 2 - 0.1,
      );
    }
  }

  _onMouseUp(_e) {
    if (this.mode === "orbit") {
      this._orbitDragging = false;
    } else if (this.mode === "pan") {
      this._panDragging = false;
    }
  }

  _onWheel(e) {
    e.preventDefault();
    if (this.mode === "orbit") {
      this._orbitZoom = THREE.MathUtils.clamp(
        this._orbitZoom + e.deltaY * 0.001,
        0.3,
        2.5,
      );
    } else if (this.mode === "pan") {
      this.panZoom = THREE.MathUtils.clamp(
        this.panZoom + e.deltaY * 0.03,
        10,
        120,
      );
    } else if (this.mode === "fly") {
      this._flySpeed = THREE.MathUtils.clamp(
        this._flySpeed + (e.deltaY > 0 ? -3 : 3),
        5,
        80,
      );
    }
  }

  _onKeyDown(e) {
    if (this.mode !== "fly") return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    const key = e.key === " " ? " " : e.key.toLowerCase();
    if (FLY_KEYS.has(key)) {
      this._flyKeys.add(key);
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    if (this.mode !== "fly") return;
    const key = e.key === " " ? " " : e.key.toLowerCase();
    this._flyKeys.delete(key);
  }

  _onPointerLockChange() {
    this._pointerLocked = document.pointerLockElement === this.canvas;
  }
}
