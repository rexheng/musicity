# Musicity

**Live:** [musicity.dev](https://musicity.dev)

A real-time 3D voxel city that grows from music. Play piano with your keyboard or MIDI controller and watch procedurally generated structures rise from the ground, shaped by the chords and harmonies you play.

## What It Does

- **Play music, grow a city.** Each chord triggers the construction of a new voxel structure -- houses, towers, cathedrals, bridges -- cascading into place block by block.
- **Music theory engine.** Detects keys, chord progressions (Pop Progression, Jazz Turnaround, Plagal Cadence, etc.), and rewards musical discoveries with unique landmark structures.
- **15 atmospheric vibes.** Type a mood (e.g. "dark electronic", "peaceful forest") and an AI classifier (Claude 3.5 Haiku via OpenRouter) selects from 15 hand-crafted presets: Cyberpunk, Synthwave, Gothic Cathedral, Enchanted Forest, Deep Ocean, Bioluminescent Cave, and more. Each vibe controls the full palette, lighting, fog, bloom, weather particles, and structural bias.
- **Song lookup.** Search a built-in database of songs to see their chord progressions with roman numeral analysis, then generate the city automatically timed to the music.
- **Infinite procedural terrain.** Ring-based terrain with noise-driven elevation, environment-specific structures (forest, urban, gothic, winter, futuristic, industrial, ruins, village), and chunk-based voxel rendering with face culling for performance.
- **Weather systems.** Snow, rain, fireflies, lightning, bubbles, dust storms, embers, spores, steam, and more -- each vibe has its own atmospheric particle effects.
- **Camera modes.** Orbit, fly, and cinematic auto-camera with smooth transitions.

## Controls

| Input | Action |
|-------|--------|
| `Z`-`M` (bottom row) | Piano white keys (low octave) |
| `Q`-`P` (top row) | Piano white keys (high octave) |
| Sharp keys | `S`, `D`, `G`, `H`, `J` / `2`, `3`, `5`, `6`, `7` |
| MIDI controller | Plug and play -- auto-detected |
| `ESC` | Reset city |
| `` ` `` (backtick) | Toggle HUD |
| `F11` | Fullscreen |
| Click camera mode (bottom-right) | Cycle orbit / fly / cinematic |

## Tech Stack

- **Three.js** (r162) -- 3D rendering, instanced meshes, post-processing (bloom, tone mapping)
- **Tonal.js** -- music theory (chord detection, key analysis, roman numerals)
- **Vite** -- dev server and build tooling
- **Vercel** -- hosting and serverless API
- **OpenRouter API** -- AI vibe classification (Claude 3.5 Haiku)
- No frameworks -- vanilla JS, zero React/Vue/Angular

## Architecture

```
index.html          Landing page with animated 3D voxel cluster + vibe input
src/
  main.js           App entry -- scene setup, HUD, keyboard/MIDI input, song panel
  voxel-world.js    Two-phase renderer: InstancedMesh staging -> baked chunk geometry
  chunk-manager.js  Face-culled chunk meshing for baked voxels
  growth-engine.js  Ring-based structure placement with collision detection
  cascade.js        Animated block-by-block construction effect
  music-analyzer.js MIDI + keyboard input, chord detection via Tonal.js
  theory-engine.js  Key detection, progression matching, discovery tracking
  camera-controller.js  Orbit/fly/cinematic camera modes
  effects.js        Weather particles, fireworks, lightning
  sky.js            Gradient sky dome
  noise.js          Terrain height generation
  structures.js     Base structure primitives (trees, lamps, ponds)
  structure-library.js  Discovery reward structures (landmarks)
  song-lookup.js    Local song database search
  chord-analyzer.js Song chord analysis
  vibes/
    presets.js      15 vibe presets (palette, lighting, weather, structural bias)
    vibe-engine.js  Preset application + AI fetch
  environments/     Environment-specific structure generators
    urban.js, forest.js, gothic.js, futuristic.js,
    industrial.js, ruins.js, village.js, winter.js
api/
  vibe.js           Serverless: AI vibe classification (OpenRouter -> Claude 3.5 Haiku)
  song-chords.js    Serverless: song chord lookup
data/
  songs.json        Song database with chord progressions
```

## Running Locally

```bash
npm install
npx vite          # dev server on http://localhost:5173
```

The vibe AI classifier requires an `OPENROUTER_API_KEY` environment variable. Without it, vibes default to Synthwave.

## Build

```bash
npx vite build    # outputs to dist/
```
