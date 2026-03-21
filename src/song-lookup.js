let songDB = null;

/** Load the local songs database (cached after first call). */
async function loadDB() {
  if (songDB) return songDB;
  try {
    const res = await fetch("data/songs.json");
    if (!res.ok) return (songDB = []);
    songDB = await res.json();
  } catch {
    songDB = [];
  }
  return songDB;
}

/** Normalize a string for fuzzy matching. */
function norm(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Search the local DB for a match. Returns the entry or null. */
async function searchLocal(query) {
  const db = await loadDB();
  if (!db.length) return null;

  const q = norm(query);

  // Exact title match
  let match = db.find((s) => norm(s.title) === q);
  if (match) return match;

  // "title - artist" or "title artist" match
  match = db.find((s) => norm(s.title + s.artist) === q);
  if (match) return match;

  // Title contains query or query contains title
  match = db.find((s) => q.includes(norm(s.title)) || norm(s.title).includes(q));
  if (match) return match;

  // Partial: any word overlap with title + artist
  const qWords = q.match(/.{2,}/g) || [];
  let best = null;
  let bestScore = 0;
  for (const s of db) {
    const target = norm(s.title + s.artist);
    let score = 0;
    for (const w of qWords) {
      if (target.includes(w)) score += w.length;
    }
    if (score > bestScore && score >= 4) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}

/**
 * Look up a song — checks local 200-song DB first, falls back to LLM API.
 * Returns { title, artist, key, mode, sections, ... } or null.
 */
export async function lookupSong(query) {
  // 1. Try local database first
  const local = await searchLocal(query);
  if (local) {
    return {
      title: local.title,
      artist: local.artist || "",
      year: local.year || null,
      album: local.album || "",
      genre: local.genre || "",
      background: local.background || "",
      key: local.key,
      mode: local.mode || "major",
      sections: local.sections,
      source: "local",
    };
  }

  // 2. Fallback: LLM API
  try {
    const res = await fetch("/api/song-chords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (data.error) return null;
    if (!data.key || !data.sections) return null;

    return {
      title: data.title || query,
      artist: data.artist || "",
      year: data.year || null,
      album: data.album || "",
      genre: data.genre || "",
      background: data.background || "",
      key: data.key,
      mode: data.mode || "major",
      sections: data.sections,
      source: "llm",
    };
  } catch {
    return null;
  }
}
