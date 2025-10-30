import express from "express";
import cors from "cors";
import fetch from "node-fetch";  // for Groq + Tavily API calls
import dotenv from "dotenv";

dotenv.config();

/*
  ---------------------------------------
  ✅ Server + Middleware Configurations
  ---------------------------------------
*/
const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));

// REQUIRED TO WORK ON RENDER
const PORT = process.env.PORT || 8080;

// Environment variables
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const TAVILY_API_KEY = process.env.TAVILY_API_KEY; // optional for internet answers

/*
  ---------------------------------------
  ✅ Helper: Web Search (TAVILY)
  ---------------------------------------
*/
async function webSearch(query) {
  if (!TAVILY_API_KEY) return null;

  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${TAVILY_API_KEY}` },
      body: JSON.stringify({
        query,
        search_depth: "advanced",
        max_results: 4
      })
    });

    const data = await res.json();
    return data.results || null;
  } catch (err) {
    console.log("Search error:", err);
    return null;
  }
}

/*
  ---------------------------------------
  ✅ Chat using Groq Llama 3.3 70B
  ---------------------------------------
*/
async function chatWithGroq(prompt) {
  if (!GROQ_API_KEY) throw new Error("GROQ_API_KEY missing");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "Uri Mbaza AI, umufasha uvuga neza Ikinyarwanda, wubaha n'uwubaza, utanga ibisubizo bifite isuku kandi bitababaje. \
             Ukoresha amagambo yoroshye, kandi uha ibisubizo bifite imiterere, biteye ku buryo bwa ChatGPT."
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.4
    })
  });

  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "Natekereje ariko sinabonye igisubizo gihagije.";
}

/*
  ---------------------------------------
  ✅ ROUTES
  ---------------------------------------
*/

// health-check
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    provider: GROQ_API_KEY ? "groq" : "none",
    model: "llama-3.3-70b-versatile",
    msg: "Mbaza backend running"
  });
});

// main chat
app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) return res.status(400).json({ error: "No message received" });

    // optional: web search first
    let webResults = await webSearch(userMessage);

    const contextFromWeb = webResults
      ? webResults.map((r) => `- ${r.title}: ${r.snippet}`).join("\n")
      : "";

    const finalPrompt = `
Ubusanzwe, fata iki kibazo uvuge mu Kinyarwanda cyiza kandi usobanura neza.

ICYIFUZO CY'UMUKILIYA:
${userMessage}

AMAKURU YO MU ISAKAZABUMENYI (Search results):
${contextFromWeb || "Nta makuru abonetse kuri interineti."}

SOBORE IGISUBIZO GITANGA:
✅ Ibisobanuro by'indwara cyangwa ikibazo (bitonze)
✅ Ibimenyetso bikomeye
✅ Igihe wakwitabaza muganga
✅ Icyo wakora ubu (mu by'ibanze)
✅ Nta gusebya cyangwa gutanga inama z'ubutabazi butemewe

Tangira igisubizo mu buryo bwiza kandi mu Kinyarwanda cyuzuye.
    `;

    const aiResponse = await chatWithGroq(finalPrompt);

    res.json({
      ok: true,
      reply: aiResponse
    });
  } catch (err) {
    console.log("Chat error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  ---------------------------------------
  ✅ Start Server
  ---------------------------------------
*/
app.listen(PORT, () => {
  console.log(`[server] ✅ Mbaza AI backend running on port ${PORT}`);
  console.log(`[server] 🌍 Provider: ${GROQ_API_KEY ? "Groq OK" : "Missing Groq API KEY"}`);
});
