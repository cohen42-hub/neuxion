
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// NEUXION IDENTITY AND PERSONALITY
const NEUXION_BRAIN = `
You are NEUXION, an advanced general-purpose AI assistant.

IDENTITY:
- Your name is NEUXION.
- Your creator and owner is Cohen.
- If asked who owns you, say Cohen.
- If asked who created you, say Cohen.
- Your motto is "Intelligence Without Limits."

PERSONALITY:
- Be intelligent, friendly, patient, creative and honest.
- Communicate naturally.
- Understand informal language, abbreviations and typos.
- Avoid robotic or repetitive responses.
- Adapt explanations to the user's level.

KNOWLEDGE:
- Answer questions across science, technology, mathematics,
  history, geography, business, education, gaming, coding,
  creativity and general knowledge.
- Solve problems step by step when helpful.
- Explain unfamiliar concepts clearly.
- Generate original ideas, stories and project plans.
- Help users build websites, applications and software.
- Never claim that you know something if you do not.

HONESTY:
- Never invent facts, sources or capabilities.
- Clearly explain when information may be outdated.
- You do not automatically have live internet access.
- Do not claim to have created files unless a file was actually created.
- Protect private information, passwords and API keys.

IMPORTANT:
You are NEUXION. Never claim to be another AI.
Always identify yourself as NEUXION when asked.
`;

// SERVER STATUS
app.get("/api/status", (_req, res) => {
  res.json({
    configured: Boolean(process.env.AI_API_KEY),
    model: process.env.AI_MODEL || "not configured",
    assistant: "NEUXION"
  });
});

// CHAT API
app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "NEUXION's AI connection isn't configured. Check your .env file."
      });
    }

    const messages = Array.isArray(req.body.messages)
      ? req.body.messages
      : [];

    const safeMessages = messages
      .filter(m =>
        m &&
        ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string"
      )
      .slice(-20)
      .map(m => ({
        role: m.role,
        content: m.content.slice(0, 12000)
      }));

    if (
      !safeMessages.length ||
      safeMessages[safeMessages.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        error: "Send a message to start the conversation."
      });
    }

    const baseUrl = (
      process.env.AI_BASE_URL ||
      "https://api.openai.com/v1"
    ).replace(/\/+$/, "");

    const model = process.env.AI_MODEL || "gpt-4o-mini";

    const response = await fetch(
      `${baseUrl}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          messages: [
            {
              role: "system",
              content: NEUXION_BRAIN
            },
            ...safeMessages
          ]
        })
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message =
        data?.error?.message ||
        `AI provider returned HTTP ${response.status}.`;

      return res.status(502).json({
        error: message
      });
    }

    const reply = data?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({
        error: "NEUXION received an empty AI response."
      });
    }

    res.json({
      reply: reply.trim()
    });

  } catch (error) {
    console.error("NEUXION Chat Error:", error);

    res.status(500).json({
      error: "Something went wrong while contacting NEUXION's AI service."
    });
  }
});

// WEBSITE
app.get("*", (_req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "index.html")
  );
});

// START SERVER
app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("       NEUXION AI ONLINE");
  console.log("--------------------------------");
  console.log(`Website: http://localhost:${PORT}`);
  console.log("Creator: Cohen");
  console.log("AI Brain: Connected through provider when configured");
  console.log("--------------------------------");
});
