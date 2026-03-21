import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { EffectComposer } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/OutputPass.js";

import {
  RINGS,
  DAY_SUN,
  NIGHT_SUN,
  DAY_SKY_T,
  NIGHT_SKY_T,
  DAY_SKY_B,
  NIGHT_SKY_B,
  DAY_FOG,
  NIGHT_FOG,
} from "./constants.js";
import { VoxelWorld } from "./voxel-world.js";
import { Cascade } from "./cascade.js";
import { SnowSystem, FireworkSystem } from "./effects.js";
import { createSky } from "./sky.js";
import { MusicAnalyzer } from "./music-analyzer.js";
import { GrowthEngine } from "./growth-engine.js";
import {
  fetchVibe,
  applyPreset,
  getStructuralBias,
} from "./vibes/vibe-engine.js";

// DOM setup
(function setupDOM() {
  document.title = "Voxel Christmas Village";

  const fontLink = document.createElement("link");
  fontLink.href =
    "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap";
  fontLink.rel = "stylesheet";
  document.head.appendChild(fontLink);

  const meta = document.createElement("meta");
  meta.name = "viewport";
  meta.content = "width=device-width, initial-scale=1.0";
  document.head.appendChild(meta);

  const style = document.createElement("style");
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
      z-index: 100;
    }
    #splash h1 { font-size: 18px; letter-spacing: 2px; line-height: 1.6; text-align: center; }
    #splash p { font-size: 10px; color: #7d8590; line-height: 1.8; text-align: center; }
    #vibe-input {
      font: 14px 'Press Start 2P', monospace; background: #161b22; color: #e6edf3;
      border: 2px solid #30363d; padding: 12px 16px; width: 400px; max-width: 90vw;
      text-align: center; outline: none; border-radius: 4px;
    }
    #vibe-input:focus { border-color: #58a6ff; }
    #vibe-input::placeholder { color: #484f58; font-size: 9px; }
    #vibe-go {
      font: 12px 'Press Start 2P', monospace; background: #238636; color: #fff;
      border: none; padding: 10px 24px; cursor: pointer; border-radius: 4px;
    }
    #vibe-go:hover { background: #2ea043; }
    #vibe-go:disabled { background: #21262d; color: #484f58; cursor: wait; }
    #vibe-status { font-size: 9px; color: #7d8590; min-height: 16px; }
  `;
  document.head.appendChild(style);

  document.body.innerHTML = `
    <canvas id="c"></canvas>
    <div id="chord"></div>
    <div id="hud"></div>
    <div id="splash">
      <h1>VOXEL MUSIC<br>CITY</h1>
      <p>describe the vibe</p>
      <input id="vibe-input" type="text" placeholder="dark synthwave, jazz noir, studio ghibli..." autocomplete="off" />
      <button id="vibe-go">ENTER THE VIBE</button>
      <div id="vibe-status"></div>
      <p>N = next (no MIDI) | R = reset | H = hud | F = fullscreen</p>
    </div>
  `;
})();

let renderer, scene, camera, composer, bloomPass;
let world, cascade, music, growth, snow, fireworks, skyMat;
let sun, ambient, hemi;
let cameraShake = null;
let hudEl, chordEl;
let showHud = false;

async function init(presetName = "synthwave") {
  const canvas = document.getElementById("c");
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
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    600,
  );
  camera.position.set(20, 15, 25);
  camera.lookAt(0, 0, 0);

  skyMat = createSky(scene);

  sun = new THREE.DirectionalLight(0xffeedd, 1.2);
  sun.position.set(30, 50, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -50;
  sun.shadow.camera.right = 50;
  sun.shadow.camera.top = 50;
  sun.shadow.camera.bottom = -50;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 150;
  scene.add(sun);
  scene.add(sun.target);

  ambient = new THREE.AmbientLight(0x6080a0, 0.4);
  scene.add(ambient);

  // Hemisphere light — sky/ground fill for better base illumination
  hemi = new THREE.HemisphereLight(0x87ceeb, 0x5d4037, 0.3);
  scene.add(hemi);

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.15,
    0.4,
    0.9,
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  world = new VoxelWorld(scene);
  cascade = new Cascade(world);

  snow = new SnowSystem(scene);
  fireworks = new FireworkSystem(scene);

  growth = new GrowthEngine(world, cascade, snow, fireworks, scene);

  // Apply vibe preset — colors, lighting, atmosphere, structural bias
  applyPreset(presetName, {
    scene,
    sun,
    ambient,
    hemi,
    skyMat,
    bloomPass,
    fog: scene.fog,
    world,
  });
  growth.vibeBias = getStructuralBias(presetName);

  music = new MusicAnalyzer();
  await music.initMIDI();

  music.onChord = (chordName, noteCount, velocity) => {
    growth.onChord(chordName, noteCount, velocity);
  };

  music.onNoteOn = (note, vel) => {
    if (!growth.started) growth.start();

    if (!growth.terrainReady && music.noteCount === 1) {
      setTimeout(() => {
        if (!growth.terrainReady) growth.onChord("", 2, vel);
      }, 200);
    }

    const glow = world.types.glowstone;
    if (glow.count > 0) {
      glow.mat.emissiveIntensity = 2.5;
      setTimeout(() => {
        glow.mat.emissiveIntensity = 1.5;
      }, 250);
    }

    if (music.noteCount >= 2 && growth.chimneys.length > 0) {
      const ch =
        growth.chimneys[Math.floor(Math.random() * growth.chimneys.length)];
      fireworks.burst(ch.x, ch.y, ch.z);
    }

    if (vel > 100) {
      cameraShake = { intensity: 0.08, duration: 0.15, elapsed: 0 };
    }

    if (note < 48) {
      scene.fog.density = 0.012;
      setTimeout(() => {
        scene.fog.density =
          growth.nightProgress > 0
            ? THREE.MathUtils.lerp(0.006, 0.01, growth.nightProgress)
            : 0.006;
      }, 400);
    }
  };

  hudEl = document.getElementById("hud");
  chordEl = document.getElementById("chord");

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener("keydown", (e) => {
    switch (e.key.toLowerCase()) {
      case "r":
        location.reload();
        break;
      case "n": {
        const roots = [60, 62, 64, 65, 67, 69, 71];
        const root = roots[Math.floor(Math.random() * roots.length)];
        const types = [
          [0, 4, 7],
          [0, 3, 7],
          [0, 4, 7, 11],
          [0, 3, 7, 10],
        ];
        const intervals = types[Math.floor(Math.random() * types.length)];
        music.simChord(intervals.map((i) => root + i));
        break;
      }
      case "h":
        showHud = !showHud;
        hudEl.style.display = showHud ? "block" : "none";
        break;
      case "f":
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
        break;
    }
  });

  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    music.decay();
    growth.updateNight();

    const cascadeActive = cascade.update();
    if (cascadeActive) {
      world.flush();
    } else if (world.hasPending) {
      // Cascades idle — bake blocks into face-culled chunk geometry
      world.bake();
    }
    // Rebuild dirty chunks (throttled — max 2 per frame)
    world.rebuildChunks();

    snow.update(dt);
    fireworks.update(dt);

    if (growth.chimneys.length > 0 && Math.random() < 0.12) {
      const ch =
        growth.chimneys[Math.floor(Math.random() * growth.chimneys.length)];
      fireworks.ps.push({
        x: ch.x + (Math.random() - 0.5) * 0.3,
        y: ch.y,
        z: ch.z + (Math.random() - 0.5) * 0.3,
        vx: (Math.random() - 0.5) * 0.3 + 0.1,
        vy: 0.8 + Math.random() * 0.6,
        vz: (Math.random() - 0.5) * 0.3,
        color: new THREE.Color(0x888888),
        life: 2 + Math.random() * 2,
        age: 0,
      });
    }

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

    const progress = Math.min(1, growth.placed / 40);
    const camRadius = 30 + progress * 35;
    const camHeight = 18 + progress * 25;
    const camAngle = growth.elapsed * 0.04;
    camera.position.set(
      Math.sin(camAngle) * camRadius,
      camHeight,
      Math.cos(camAngle) * camRadius,
    );
    camera.lookAt(0, 2 + progress * 2, 0);

    if (cameraShake) {
      cameraShake.elapsed += dt;
      if (cameraShake.elapsed < cameraShake.duration) {
        const s =
          cameraShake.intensity *
          (1 - cameraShake.elapsed / cameraShake.duration);
        camera.position.x += (Math.random() - 0.5) * s;
        camera.position.y += (Math.random() - 0.5) * s;
      } else cameraShake = null;
    }

    if (music.chordName) {
      chordEl.textContent = music.chordName;
      chordEl.classList.add("show");
    } else {
      chordEl.classList.remove("show");
    }

    if (showHud) {
      hudEl.textContent = [
        `FPS: ${Math.round(1 / dt)}`,
        `Notes: ${music.noteCount}`,
        `Chord: ${music.chordName || "-"}`,
        `Vel: ${Math.round(music.velocity)}`,
        `Placed: ${growth.placed}`,
        `Ring: ${growth.ringIdx}/${RINGS.length}`,
        `T: ${growth.elapsed.toFixed(1)}s`,
        `Night: ${(np * 100).toFixed(0)}%`,
        `MIDI: ${music.midiConnected ? "YES" : "NO"}`,
        `Cascades: ${cascade.queues.length}`,
        `Blocks: ${Object.values(world.types).reduce((s, d) => s + d.count, 0)}`,
      ].join("\n");
    }

    composer.render();
  }

  requestAnimationFrame(animate);
}

// Vibe input flow
const goBtn = document.getElementById("vibe-go");
const vibeInput = document.getElementById("vibe-input");
const vibeStatus = document.getElementById("vibe-status");

async function startWithVibe() {
  const prompt = vibeInput.value.trim();
  if (!prompt) {
    vibeInput.focus();
    return;
  }

  goBtn.disabled = true;
  vibeStatus.textContent = "reading the vibe...";

  const presetName = await fetchVibe(prompt);
  vibeStatus.textContent = `vibe: ${presetName.replace(/_/g, " ")}`;

  await new Promise((r) => setTimeout(r, 800)); // brief reveal
  document.getElementById("splash").style.display = "none";
  init(presetName);
}

goBtn.addEventListener("click", startWithVibe);
vibeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") startWithVibe();
});
