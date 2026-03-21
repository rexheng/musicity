import { Tonal } from './music-analyzer.js';

// ═══════════════════════════════════════════════════════════════
// Named progressions — sorted longest-first for greedy matching
// ═══════════════════════════════════════════════════════════════
export const PROGRESSIONS = [
  { numerals: ['I','V','vi','IV'],       name: 'The Pop Progression',       desc: 'The backbone of modern pop music' },
  { numerals: ['vi','IV','I','V'],       name: 'The Sensitive Progression',  desc: 'Emotional and reflective' },
  { numerals: ['I','vi','IV','V'],       name: 'The 50s Progression',       desc: 'Classic doo-wop nostalgia' },
  { numerals: ['I','IV','vi','V'],       name: 'The Axis Progression',      desc: 'Runs the modern music world' },
  { numerals: ['I','IV','I','V'],        name: '12-Bar Blues (short)',       desc: 'Simplified blues foundation' },
  { numerals: ['ii','V','I','vi'],       name: 'The Jazz Turnaround',       desc: 'Sophisticated harmonic cycle' },
  { numerals: ['V','I'],                 name: 'Authentic Cadence',         desc: 'The strongest resolution in harmony', tier: 'cadence' },
  { numerals: ['IV','I'],                name: 'Plagal Cadence',            desc: 'The Amen cadence — sacred and warm', tier: 'cadence' },
  { numerals: ['i','iv'],                name: 'Minor to Subdominant',      desc: 'Dark, brooding minor motion', tier: 'cadence' },
  { numerals: ['IV','V'],                name: 'Plagal Motion',             desc: 'Bright upward lift', tier: 'cadence' },
  { numerals: ['bII','I'],               name: 'Neapolitan Resolution',     desc: 'Exotic chromatic resolution', tier: 'cadence' },
  { numerals: ['bVII','I'],              name: 'Backdoor Resolution',       desc: 'Unexpected but satisfying arrival', tier: 'cadence' },
];

// ═══════════════════════════════════════════════════════════════
// TheoryEngine — key detection, roman numeral analysis,
//                progression/cadence detection, discovery tracking
// ═══════════════════════════════════════════════════════════════
export class TheoryEngine {
  constructor() {
    this.fixedKey = null;       // { tonic, mode } or null for auto-detect
    this.currentKey = null;     // { tonic, mode } — auto-detected or fixed
    this.recentNumerals = [];   // rolling window of roman numerals
    this.discoveries = new Set();
    this.lastDiscovery = null;  // { name, desc, isNew } — set each addChord call
    this.lastNumeral = '';      // last roman numeral for HUD display
    this.lastProgressionName = ''; // last detected progression name
    this._recentChords = [];    // rolling window of raw chord names for key detection
  }

  /** Lock key to a specific tonic+mode. Pass null to unlock (auto-detect). */
  setKey(tonic, mode) {
    if (!tonic) {
      this.fixedKey = null;
      this.currentKey = null;
      this._recentChords = [];
      this.recentNumerals = [];
      return;
    }
    this.fixedKey = { tonic, mode: mode || 'major' };
    this.currentKey = { ...this.fixedKey };
    this.recentNumerals = [];
  }

  /** Process a new chord — detect key, analyse numeral, detect progressions */
  addChord(chordName) {
    if (!chordName || !Tonal) return;

    this.lastDiscovery = null;
    this.lastProgressionName = '';

    // Auto-detect key if not fixed
    if (!this.fixedKey) {
      this._recentChords.push(chordName);
      if (this._recentChords.length > 8) this._recentChords.shift();
      this._detectKey();
    }

    if (!this.currentKey) return;

    const numeral = this._analyzeChord(chordName);
    if (!numeral) return;

    this.lastNumeral = numeral;
    this.recentNumerals.push(numeral);
    if (this.recentNumerals.length > 8) this.recentNumerals.shift();

    this._detectProgression();
  }

  // ── Key detection ──────────────────────────────────────────
  _detectKey() {
    if (this._recentChords.length < 2) return;

    const roots = [];
    for (const name of this._recentChords) {
      const parsed = this._parseChordName(name);
      if (parsed) roots.push(parsed.root);
    }
    if (roots.length < 2) return;

    // Score each possible key by how many chord roots are diatonic
    let bestKey = null;
    let bestScore = -1;

    const tonics = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
    const modes = ['major', 'minor'];

    for (const tonic of tonics) {
      for (const mode of modes) {
        const scale = this._getScaleNotes(tonic, mode);
        if (!scale) continue;
        let score = 0;
        for (const r of roots) {
          if (scale.includes(this._enharmonic(r))) score++;
        }
        if (score > bestScore) {
          bestScore = score;
          bestKey = { tonic, mode };
        }
      }
    }

    if (bestKey && bestScore >= Math.ceil(roots.length * 0.6)) {
      this.currentKey = bestKey;
    }
  }

