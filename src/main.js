import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { EffectComposer } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/OutputPass.js";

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
    #song-panel-toggle {
      position: fixed; top: 8px; left: 8px; z-index: 25;
      font: 10px 'Press Start 2P', monospace; background: rgba(0,0,0,0.7); color: #c9d1d9;
      border: 1px solid rgba(255,255,255,0.15); padding: 6px 10px; cursor: pointer; outline: none;
      display: none;
    }
    #song-panel-toggle.visible { display: block; }
    #song-panel-toggle:hover { background: rgba(255,255,255,0.15); }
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
      pointer-events: none; display: none;
    }
    #cam-toast {
      position: fixed; bottom: 40px; right: 8px; z-index: 20;
      font: 9px 'Press Start 2P', monospace; color: #ffd700;
      text-shadow: 1px 1px 0 #000; pointer-events: none;
      opacity: 0; transition: opacity 0.3s;
    }
    #cam-toast.show { opacity: 1; }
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
        <option value="C">C</option><option value="C#">C#</option>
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
    <button id="song-panel-toggle">SONGS</button>
    <div id="song-panel">
      <h3>SONG LOOKUP</h3>
      <input id="song-search" type="text" placeholder="Wonderwall - Oasis" autocomplete="off" />
      <button id="song-search-btn">SEARCH</button>
      <div id="song-result"></div>
    </div>
    <div id="cam-mode"></div>
    <div id="cam-toast"></div>
    <div id="splash">
      <h1>VOXEL MUSIC<br>CITY</h1>
      <p>describe the vibe</p>
      <input id="vibe-input" type="text" placeholder="dark synthwave, jazz noir, studio ghibli..." autocomplete="off" />
      <button id="vibe-go">ENTER THE VIBE</button>
      <div id="vibe-status"></div>
      <p>keyboard = piano (Z-M, Q-P) | MIDI supported<br>C = camera mode | ESC = reset | &#96; = hud | F11 = fullscreen</p>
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

  weather = new WeatherSystem(scene);
  fireworks = new FireworkSystem(scene);

  growth = new GrowthEngine(world, cascade, weather, fireworks, scene);
  theory = new TheoryEngine();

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

  camCtrl = new CameraController(camera, renderer.domElement);

  // Camera mode UI
  const camModeEl = document.getElementById("cam-mode");
  const camToastEl = document.getElementById("cam-toast");
  camModeEl.style.display = "block";
  camModeEl.textContent = "ORBIT";

  const MODES = ["orbit", "pan", "fly"];
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key.toLowerCase() === "c") {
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

    if (note < 48) {
      scene.fog.density = 0.012;
      setTimeout(() => {
        scene.fog.density = 0.006;
      }, 400);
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
  const songToggleEl = document.getElementById("song-panel-toggle");
  if (songToggleEl) songToggleEl.classList.add("visible");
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
