/**
 * Fetch chord progression for a song via the LLM API.
 * Returns { title, artist, key, mode, sections } or null on failure.
 */
export async function lookupSong(query) {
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
    };
  } catch {
    return null;
  }
}