  // ── Chord → Roman numeral ─────────────────────────────────
  _analyzeChord(chordName) {
    const parsed = this._parseChordName(chordName);
    if (!parsed || !this.currentKey) return null;

    const { root, quality } = parsed;
    const scale = this._getScaleNotes(this.currentKey.tonic, this.currentKey.mode);
    if (!scale) return null;

    const rootNorm = this._enharmonic(root);
    let degree = scale.indexOf(rootNorm);

    // Check for non-diatonic (chromatic) numerals
    if (degree === -1) {
      // Try bII (Neapolitan)
      const bII = this._transposeUp(scale[0], 1);
      if (this._enharmonic(root) === this._enharmonic(bII)) {
        return quality === 'minor' ? 'bii' : 'bII';
      }
      // Try bVII (Backdoor)
      const bVII = this._transposeUp(scale[0], 10);
      if (this._enharmonic(root) === this._enharmonic(bVII)) {
        return quality === 'minor' ? 'bvii' : 'bVII';
      }
      return null;
    }

    const majorNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    const base = majorNumerals[degree];
    return quality === 'minor' ? base.toLowerCase() : base;
  }

  // ── Progression detection (greedy longest-first) ──────────
  _detectProgression() {
    const nums = this.recentNumerals;
    if (nums.length < 2) return;

    // Check tritone substitution special case: bII → I with dominant quality
    if (nums.length >= 2) {
      const last2 = nums.slice(-2);
      if (last2[0] === 'bII' && last2[1] === 'I') {
        this._recordDiscovery('Tritone Substitution',
          'The jazz player\'s secret weapon — dominant replaced by its tritone', 'cadence');
        if (this.lastProgressionName) return;
        this.lastProgressionName = 'Tritone Substitution';
        return;
      }
    }

    // Greedy match — longest progressions first (PROGRESSIONS is already sorted)
    for (const prog of PROGRESSIONS) {
      const len = prog.numerals.length;
      if (nums.length < len) continue;
      const tail = nums.slice(-len);
      if (tail.every((n, i) => n === prog.numerals[i])) {
        this.lastProgressionName = prog.name;
        this._recordDiscovery(prog.name, prog.desc, prog.tier || 'progression');
        return;
      }
    }
  }

  // ── Discovery tracking ────────────────────────────────────
  _recordDiscovery(name, desc, tier) {
    const isNew = !this.discoveries.has(name);
    if (isNew) this.discoveries.add(name);
    this.lastDiscovery = { name, desc, isNew, tier };
  }

  // ── Public analysis (no side effects) ────────────────────
  /** Returns the Roman numeral for a chord in the current (or given) key, without mutating state. */
  analyzeChordInKey(chordName, tonic, mode) {
    const saved = this.currentKey;
    this.currentKey = { tonic, mode: mode || 'major' };
    const numeral = this._analyzeChord(chordName);
    this.currentKey = saved;
    return numeral;
  }

  // ── Helpers ───────────────────────────────────────────────
  _parseChordName(name) {
    if (!Tonal) return null;
    try {
      // Use Tonal to get chord info
      const info = Tonal.Chord.get(name);
      if (info && info.tonic) {
        const quality = info.quality === 'Minor' || info.quality === 'Diminished' ? 'minor' : 'major';
        return { root: info.tonic, quality };
      }
      // Fallback: extract root manually
      const match = name.match(/^([A-G][#b]?)(.*)/);
      if (!match) return null;
      const root = match[1];
      const q = match[2];
      const isMinor = /^m(?!aj)/i.test(q) || q.includes('dim');
      return { root, quality: isMinor ? 'minor' : 'major' };
    } catch {
      return null;
    }
  }

  _getScaleNotes(tonic, mode) {
    if (!Tonal) return null;
    try {
      const scaleName = mode === 'minor' ? `${tonic} natural minor` : `${tonic} major`;
      const s = Tonal.Scale.get(scaleName);
      if (s && s.notes && s.notes.length >= 7) {
        return s.notes.map(n => this._enharmonic(n));
      }
    } catch { /* fall through */ }

    // Fallback: compute manually
    const semitones = mode === 'minor' ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
    const base = this._noteToSemitone(tonic);
    if (base === -1) return null;
    const chromatic = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
    return semitones.map(s => chromatic[(base + s) % 12]);
  }

  _enharmonic(note) {
    const map = { 'Db':'C#', 'D#':'Eb', 'Fb':'E', 'E#':'F', 'Gb':'F#', 'G#':'Ab', 'A#':'Bb', 'Cb':'B', 'B#':'C' };
    return map[note] || note;
  }

  _noteToSemitone(note) {
    const map = { 'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11 };
    return map[note] ?? -1;
  }

  _transposeUp(note, semitones) {
    const base = this._noteToSemitone(note);
    if (base === -1) return note;
    const chromatic = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
    return chromatic[(base + semitones) % 12];
  }
}
