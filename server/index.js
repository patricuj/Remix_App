import dotenv from "dotenv";
dotenv.config({ path: new URL("./.env", import.meta.url).pathname });

import express from "express";
import cors from "cors";

console.log("Has GEMINI_API_KEY:", Boolean(process.env.GEMINI_API_KEY));
console.log("Key prefix:", process.env.GEMINI_API_KEY?.slice(0, 6));


const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/plan", async (req, res) => {
  try {
    const { city, country, days, sections } = req.body;

    if (!city || !days) {
      return res.status(400).json({ error: "Missing city/days" });
    }

    const prompt = `
Du er en reiseplanlegger. Lag en reiseplan på norsk (bokmål).
By: ${city}${country ? `, ${country}` : ""}
Antall dager: ${days}

Bruk disse forslagene fra Wikivoyage:
SEE: ${(sections?.see ?? []).slice(0, 8).join(" | ")}
DO: ${(sections?.do ?? []).slice(0, 8).join(" | ")}
EAT: ${(sections?.eat ?? []).slice(0, 8).join(" | ")}
SLEEP: ${(sections?.sleep ?? []).slice(0, 8).join(" | ")}

Returner KUN JSON:
{
  "plan": [
    { "day": 1, "title": "…", "morning": "…", "afternoon": "…", "evening": "…" }
  ]
}
Ingen ekstra tekst.
`;

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    const data = await resp.json();

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(500).json({ error: "No text from model", raw: data });
    }

    // Modellen skal returnere JSON-tekst som vi parser:
    function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  const slice = text.slice(start, end + 1);
  return slice;
}

const jsonText = extractJson(text);
if (!jsonText) {
  return res.status(500).json({ error: "Model did not return JSON", text });
}

let json;
try {
  json = JSON.parse(jsonText);
} catch (e) {
  return res.status(500).json({ error: "Invalid JSON from model", jsonText });
}

return res.json(json);

  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
});

app.listen(5050, () => console.log("Server running on http://localhost:5050"));
