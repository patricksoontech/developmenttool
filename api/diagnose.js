export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  const key = process.env.OPENAI_API_KEY || "";
  const keyInfo = {
    present: Boolean(key),
    length: key.length,
    prefix: key ? key.slice(0, 4) : "",
  };

  let openaiStatus = null;
  let openaiBody = "";

  try {
    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt: "diagnostic",
        n: 1,
        size: "1024x1024",
        quality: "low",
      }),
    });

    openaiStatus = response.status;
    openaiBody = await response.text();
  } catch (error) {
    openaiBody = String(error);
  }

  res.status(200).json({
    keyInfo,
    openaiStatus,
    openaiBody: openaiBody.slice(0, 600),
  });
}
