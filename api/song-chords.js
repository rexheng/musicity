const ALLOWED_ORIGINS = [
  "https://musicity.dev",
  "https://www.musicity.dev",
];

function setCors(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

const SYSTEM_PROMPT = `You are a music encyclopedia and chord database. The user will name a song (and optionally an artist).

Return ONLY a JSON object with the song's chord progression AND a brief background. No explanation, no markdown, no code fences — just raw JSON.

Format:
{
  "title": "Song Name",
  "artist": "Artist Name",
  "year": 2009,
  "album": "Album Name",
  "genre": "Pop",
  "background": "2-3 sentence description: what the song is about, why it's notable, any interesting musical or cultural facts.",
  "key": "G",
  "mode": "major",
  "sections": {
    "verse": ["G", "D", "Am", "C"],
    "chorus": ["Em", "C", "G", "D"]
  }
}

Rules:
- Use standard chord names (C, Am, F#m, Bb, Cmaj7, Dm7, etc.)
- Include common sections: verse, chorus, bridge, pre-chorus (only those that exist)
- "key" is the tonic note (e.g. "G", "Bb", "F#")
- "mode" is "major" or "minor"
- "background" should mention what the song is about, its cultural impact, chart performance, or interesting harmonic/production details
- "year" is the release year (number)
- "genre" is the primary genre
- If you don't know the song, return: {"error": "unknown"}
- Return ONLY valid JSON. Nothing else.`;

export default async function handler(req, res) {
  setCors(req, res);

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "POST only" });

  const { query } = req.body;
  if (!query || typeof query !== "string")
    return res.status(400).json({ error: "query required" });
  if (query.length > 200)
    return res.status(400).json({ error: "query too long" });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey)
    return res.status(500).json({ error: "OPENROUTER_API_KEY not set" });

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-3-nano-30b-a3b:free",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: query },
          ],
        }),
      },
    );

    const data = await response.json();
    const raw = (data.choices?.[0]?.message?.content || "").trim();

    // Strip markdown code fences if present
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");

    let result;
    try {
      result = JSON.parse(cleaned);
    } catch {
      return res.json({ error: "parse_failed" });
    }

    if (result.error) return res.json(result);
    if (!result.key || !result.sections)
      return res.json({ error: "parse_failed" });

    return res.json(result);
  } catch {
    return res.json({ error: "parse_failed" });
  }
}
