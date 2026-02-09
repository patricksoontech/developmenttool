export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const prompt = (body.prompt || "").trim();
  const n = 3;
  const size = body.size || "1024x1024";
  const quality = body.quality || "high";

  if (!prompt) {
    res.status(400).json({ error: "Prompt required" });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    res.status(500).json({ error: "Server missing OPENAI_API_KEY" });
    return;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt,
        n,
        size,
        quality,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({
        error: "Image generation failed",
        details: errorText || "Unknown error",
      });
      return;
    }

    const data = await response.json();
    const images = (data.data || [])
      .map((item) => item.b64_json)
      .filter(Boolean)
      .map((b64) => `data:image/png;base64,${b64}`);

    res.status(200).json({ images });
  } catch (error) {
    res.status(500).json({ error: "Unexpected error", details: String(error) });
  }
}
