let Tonal = null;
try {
  Tonal = await import("https://esm.sh/tonal@6.4.3");
  if (!Tonal?.Midi?.midiToNoteName || !Tonal?.Chord?.detect) Tonal = null;
} catch (e) {
  console.warn("Tonal not loaded — chord names disabled");
}

export { Tonal };

export class MusicAnalyzer {
  constructor() {
    this.notes = new Map();
    this.noteCount = 0;
    this.velocity = 0;
    this.chordName = "";
    this.isPlaying = false;
    this.onNoteOn = null;
    this.onChord = null;
    this.midiConnected = false;
    this._chordTimer = null;
  }

  async initMIDI() {
    if (!navigator.requestMIDIAccess) return;
    try {
      const midi = await navigator.requestMIDIAccess();
      const bind = (inp) => {
        inp.onmidimessage = (e) => this._handle(e);
      };
      for (const inp of midi.inputs.values()) bind(inp);
      midi.onstatechange = (e) => {
        if (e.port.type === "input" && e.port.state === "connected")
          bind(e.port);
      };
      this.midiConnected = midi.inputs.size > 0;
    } catch (e) {
      console.warn("MIDI error:", e);
    }
  }

  _handle(e) {
    const [st, note, vel] = e.data;
    const cmd = st & 0xf0;
    if (cmd === 0x90 && vel > 0) {
      this.notes.set(note, vel);
      this._refresh();
      if (this.onNoteOn) this.onNoteOn(note, vel);
      clearTimeout(this._chordTimer);
      this._chordTimer = setTimeout(() => {
        if (this.noteCount >= 2 && this.onChord) {
          this.onChord(this.chordName, this.noteCount, this.velocity);
        }
      }, 50);
    } else if (cmd === 0x80 || (cmd === 0x90 && vel === 0)) {
      this.notes.delete(note);
      this._refresh();
    }
  }

  _refresh() {
    this.noteCount = this.notes.size;
    this.isPlaying = this.noteCount > 0;
    if (this.noteCount > 0) {
      let s = 0;
      for (const v of this.notes.values()) s += v;
      this.velocity = s / this.noteCount;
    }
    this._detectChord();
  }

  _detectChord() {
    if (!Tonal || this.noteCount < 1) {
      this.chordName = "";
      return;
    }
    try {
      const sorted = [...this.notes.keys()].sort((a, b) => a - b);
      if (sorted.length === 1) {
        this.chordName = Tonal.Midi.midiToNoteName(sorted[0]);
        return;
      }
      const pcs = [
        ...new Set(
          sorted.map((n) =>
            Tonal.Midi.midiToNoteName(n, { pitchClass: true, sharps: true }),
          ),
        ),
      ];
      const det = Tonal.Chord.detect(pcs);
      this.chordName = det[0] || pcs.join("-");
    } catch (e) {
      this.chordName = "";
    }
  }

  // Computer keyboard → piano. Two rows = two octaves.
  // Bottom row (z-m): C3-B3. Top row (q-p): C4-B4.
  initKeyboard() {
    // Maps key → MIDI note number
    const KEY_MAP = {
      // Bottom row: C3 (48) to B3 (59)
      z: 48,
      s: 49,
      x: 50,
      d: 51,
      c: 52,
      v: 53,
      g: 54,
      b: 55,
      h: 56,
      n: 57,
      j: 58,
      m: 59,
      // Top row: C4 (60) to B4 (71)
      q: 60,
      2: 61,
      w: 62,
      3: 63,
      e: 64,
      r: 65,
      5: 66,
      t: 67,
      6: 68,
      y: 69,
      7: 70,
      u: 71,
      // Extended: C5 (72) to E5 (76)
      i: 72,
      9: 73,
      o: 74,
      0: 75,
      p: 76,
    };
    this._keyMap = KEY_MAP;
    this._keysHeld = new Set();

    const FLY_GUARD = new Set(["w", "a", "s", "d", " ", "shift"]);
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
        return;
      // Skip WASD/Space/Shift when fly camera is active
      const k = e.key === " " ? " " : e.key.toLowerCase();
      if (window.__cameraFlyActive && FLY_GUARD.has(k)) return;
      const note = KEY_MAP[e.key.toLowerCase()];
      if (note === undefined) return;
      if (this._keysHeld.has(e.key.toLowerCase())) return;
      this._keysHeld.add(e.key.toLowerCase());
      e.preventDefault();

      this.notes.set(note, 80);
      this._refresh();
      if (this.onNoteOn) this.onNoteOn(note, 80);
      clearTimeout(this._chordTimer);
      this._chordTimer = setTimeout(() => {
        if (this.noteCount >= 2 && this.onChord)
          this.onChord(this.chordName, this.noteCount, this.velocity);
      }, 50);
    });

    window.addEventListener("keyup", (e) => {
      this._keysHeld.delete(e.key.toLowerCase());
      const kUp = e.key === " " ? " " : e.key.toLowerCase();
      if (window.__cameraFlyActive && FLY_GUARD.has(kUp)) return;
      const note = KEY_MAP[e.key.toLowerCase()];
      if (note === undefined) return;
      this.notes.delete(note);
      this._refresh();
    });
  }

  decay() {
    if (!this.isPlaying) this.velocity *= 0.93;
  }

  simChord(notes) {
    for (const n of notes) this.notes.set(n, 80);
    this._refresh();
    if (this.onNoteOn) this.onNoteOn(notes[0], 80);
    if (this.noteCount >= 2 && this.onChord)
      this.onChord(this.chordName, this.noteCount, 80);
    setTimeout(() => {
      for (const n of notes) this.notes.delete(n);
      this._refresh();
    }, 300);
  }
}
