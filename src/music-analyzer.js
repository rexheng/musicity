let Tonal = null;
try {
  Tonal = await import('https://esm.sh/tonal@6.4.3');
  if (!Tonal?.Midi?.midiToNoteName || !Tonal?.Chord?.detect) Tonal = null;
} catch (e) { console.warn('Tonal not loaded — chord names disabled'); }

export { Tonal };

export class MusicAnalyzer {
  constructor() {
    this.notes = new Map();
    this.noteCount = 0;
    this.velocity = 0;
    this.chordName = '';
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
      const bind = inp => { inp.onmidimessage = e => this._handle(e); };
      for (const inp of midi.inputs.values()) bind(inp);
      midi.onstatechange = e => {
        if (e.port.type === 'input' && e.port.state === 'connected') bind(e.port);
      };
      this.midiConnected = midi.inputs.size > 0;
    } catch (e) { console.warn('MIDI error:', e); }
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
    if (!Tonal || this.noteCount < 1) { this.chordName = ''; return; }
    try {
      const sorted = [...this.notes.keys()].sort((a, b) => a - b);
      if (sorted.length === 1) {
        this.chordName = Tonal.Midi.midiToNoteName(sorted[0]);
        return;
      }
      const pcs = [...new Set(sorted.map(n =>
        Tonal.Midi.midiToNoteName(n, { pitchClass: true, sharps: true })
      ))];
      const det = Tonal.Chord.detect(pcs);
      this.chordName = det[0] || pcs.join('-');
    } catch (e) { this.chordName = ''; }
  }

  decay() { if (!this.isPlaying) this.velocity *= 0.93; }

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
