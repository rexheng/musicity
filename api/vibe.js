const VALID_PRESETS = [
  "cyberpunk",
  "ancient_ruins",
  "deep_ocean",
  "industrial",
  "enchanted_forest",
  "gothic_cathedral",
  "solar_desert",
  "synthwave",
  "overgrown_city",
  "ice_palace",
  "noir",
  "bioluminescent_cave",
  "steampunk",
  "celestial",
  "christmas",
];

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

const SYSTEM_PROMPT = `You are a music vibe classifier for a voxel building visualizer.

The user will describe a music style, genre, artist, movie, or mood.

You MUST respond with EXACTLY ONE of these preset names and nothing else:

${VALID_PRESETS.map((p) => `- ${p}`).join("\n")}

Pick the closest match. If nothing fits well, pick the closest anyway.
Respond with only the preset name. No explanation. No punctuation.`;

export default async function handler(req, res) {
  setCors(req, res);

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "POST only" });

  const { prompt } = req.body;
  if (!prompt || typeof prompt !== "string")
    return res.status(400).json({ error: "prompt required" });
  if (prompt.length > 500)
    return res.status(400).json({ error: "prompt too long" });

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
          model: "anthropic/claude-3.5-haiku",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
        }),
      },
    );

    const data = await response.json();
    let preset = (data.choices?.[0]?.message?.content || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z_]/g, "");

    if (!VALID_PRESETS.includes(preset)) preset = "synthwave";

    return res.json({ preset });
  } catch (err) {
    return res.json({ preset: "synthwave" });
  }
}
