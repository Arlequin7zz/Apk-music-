import express from "express";
import cors from "cors";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());

const upload = multer({ storage: multer.memoryStorage() });

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Music recognizer backend running 🚀" });
});

app.post("/recognize", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    const token = process.env.AUDD_API_TOKEN;
    if (!token) {
      return res.status(500).json({ error: "AUDD_API_TOKEN missing" });
    }

    const form = new FormData();
    form.append("api_token", token);
    form.append("return", "apple_music,spotify");
    form.append("file", req.file.buffer, {
      filename: "audio.m4a",
      contentType: req.file.mimetype,
    });

    const response = await axios.post("https://api.audd.io/", form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity,
    });

    // 👇 IMPORTANT : vérifier le résultat
    if (!response.data || !response.data.result) {
      return res.json({ recognized: false });
    }

    const r = response.data.result;

    res.json({
      recognized: true,
      title: r.title || null,
      artist: r.artist || null,
      album: r.album || null,
      release_date: r.release_date || null,
      spotify: r.spotify || null,
      apple_music: r.apple_music || null,
    });

  } catch (err) {
    console.error("Recognition error:", err.message);
    res.status(500).json({ error: "Recognition failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});


