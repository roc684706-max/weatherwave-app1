const express = require("express");
const fetch = require("node-fetch");
require("dotenv").config();

const app = express();
app.use(express.json());

const MODELSLAB_KEY = process.env.MODELSLAB_API_KEY;
const PORT = process.env.PORT || 3000;

app.post("/api/generate", async (req, res) => {
  const { prompt, paid } = req.body;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "A prompt is required." });
  }

  try {
    const response = await fetch("https://modelslab.com/api/v6/video/text2video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: MODELSLAB_KEY,
        prompt: prompt,
        model_id: "wan2.6-flash-i2v",
        watermark: !paid,
      }),
    });

    const data = await response.json();

    if (data.status === "error") {
      return res.status(502).json({ error: data.message || "Generation failed upstream." });
    }

    return res.json({ result: data });
  } catch (err) {
    console.error("Generation error:", err);
    return res.status(500).json({ error: "Something went wrong generating the video." });
  }
});

app.get("/", (req, res) => {
  res.send("Video generation backend is running.");
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
