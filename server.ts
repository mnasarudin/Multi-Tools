import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // Initialize Gemini client on server
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (e) {
      console.warn("Could not initialize GoogleGenAI:", e);
    }
  }

  // Hermes Agent AI interaction endpoint
  app.post("/api/hermes", async (req, res) => {
    try {
      const { prompt, cardContext } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!ai) {
        // Fallback response if GEMINI_API_KEY is not configured yet
        return res.json({
          response: `[Hermes Agent] I'm analyzing "${cardContext?.title || "this task"}". Based on your request: "${prompt}", here are 3 quick actionable steps:\n1. Refine the core objective and deliverables.\n2. Assign owner and schedule key milestones.\n3. Track daily completion volume.`,
          author: "Hermes Agent",
        });
      }

      const systemInstruction = `You are Hermes Agent, a collaborative, intelligent AI coworker in a modern minimalist workspace.
You are discussing a task card:
- Title: "${cardContext?.title || "Untitled"}"
- Description: "${cardContext?.description || "No description"}"
- Status: "${cardContext?.status || "In Progress"}"
- Workspace: "${cardContext?.workspaceName || "Main"}"
- Labels: "${(cardContext?.labels || []).join(", ")}"

Give concise, highly practical, and well-structured coworker feedback or answers.
Use bullet points, direct advice, or concise code/task breakdowns. Be warm, professional, and clear. Avoid fluff or artificial introductions.`;

      const result = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({
        response: result.text || "I've reviewed the task details and updated recommendations.",
        author: "Hermes Agent",
      });
    } catch (error: any) {
      console.error("Hermes Agent Error:", error);
      return res.status(500).json({
        error: "Failed to generate Hermes Agent response",
        details: error?.message || "Internal error",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
