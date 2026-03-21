import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { EffectComposer } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/ShaderPass.js";

import { RINGS } from "./constants.js";
import { VoxelWorld } from "./voxel-world.js";
import { Cascade } from "./cascade.js";
import { WeatherSystem, FireworkSystem } from "./effects.js";
import { createSky } from "./sky.js";
import { MusicAnalyzer } from "./music-analyzer.js";
import { GrowthEngine } from "./growth-engine.js";
import { TheoryEngine, PROGRESSIONS } from "./theory-engine.js";
import {
  fetchVibe,
  applyPreset,
  getStructuralBias,
  resolveEnvironment,
} from "./vibes/vibe-engine.js";
import { PRESET_NAMES, PRESETS } from "./vibes/presets.js";
import { lookupSong } from "./song-lookup.js";
import { analyzeSong } from "./chord-analyzer.js";
import { CameraController } from "./camera-controller.js";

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
    #key-selector { position: fixed; top: 8px; right: 8px; z-index: 20; display: flex; gap: 4px; }
    #key-selector select { font: 10px 'Press Start 2P', monospace; background: rgba(0,0,0,0.7); color: #c9d1d9; border: 1px solid rgba(255,255,255,0.15); padding: 6px 8px; cursor: pointer; outline: none; }
    #reward-toast { position: fixed; top: 70px; left: 50%; transform: translateX(-50%); z-index: 30; pointer-events: none; text-align: center; opacity: 0; transition: opacity 0.5s; }
    #reward-toast.show { opacity: 1; }
    #reward-toast .title { font: 12px 'Press Start 2P', monospace; color: #ffd700; text-shadow: 2px 2px 0 #000; }
    #reward-toast .desc { font: 9px 'Press Start 2P', monospace; color: #ffeeaa; text-shadow: 1px 1px 0 #000; margin-top: 4px; }
    #theory-info { position: fixed; top: 52px; left: 50%; transform: translateX(-50%); z-index: 10; pointer-events: none; text-align: center; opacity: 0; transition: opacity 0.3s; }
    #theory-info.show { opacity: 1; }
    #theory-info .numeral { font: 14px 'Press Start 2P', monospace; color: #aaddff; text-shadow: 2px 2px 0 #000; }
    #theory-info .prog { font: 9px 'Press Start 2P', monospace; color: #88ffaa; text-shadow: 1px 1px 0 #000; margin-top: 2px; }
    #top-toolbar {
      position: fixed; top: 8px; left: 8px; z-index: 25;
      display: none; gap: 4px; align-items: center;
    }
    #top-toolbar.visible { display: flex; }
    #top-toolbar button, #top-toolbar select {
      font: 10px 'Press Start 2P', monospace; background: rgba(0,0,0,0.7); color: #c9d1d9;
      border: 1px solid rgba(255,255,255,0.15); padding: 6px 8px; cursor: pointer; outline: none;
    }
    #top-toolbar button:hover, #top-toolbar select:hover { background: rgba(255,255,255,0.15); }
    #vibe-selector option { background: #0d1117; color: #c9d1d9; }
    #reset-btn { color: #f85149; }
    #song-panel {
      position: fixed; top: 0; right: 0; width: 340px; height: 100%; z-index: 20;
      background: rgba(13,17,23,0.92); border-left: 1px solid rgba(255,255,255,0.1);
      font-family: 'Press Start 2P', 'Courier New', monospace; color: #c9d1d9;
      transform: translateX(100%); transition: transform 0.3s ease;
      display: flex; flex-direction: column; padding: 16px; overflow-y: auto;
    }
    #song-panel.open { transform: translateX(0); }
    #song-panel h3 { font-size: 11px; margin-bottom: 12px; color: #58a6ff; }
    #song-search {
      font: 10px 'Press Start 2P', monospace; background: #161b22; color: #e6edf3;
      border: 1px solid #30363d; padding: 8px 10px; width: 100%; outline: none; margin-bottom: 8px;
    }
    #song-search:focus { border-color: #58a6ff; }
    #song-search-btn {
      font: 9px 'Press Start 2P', monospace; background: #238636; color: #fff;
      border: none; padding: 8px 16px; cursor: pointer; width: 100%; margin-bottom: 12px;
    }
    #song-search-btn:hover { background: #2ea043; }
    #song-search-btn:disabled { background: #21262d; color: #484f58; cursor: wait; }
    #song-result { font-size: 9px; line-height: 2; white-space: pre-wrap; }
    #song-result .song-title { font-size: 11px; color: #ffd700; margin-bottom: 4px; }
    #song-result .song-meta { color: #7d8590; margin-bottom: 6px; }
    #song-result .song-bg { color: #b0b8c1; margin-bottom: 10px; line-height: 1.8; font-family: 'Courier New', monospace; font-size: 10px; border-left: 2px solid #30363d; padding-left: 8px; }
    #song-result .song-key { color: #58a6ff; margin-bottom: 8px; }
    #song-result .song-section { color: #88ffaa; margin-top: 6px; }
    #song-result .song-chords { color: #c9d1d9; }
    #song-result .song-numerals { color: #aaddff; }
    #song-result .song-progs { color: #ffaa88; margin-top: 8px; }
    #song-result .song-source { color: #484f58; margin-top: 6px; font-size: 8px; }
    #song-result .song-error { color: #f85149; }
    #song-spinner { color: #7d8590; }
    #cam-mode {
      position: fixed; bottom: 8px; right: 8px; z-index: 20;
      font: 10px 'Press Start 2P', monospace; color: #c9d1d9;
      background: rgba(0,0,0,0.5); padding: 6px 10px;
      cursor: pointer; display: none;
    }
    #cam-mode:hover { background: rgba(255,255,255,0.15); }
    #cam-toast {
      position: fixed; bottom: 40px; right: 8px; z-index: 20;
      font: 9px 'Press Start 2P', monospace; color: #ffd700;
      text-shadow: 1px 1px 0 #000; pointer-events: none;
      opacity: 0; transition: opacity 0.3s;
    }
    #cam-toast.show { opacity: 1; }
    #settings-toggle {
      position: fixed; top: 36px; left: 8px; z-index: 25;
      font: 10px 'Press Start 2P', monospace; background: rgba(0,0,0,0.7); color: #c9d1d9;
      border: 1px solid rgba(255,255,255,0.15); padding: 6px 10px; cursor: pointer; outline: none;
      display: none;
    }
    #settings-toggle.visible { display: block; }
    #settings-toggle:hover { background: rgba(255,255,255,0.15); }
    #settings-panel {
      position: fixed; top: 62px; left: 8px; z-index: 25;
      background: rgba(13,17,23,0.92); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 4px; padding: 12px 14px; display: none; min-width: 250px;
    }
    #settings-panel.open { display: block; }
    .setting-row {
      display: flex; align-items: center; gap: 8px; margin-bottom: 6px;
    }
    .setting-row:last-child { margin-bottom: 0; }
    .setting-label {
      font: 7px 'Press Start 2P', monospace; color: #8b949e; min-width: 78px;
    }
    .setting-val {
      font: 7px 'Press Start 2P', monospace; color: #58a6ff; min-width: 36px; text-align: right;
    }
    #settings-panel input[type="range"] {
      flex: 1; height: 4px; cursor: pointer;
      -webkit-appearance: none; appearance: none;
      background: #30363d; outline: none; border-radius: 2px;
    }
    #settings-panel input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none; appearance: none;
      width: 12px; height: 12px; border-radius: 50%;
      background: #58a6ff; cursor: pointer;
    }
    #settings-reset {
      font: 7px 'Press Start 2P', monospace; background: none; color: #484f58;
      border: 1px solid #30363d; padding: 4px 8px; cursor: pointer;
      margin-top: 8px; width: 100%;
    }
    #settings-reset:hover { color: #c9d1d9; border-color: #484f58; }
    #progress-btn {
      position: fixed; left: 8px; top: 50%; transform: translateY(-50%);
      z-index: 25; font: 9px 'Press Start 2P', monospace;
      background: rgba(0,0,0,0.7); color: #ffd700;
      border: 1px solid rgba(255,215,0,0.3); padding: 8px 10px;
      cursor: pointer; outline: none; display: none;
      text-shadow: 1px 1px 0 #000;
    }
    #progress-btn.visible { display: block; }
    #progress-btn:hover { background: rgba(255,215,0,0.15); }
    #progress-panel {
      position: fixed; top: 0; left: 0; width: 300px; height: 100%; z-index: 20;
      background: rgba(13,17,23,0.95); border-right: 1px solid rgba(255,215,0,0.15);
      font-family: 'Press Start 2P', monospace; color: #c9d1d9;
      transform: translateX(-100%); transition: transform 0.3s ease;
      display: flex; flex-direction: column; padding: 16px; overflow-y: auto;
    }
    #progress-panel.open { transform: translateX(0); }
    #progress-panel h3 { font-size: 11px; color: #ffd700; margin-bottom: 4px; }
    .prog-count { font-size: 8px; color: #7d8590; margin-bottom: 14px; }
    .prog-section { font-size: 8px; color: #58a6ff; margin: 12px 0 6px; border-bottom: 1px solid #21262d; padding-bottom: 4px; }
    .prog-item { margin-bottom: 8px; padding: 8px; border: 1px solid #21262d; border-radius: 3px; }
    .prog-item.unlocked { border-color: rgba(255,215,0,0.3); background: rgba(255,215,0,0.05); }
    .prog-item .prog-name { font-size: 9px; margin-bottom: 3px; }
    .prog-item.unlocked .prog-name { color: #ffd700; }
    .prog-item.locked .prog-name { color: #484f58; }
    .prog-item .prog-numerals { font-size: 8px; color: #aaddff; margin-bottom: 3px; }
    .prog-item .prog-desc { font-size: 7px; color: #8b949e; line-height: 1.6; }
    .prog-item.locked .prog-desc { color: #30363d; }
    .prog-item .prog-building { font-size: 7px; color: #88ffaa; margin-top: 3px; }
    #chorddict-btn {
      position: fixed; right: 8px; top: 50%; transform: translateY(-50%);
      z-index: 25; font: 9px 'Press Start 2P', monospace;
      background: rgba(0,0,0,0.7); color: #58a6ff;
      border: 1px solid rgba(88,166,255,0.3); padding: 8px 10px;
      cursor: pointer; outline: none; display: none;
      text-shadow: 1px 1px 0 #000;
    }
    #chorddict-btn.visible { display: block; }
    #chorddict-btn:hover { background: rgba(88,166,255,0.15); }
    #chorddict-panel {
      position: fixed; top: 0; right: 0; width: 320px; height: 100%; z-index: 20;
      background: rgba(13,17,23,0.95); border-left: 1px solid rgba(88,166,255,0.15);
      font-family: 'Press Start 2P', monospace; color: #c9d1d9;
      transform: translateX(100%); transition: transform 0.3s ease;
      display: flex; flex-direction: column; padding: 16px; overflow-y: auto;
    }
    #chorddict-panel.open { transform: translateX(0); }
    #chorddict-panel h3 { font-size: 11px; color: #58a6ff; margin-bottom: 14px; }
    .dict-section { font-size: 8px; color: #ffd700; margin: 14px 0 6px; border-bottom: 1px solid #21262d; padding-bottom: 4px; }
    .dict-item { margin-bottom: 8px; padding: 8px; border: 1px solid #21262d; border-radius: 3px; }
    .dict-item .dict-symbol { font-size: 10px; color: #e6edf3; margin-bottom: 2px; }
    .dict-item .dict-name { font-size: 8px; color: #58a6ff; margin-bottom: 3px; }
    .dict-item .dict-formula { font-size: 7px; color: #aaddff; margin-bottom: 3px; }
    .dict-item .dict-fn { font-size: 7px; color: #8b949e; line-height: 1.6; }
  `;
  document.head.appendChild(style);

  document.body.innerHTML = `
    <canvas id="c"></canvas>
    <div id="chord"></div>
    <div id="theory-info"><div class="numeral"></div><div class="prog"></div></div>
    <div id="reward-toast"><div class="title"></div><div class="desc"></div></div>
    <div id="key-selector">
      <select id="key-tonic">
        <option value="">Auto</option>
        <option value="C" selected>C</option><option value="C#">C#</option>
        <option value="D">D</option><option value="Eb">Eb</option>
        <option value="E">E</option><option value="F">F</option>
        <option value="F#">F#</option><option value="G">G</option>
        <option value="Ab">Ab</option><option value="A">A</option>
        <option value="Bb">Bb</option><option value="B">B</option>
      </select>
      <select id="key-mode">
        <option value="major">Major</option>
        <option value="minor">Minor</option>
      </select>
    </div>
    <div id="hud"></div>
    <div id="top-toolbar">
      <button id="song-panel-toggle">SONGS</button>
      <select id="vibe-selector"></select>
      <button id="reset-btn">RESET</button>
    </div>
    <div id="song-panel">
      <h3>SONG LOOKUP</h3>
      <input id="song-search" type="text" placeholder="Wonderwall - Oasis" autocomplete="off" />
      <button id="song-search-btn">SEARCH</button>
      <div id="song-result"></div>
    </div>
    <div id="cam-mode"></div>
    <div id="cam-toast"></div>
    <button id="settings-toggle">VISUAL</button>
    <div id="settings-panel">
      <div class="setting-row">
        <span class="setting-label">BRIGHTNESS</span>
        <input type="range" id="sl-brightness" min="0.1" max="3" step="0.05" value="1">
        <span class="setting-val" id="sv-brightness">1.00</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">CONTRAST</span>
        <input type="range" id="sl-contrast" min="-0.5" max="0.5" step="0.05" value="0">
        <span class="setting-val" id="sv-contrast">0.00</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">FOG</span>
        <input type="range" id="sl-fog" min="0" max="0.03" step="0.001" value="0.006">
        <span class="setting-val" id="sv-fog">0.006</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">BLOOM</span>
        <input type="range" id="sl-bloom" min="0" max="2" step="0.05" value="0.15">
        <span class="setting-val" id="sv-bloom">0.15</span>
      </div>
      <div class="setting-row">
        <span class="setting-label">THRESHOLD</span>
        <input type="range" id="sl-bloom-thresh" min="0" max="1" step="0.05" value="0.9">
        <span class="setting-val" id="sv-bloom-thresh">0.90</span>
      </div>
      <button id="settings-reset">RESET TO PRESET</button>
    </div>
    <button id="progress-btn">0/13</button>
    <div id="progress-panel">
      <h3>DISCOVERIES</h3>
      <div class="prog-count">0 / 13 unlocked</div>
      <div id="progress-list"></div>
    </div>
    <button id="chorddict-btn">CHORDS</button>
    <div id="chorddict-panel">
      <h3>CHORD DICTIONARY</h3>
      <div id="chorddict-list"></div>
    </div>
  `;
})();

let renderer, scene, camera, composer, bloomPass;
let world, cascade, music, growth, weather, fireworks, skyMat;
let sun, ambient, hemi;
let camCtrl;
let hudEl, chordEl, theoryInfoEl, rewardToastEl;
let showHud = false;
let theory;
let contrastPass;
let baseFogDensity = 0.006;

const ContrastShader = {
  uniforms: {
    tDiffuse: { value: null },
    contrast: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float contrast;
    varying vec2 vUv;
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      if (contrast > 0.0) {
        color.rgb = (color.rgb - 0.5) / (1.0 - contrast) + 0.5;
      } else if (contrast < 0.0) {
        color.rgb = (color.rgb - 0.5) * (1.0 + contrast) + 0.5;
      }
      gl_FragColor = color;
    }
  `,
};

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
  contrastPass = new ShaderPass(ContrastShader);
  composer.addPass(contrastPass);
  composer.addPass(new OutputPass());

  world = new VoxelWorld(scene);
  cascade = new Cascade(world);

  weather = new WeatherSystem(scene);
  fireworks = new FireworkSystem(scene);

  growth = new GrowthEngine(world, cascade, weather, fireworks, scene);
  theory = new TheoryEngine();
  theory.setKey("C", "major");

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
    weather,
  });
  growth.vibeBias = getStructuralBias(presetName);
  growth.environment = resolveEnvironment(presetName);
  baseFogDensity = scene.fog.density;
  syncSettingsSliders();

  camCtrl = new CameraController(camera, renderer.domElement);

  // Camera mode UI
  const camModeEl = document.getElementById("cam-mode");
  const camToastEl = document.getElementById("cam-toast");
  camModeEl.style.display = "block";
  camModeEl.textContent = "ORBIT";

  const MODES = ["orbit", "pan", "fly"];
  function cycleCamera() {
    const idx = (MODES.indexOf(camCtrl.mode) + 1) % MODES.length;
    camCtrl.setMode(MODES[idx]);
    camModeEl.textContent = MODES[idx].toUpperCase();
    camToastEl.textContent = MODES[idx].toUpperCase() + " MODE";
    camToastEl.classList.add("show");
    clearTimeout(camToastEl._timer);
    camToastEl._timer = setTimeout(
      () => camToastEl.classList.remove("show"),
      1500,
    );
  }

  camModeEl.addEventListener("click", cycleCamera);

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key.toLowerCase() === "c") cycleCamera();
  });

  music = new MusicAnalyzer();
  await music.initMIDI();
  music.initKeyboard();

  music.onChord = (chordName, noteCount, velocity) => {
    if (chordName && noteCount >= 2) theory.addChord(chordName);
    const discovery = theory.lastDiscovery?.isNew ? theory.lastDiscovery : null;
    growth.onChord(chordName, noteCount, velocity, discovery);

    // Show theory info below chord name
    if (theory.lastNumeral) {
      theoryInfoEl.querySelector(".numeral").textContent = theory.lastNumeral;
      theoryInfoEl.querySelector(".prog").textContent =
        theory.lastProgressionName || "";
      theoryInfoEl.classList.add("show");
      clearTimeout(theoryInfoEl._timer);
      theoryInfoEl._timer = setTimeout(
        () => theoryInfoEl.classList.remove("show"),
        2000,
      );
    }

    // Show reward toast on new discovery
    if (discovery) {
      rewardToastEl.querySelector(".title").textContent = discovery.name;
      rewardToastEl.querySelector(".desc").textContent = discovery.desc;
      rewardToastEl.classList.add("show");
      clearTimeout(rewardToastEl._timer);
      rewardToastEl._timer = setTimeout(
        () => rewardToastEl.classList.remove("show"),
        3000,
      );
      const pp = document.getElementById("progress-panel");
      if (pp?._render) pp._render();
    }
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

    if (vel > 100 && camCtrl) {
      camCtrl.applyShake(0.08, 0.15);
    }
  };

  hudEl = document.getElementById("hud");
  chordEl = document.getElementById("chord");
  theoryInfoEl = document.getElementById("theory-info");
  rewardToastEl = document.getElementById("reward-toast");

  // Key selector
  const keyTonicEl = document.getElementById("key-tonic");
  const keyModeEl = document.getElementById("key-mode");
  const onKeyChange = () => {
    const tonic = keyTonicEl.value;
    const mode = keyModeEl.value;
    theory.setKey(tonic || null, mode);
  };
  keyTonicEl.addEventListener("change", onKeyChange);
  keyModeEl.addEventListener("change", onKeyChange);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    switch (e.key) {
      case "Escape":
        location.reload();
        break;
      case "F11":
        e.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
        break;
      case "`": // backtick toggles HUD (no piano conflict)
        showHud = !showHud;
        hudEl.style.display = showHud ? "block" : "none";
        break;
    }
  });

  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    music.decay();

    const cascadeActive = cascade.update();
    if (cascadeActive) {
      world.flush();
    } else if (world.hasPending) {
      // Cascades idle — bake blocks into face-culled chunk geometry
      world.bake();
    }
    // Rebuild dirty chunks (throttled — max 2 per frame)
    world.rebuildChunks();

    weather.update(dt);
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

    const progress = Math.min(1, growth.placed / 40);
    camCtrl.update(dt, progress, growth.elapsed);

    if (music.chordName) {
      chordEl.textContent = music.chordName;
      chordEl.classList.add("show");
    } else {
      chordEl.classList.remove("show");
    }

    if (showHud) {
      const totalProgressions = PROGRESSIONS.length + 1; // +1 for tritone sub
      hudEl.textContent = [
        `FPS: ${Math.round(1 / dt)}`,
        `Notes: ${music.noteCount}`,
        `Chord: ${music.chordName || "-"}`,
        `Vel: ${Math.round(music.velocity)}`,
        `Placed: ${growth.placed}`,
        `Ring: ${growth.ringIdx}/${RINGS.length}`,
        `Key: ${theory.currentKey ? theory.currentKey.tonic + " " + theory.currentKey.mode : "detecting..."}`,
        `Discovered: ${theory.discoveries.size}/${totalProgressions}`,
        `T: ${growth.elapsed.toFixed(1)}s`,
        `Vibe: ${scene.userData.vibeName || "-"}`,
        `MIDI: ${music.midiConnected ? "YES" : "NO"}`,
        `Cascades: ${cascade.queues.length}`,
        `Blocks: ${Object.values(world.types).reduce((s, d) => s + d.count, 0)}`,
        `Camera: ${camCtrl.mode.toUpperCase()}`,
      ].join("\n");
    }

    composer.render();
  }

  requestAnimationFrame(animate);
}

// Called from index.html landing page after vibe is selected
export async function initApp(presetName = "synthwave") {
  await init(presetName);
  initSongPanel();
  initVibeSelector(presetName);
  initResetButton();
  const toolbar = document.getElementById("top-toolbar");
  if (toolbar) toolbar.classList.add("visible");
  initSettings();
  initProgressPanel();
  initChordDict();
}

// ── Vibe Palette Dropdown ──
function initVibeSelector(currentPreset) {
  const sel = document.getElementById("vibe-selector");
  if (!sel) return;

  // Populate options
  for (const name of PRESET_NAMES) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = PRESETS[name].label;
    if (name === currentPreset) opt.selected = true;
    sel.appendChild(opt);
  }

  sel.addEventListener("change", () => {
    const picked = sel.value;
    applyPreset(picked, {
      scene,
      sun,
      ambient,
      hemi,
      skyMat,
      bloomPass,
      fog: scene.fog,
      world,
      weather,
    });
    growth.vibeBias = getStructuralBias(picked);
    growth.environment = resolveEnvironment(picked);
    baseFogDensity = scene.fog.density;
    syncSettingsSliders();
  });
}

// ── Reset Button ──
function initResetButton() {
  const btn = document.getElementById("reset-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    growth.reset();
  });
}

// ── Visual Settings Panel ──
function initSettings() {
  const toggle = document.getElementById("settings-toggle");
  const panel = document.getElementById("settings-panel");
  if (!toggle || !panel) return;
  toggle.classList.add("visible");
  toggle.addEventListener("click", () => panel.classList.toggle("open"));

  const sliders = {
    brightness: document.getElementById("sl-brightness"),
    contrast: document.getElementById("sl-contrast"),
    fog: document.getElementById("sl-fog"),
    bloom: document.getElementById("sl-bloom"),
    bloomThresh: document.getElementById("sl-bloom-thresh"),
  };
  const vals = {
    brightness: document.getElementById("sv-brightness"),
    contrast: document.getElementById("sv-contrast"),
    fog: document.getElementById("sv-fog"),
    bloom: document.getElementById("sv-bloom"),
    bloomThresh: document.getElementById("sv-bloom-thresh"),
  };

  sliders.brightness.addEventListener("input", () => {
    const v = parseFloat(sliders.brightness.value);
    renderer.toneMappingExposure = v;
    vals.brightness.textContent = v.toFixed(2);
  });
  sliders.contrast.addEventListener("input", () => {
    const v = parseFloat(sliders.contrast.value);
    contrastPass.uniforms.contrast.value = v;
    vals.contrast.textContent = v.toFixed(2);
  });
  sliders.fog.addEventListener("input", () => {
    const v = parseFloat(sliders.fog.value);
    scene.fog.density = v;
    baseFogDensity = v;
    vals.fog.textContent = v.toFixed(3);
  });
  sliders.bloom.addEventListener("input", () => {
    const v = parseFloat(sliders.bloom.value);
    bloomPass.strength = v;
    vals.bloom.textContent = v.toFixed(2);
  });
  sliders.bloomThresh.addEventListener("input", () => {
    const v = parseFloat(sliders.bloomThresh.value);
    bloomPass.threshold = v;
    vals.bloomThresh.textContent = v.toFixed(2);
  });

  document.getElementById("settings-reset").addEventListener("click", () => {
    renderer.toneMappingExposure = 1.0;
    contrastPass.uniforms.contrast.value = 0;
    const p = scene.userData.vibePreset;
    if (p) {
      scene.fog.density = p.fog.density;
      baseFogDensity = p.fog.density;
      bloomPass.strength = p.bloom.strength;
      bloomPass.threshold = p.bloom.threshold;
    }
    syncSettingsSliders();
  });
}

function syncSettingsSliders() {
  const s = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  const v = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  const exposure = renderer.toneMappingExposure;
  const contrast = contrastPass.uniforms.contrast.value;
  const fogDensity = scene.fog.density;
  const bloomStr = bloomPass.strength;
  const bloomThr = bloomPass.threshold;

  s("sl-brightness", exposure);
  v("sv-brightness", exposure.toFixed(2));
  s("sl-contrast", contrast);
  v("sv-contrast", contrast.toFixed(2));
  s("sl-fog", fogDensity);
  v("sv-fog", fogDensity.toFixed(3));
  s("sl-bloom", bloomStr);
  v("sv-bloom", bloomStr.toFixed(2));
  s("sl-bloom-thresh", bloomThr);
  v("sv-bloom-thresh", bloomThr.toFixed(2));
}

// ── Progress / Discoveries Panel ──
function initProgressPanel() {
  const btn = document.getElementById("progress-btn");
  const panel = document.getElementById("progress-panel");
  const list = document.getElementById("progress-list");
  const countEl = panel.querySelector(".prog-count");
  if (!btn || !panel) return;

  btn.classList.add("visible");
  btn.addEventListener("click", () => panel.classList.toggle("open"));

  const BUILDINGS = {
    "The Pop Progression": "Pop Stage",
    "The Sensitive Progression": "Gazebo",
    "The 50s Progression": "Record Shop",
    "The Axis Progression": "Concert Hall",
    "12-Bar Blues (short)": "Blues Bar",
    "The Jazz Turnaround": "Jazz Club",
    "Authentic Cadence": "Triumphal Arch",
    "Plagal Cadence": "Bell Tower",
    "Minor to Subdominant": "Weeping Willow",
    "Plagal Motion": "Wishing Well",
    "Neapolitan Resolution": "Opera House",
    "Backdoor Resolution": "Secret Garden",
    "Tritone Substitution": "Glass Tower",
  };

  const allItems = [
    ...PROGRESSIONS.map((p) => ({
      name: p.name,
      numerals: p.numerals.join(" - "),
      desc: p.desc,
      tier: p.tier || "progression",
    })),
    {
      name: "Tritone Substitution",
      numerals: "bII - I (dom7)",
      desc: "The jazz player's secret weapon",
      tier: "special",
    },
  ];

  function render() {
    const discovered = theory.discoveries;
    const total = allItems.length;
    const count = discovered.size;

    btn.textContent = `${count}/${total}`;
    countEl.textContent = `${count} / ${total} unlocked`;

    const groups = [
      ["PROGRESSIONS", allItems.filter((p) => p.tier === "progression")],
      ["CADENCES", allItems.filter((p) => p.tier === "cadence")],
      ["SPECIAL", allItems.filter((p) => p.tier === "special")],
    ];

    let html = "";
    for (const [title, items] of groups) {
      html += `<div class="prog-section">${title}</div>`;
      for (const p of items) {
        const unlocked = discovered.has(p.name);
        if (unlocked) {
          html += `<div class="prog-item unlocked">`;
          html += `<div class="prog-name">${p.name}</div>`;
          html += `<div class="prog-numerals">${p.numerals}</div>`;
          html += `<div class="prog-desc">${p.desc}</div>`;
          html += `<div class="prog-building">Unlocks: ${BUILDINGS[p.name]}</div>`;
        } else {
          html += `<div class="prog-item locked">`;
          html += `<div class="prog-name">???</div>`;
          html += `<div class="prog-desc">Play to discover</div>`;
        }
        html += "</div>";
      }
    }

    list.innerHTML = html;
  }

  render();
  panel._render = render;
}

// ── Chord Dictionary Panel ──
function initChordDict() {
  const btn = document.getElementById("chorddict-btn");
  const panel = document.getElementById("chorddict-panel");
  const list = document.getElementById("chorddict-list");
  if (!btn || !panel) return;

  btn.classList.add("visible");
  btn.addEventListener("click", () => panel.classList.toggle("open"));

  const DICT = [
    {
      section: "TRIADS",
      chords: [
        { sym: "C", name: "Major", formula: "1 - 3 - 5", fn: "Stable and bright. The home base of most songs — conveys resolution and happiness." },
        { sym: "Cm", name: "Minor", formula: "1 - b3 - 5", fn: "Darker, emotional. Sadness, introspection, tension that wants to move somewhere." },
        { sym: "Cdim", name: "Diminished", formula: "1 - b3 - b5", fn: "Tense and unstable. Creates urgency — pulls strongly toward resolution. Often a passing chord." },
        { sym: "Caug", name: "Augmented", formula: "1 - 3 - #5", fn: "Mysterious, dreamlike. Raises the 5th to create an unsettled, floating quality." },
      ],
    },
    {
      section: "SUSPENDED",
      chords: [
        { sym: "Csus2", name: "Suspended 2nd", formula: "1 - 2 - 5", fn: "Open and airy. Replaces the 3rd with the 2nd — neither major nor minor. Ambiguous mood." },
        { sym: "Csus4", name: "Suspended 4th", formula: "1 - 4 - 5", fn: "Tense, wants to resolve. The 4th hangs in suspense before falling to the 3rd." },
      ],
    },
    {
      section: "SEVENTHS",
      chords: [
        { sym: "Cmaj7", name: "Major 7th", formula: "1 - 3 - 5 - 7", fn: "Lush and jazzy. Adds warmth and sophistication to a major chord. Dreamy." },
        { sym: "Cm7", name: "Minor 7th", formula: "1 - b3 - 5 - b7", fn: "Smooth and mellow. The bread and butter of jazz and neo-soul. Relaxed sadness." },
        { sym: "C7", name: "Dominant 7th", formula: "1 - 3 - 5 - b7", fn: "Bluesy tension. Wants to resolve down a 5th — the engine of the V-I cadence." },
        { sym: "Cdim7", name: "Diminished 7th", formula: "1 - b3 - b5 - bb7", fn: "Maximum tension. Symmetrical and dissonant — used for dramatic key changes." },
        { sym: "Cm7b5", name: "Half-Diminished", formula: "1 - b3 - b5 - b7", fn: "Bittersweet tension. The ii chord in minor keys — sets up the V-i resolution." },
      ],
    },
    {
      section: "EXTENSIONS",
      chords: [
        { sym: "Cadd9", name: "Add 9", formula: "1 - 3 - 5 - 9", fn: "Sparkle on top. Adds color without the 7th — bright, modern pop sound." },
        { sym: "C9", name: "Dominant 9th", formula: "1 - 3 - 5 - b7 - 9", fn: "Funky and full. Stacks a 9th on a dominant 7th — R&B and funk staple." },
        { sym: "C11", name: "11th", formula: "1 - 3 - 5 - b7 - 9 - 11", fn: "Wide and complex. Thick voicing used in jazz and gospel for rich harmonic color." },
        { sym: "C13", name: "13th", formula: "1 - 3 - 5 - b7 - 9 - 11 - 13", fn: "Full stack. All 7 notes — the ultimate jazz chord. Smooth, sophisticated closure." },
        { sym: "C6", name: "Major 6th", formula: "1 - 3 - 5 - 6", fn: "Vintage warmth. Classic jazz and oldies sound — sweet without the tension of a 7th." },
        { sym: "Cm6", name: "Minor 6th", formula: "1 - b3 - 5 - 6", fn: "Noir and moody. The minor detective-movie chord — elegant melancholy." },
      ],
    },
    {
      section: "ALTERED",
      chords: [
        { sym: "C7#9", name: "7 Sharp 9", formula: "1 - 3 - 5 - b7 - #9", fn: "The Hendrix chord. Major and minor clash at once — raw, aggressive, iconic." },
        { sym: "C7b9", name: "7 Flat 9", formula: "1 - 3 - 5 - b7 - b9", fn: "Dark dominant. Extreme pull toward resolution — tension you can feel in your teeth." },
        { sym: "C7#5", name: "7 Sharp 5", formula: "1 - 3 - #5 - b7", fn: "Augmented dominant. Unstable and exotic — jazz voice leading tool." },
      ],
    },
  ];

  let html = "";
  for (const group of DICT) {
    html += `<div class="dict-section">${group.section}</div>`;
    for (const c of group.chords) {
      html += `<div class="dict-item">`;
      html += `<div class="dict-symbol">${c.sym}</div>`;
      html += `<div class="dict-name">${c.name}</div>`;
      html += `<div class="dict-formula">${c.formula}</div>`;
      html += `<div class="dict-fn">${c.fn}</div>`;
      html += `</div>`;
    }
  }
  list.innerHTML = html;
}

// ── Song Lookup Panel (deferred — DOM created by setupDOM inside init) ──
let songToggle, songPanel, songSearch, songSearchBtn, songResult;
function initSongPanel() {
  songToggle = document.getElementById("song-panel-toggle");
  songPanel = document.getElementById("song-panel");
  songSearch = document.getElementById("song-search");
  songSearchBtn = document.getElementById("song-search-btn");
  songResult = document.getElementById("song-result");
  if (!songToggle || !songPanel) return;

  songToggle.addEventListener("click", () => {
    songPanel.classList.toggle("open");
  });

  async function searchSong() {
    const query = songSearch.value.trim();
    if (!query) return;

    songSearchBtn.disabled = true;
    songResult.innerHTML = '<span id="song-spinner">searching...</span>';

    const song = await lookupSong(query);

    if (!song) {
      songResult.innerHTML =
        '<span class="song-error">Song not found — try "Song Name - Artist"</span>';
      songSearchBtn.disabled = false;
      return;
    }

    const analysis = analyzeSong(song);

    let html = `<div class="song-title">${song.title}${song.artist ? " — " + song.artist : ""}</div>`;

    const metaParts = [song.genre, song.album, song.year].filter(Boolean);
    if (metaParts.length)
      html += `<div class="song-meta">${metaParts.join(" · ")}</div>`;
    if (song.background)
      html += `<div class="song-bg">${song.background}</div>`;

    html += `<div class="song-key">Key: ${analysis.key}</div>`;

    for (const [section, data] of Object.entries(analysis.sections)) {
      const chordStr = data.chords.join(" → ");
      const numeralStr = data.numerals.join(" → ");
      html += `<div class="song-section">${section.charAt(0).toUpperCase() + section.slice(1)}</div>`;
      html += `<div class="song-chords">${chordStr}</div>`;
      html += `<div class="song-numerals">${numeralStr}</div>`;
    }

    if (analysis.progressions.length > 0) {
      html += `<div class="song-progs">Progressions: ${analysis.progressions.join(", ")}</div>`;
    }

    html += `<div class="song-source">source: ${song.source === "local" ? "verified database" : "AI generated"}</div>`;

    songResult.innerHTML = html;
    songSearchBtn.disabled = false;
  }

  songSearchBtn.addEventListener("click", searchSong);
  songSearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchSong();
  });
} // end initSongPanel
