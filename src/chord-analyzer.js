import { TheoryEngine, PROGRESSIONS } from "./theory-engine.js";

/**
 * Analyze a song's chord sections — returns Roman numerals, matched progressions, stats.
 *
 * @param {{ key: string, mode: string, sections: Record<string, string[]> }} song
 * @returns {{ key: string, sections: Record<string, { chords: string[], numerals: string[] }>, progressions: string[], uniqueChords: number }}
 */
export function analyzeSong({ key, mode, sections }) {
  const engine = new TheoryEngine();
  const keyLabel = `${key} ${mode}`;

  const analyzed = {};
  const allChords = new Set();
  const allProgressions = new Set();

  for (const [section, chords] of Object.entries(sections)) {
    const numerals = chords.map((ch) => {
      allChords.add(ch);
      return engine.analyzeChordInKey(ch, key, mode) || "?";
    });

    analyzed[section] = { chords, numerals };

    // Check for progression matches within this section's numerals
    for (const prog of PROGRESSIONS) {
      const len = prog.numerals.length;
      for (let i = 0; i <= numerals.length - len; i++) {
        const slice = numerals.slice(i, i + len);
        if (slice.every((n, j) => n === prog.numerals[j])) {
          allProgressions.add(prog.name);
        }
      }
    }
  }

  return {
    key: keyLabel,
    sections: analyzed,
    progressions: [...allProgressions],
    uniqueChords: allChords.size,
  };
}
