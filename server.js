require("dotenv").config();

const express = require("express");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.static(path.join(__dirname)));

app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required." });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({
      error: "Server is missing GROQ_API_KEY. Add it to your .env file.",
    });
  }

  try {
    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are Maverick AI, a helpful and friendly assistant.",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      return res.status(500).json({
        error: "Groq returned an empty response. Please try again.",
      });
    }

    res.json({ reply });
  } catch (error) {
    console.error("Groq API error:", error.message);

    let errorMessage = "Something went wrong talking to Groq. Please try again.";

    if (error.status === 401) {
      errorMessage =
        "Invalid Groq API key. Check that GROQ_API_KEY in your .env file is correct.";
    } else if (error.status === 429) {
      errorMessage =
        "Groq rate limit reached. Wait a moment and try again.";
    } else if (error.message) {
      errorMessage = `Groq error: ${error.message}`;
    }

    res.status(500).json({ error: errorMessage });
  }
});

app.listen(PORT, () => {
  console.log(`Maverick AI server running at http://localhost:${PORT}`);
});
