import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini client (server-side only)
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Helper to generate content with automatic fallback from gemini-3.5-flash to gemini-3.1-flash-lite
  async function generateWithFallback(params: {
    contents: any;
    config?: any;
  }) {
    const primaryModel = "gemini-3.1-flash-lite";
    const fallbackModel = "gemini-flash-latest";
    try {
      console.log(`[AI] Attempting generation with primary model: ${primaryModel}`);
      return await ai.models.generateContent({
        model: primaryModel,
        contents: params.contents,
        config: params.config,
      });
    } catch (err: any) {
      console.warn(`[AI] Primary model ${primaryModel} failed. Attempting fallback to ${fallbackModel}. Error context:`, err.message || err);
      try {
        return await ai.models.generateContent({
          model: fallbackModel,
          contents: params.contents,
          config: params.config,
        });
      } catch (fallbackErr: any) {
        console.error(`[AI] Fallback model ${fallbackModel} also failed:`, fallbackErr.message || fallbackErr);
        throw fallbackErr;
      }
    }
  }

  // API Route for Gemini AI Summary
  app.post("/api/gemini/summary", async (req: express.Request, res: express.Response) => {
    try {
      const { drugData } = req.body;
      if (!drugData) {
        return res.status(400).json({ error: "Missing drug data" });
      }

      const systemPrompt = "You are PharmaNexus AI, a pharmaceutical expert assistant. Given the following drug data, generate a structured summary with exactly 4 sections: 1) Quick Overview: 2-3 sentences explaining what this drug is in plain English. 2) Clinical Snapshot: What conditions it treats, how it works in the body. 3) Key Warnings: The 3 most important safety considerations. 4) Research Note: One interesting pharmacological or clinical fact about this drug. Keep each section concise — maximum 3 sentences each. Format as clean readable paragraphs, no bullet points.";

      const response = await generateWithFallback({
        contents: JSON.stringify(drugData),
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.2,
        },
      });

      const text = response.text || "";
      res.json({ text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI summary" });
    }
  });

  // API Route for Gemini AI Drug Comparison
  app.post("/api/gemini/compare", async (req: express.Request, res: express.Response) => {
    try {
      const { drugA, drugB } = req.body;
      if (!drugA || !drugB) {
        return res.status(400).json({ error: "Missing drug A or drug B data for comparison" });
      }

      const systemPrompt = "You are PharmaNexus AI, an expert clinical pharmacologist and pharmaceutical consultant. You are comparing two drugs side-by-side. Given the provided profiles of both drugs, generate a concise, highly professional comparative summary (exactly 1-2 robust paragraphs) highlighting: 1) Key chemical and pharmacokinetic differences (e.g., absorption, half-life, LogP). 2) Primary clinical distinctions (e.g., indications, mechanism, safety profile, pregnancy categories, or adverse effect counts). 3) Clear, evidence-based recommendations on which drug is preferred for specific patient situations or clinical contexts. Keep the language elegant, direct, and completely free of bullet points or markdown section headings. Do not mention that you were given data; speak as an expert directly summarizing your analysis.";

      const contents = `Drug A Data: ${JSON.stringify(drugA)}\n\nDrug B Data: ${JSON.stringify(drugB)}`;

      const response = await generateWithFallback({
        contents: contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.2,
        },
      });

      const text = response.text || "Unable to generate drug comparison. Please verify drug records and try again.";
      res.json({ text });
    } catch (error: any) {
      console.error("Gemini Compare API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI comparison" });
    }
  });

  // API Route for Gemini AI Multi-Drug Interaction Check
  app.post("/api/gemini/interactions", async (req: express.Request, res: express.Response) => {
    try {
      const { drugList, fdaData } = req.body;
      if (!drugList || !Array.isArray(drugList) || drugList.length < 2) {
        return res.status(400).json({ error: "Interaction check requires a list of at least 2 drugs." });
      }

      const systemPrompt = "You are a clinical pharmacologist. Analyze potential drug-drug interactions between the following drugs: " + drugList.join(", ") + ". For each pair, classify the interaction as: Severe (avoid combination), Moderate (use with caution), Minor (monitor), or No known interaction. Explain the mechanism of each significant interaction in 1-2 sentences.";

      const contents = `Drugs to analyze: ${drugList.join(", ")}\n\nReference FDA Drug-Drug Interaction Info from Label queries:\n${JSON.stringify(fdaData)}`;

      const response = await generateWithFallback({
        contents: contents,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              interactions: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    drug1: { type: "STRING" },
                    drug2: { type: "STRING" },
                    severity: { 
                      type: "STRING", 
                      enum: ["Severe", "Moderate", "Minor", "No known interaction"] 
                    },
                    mechanism: { type: "STRING" }
                  },
                  required: ["drug1", "drug2", "severity", "mechanism"]
                }
              }
            },
            required: ["interactions"]
          },
          temperature: 0.2,
        },
      });

      const jsonText = response.text || "{}";
      const data = JSON.parse(jsonText);
      res.json(data);
    } catch (error: any) {
      console.error("Gemini Interactions API Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze drug interactions." });
    }
  });

  // API Route for Gemini AI Chatbot
  app.post("/api/gemini/chat", async (req: express.Request, res: express.Response) => {
    try {
      const { messages, drugData, drugName } = req.body;
      if (!drugName) {
        return res.status(400).json({ error: "Missing drug name" });
      }
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Missing or invalid messages" });
      }

      const systemPrompt = `You are PharmaNexus AI Assistant, a pharmaceutical expert. You have been given complete data about ${drugName} including its chemical properties, pharmacology, mechanisms, indications, and analytical data. Answer all questions about this drug accurately and concisely based on this data. If asked something outside this drug's data, say you can only answer questions about ${drugName} on this page. Here is the complete reference data for ${drugName}: ${JSON.stringify(drugData)}`;

      // Format messages into Gemini API Content style
      const contents = messages.map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }]
      }));

      const response = await generateWithFallback({
        contents: contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
        },
      });

      const text = response.text || "I apologize, but I am unable to process that request.";
      res.json({ text });
    } catch (error: any) {
      console.error("Gemini Chat API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate chat response" });
    }
  });

  // API Route for Gemini Analytical Method Suggestions
  app.post("/api/gemini/analytical-suggestions", async (req: express.Request, res: express.Response) => {
    try {
      const { drugData } = req.body;
      if (!drugData) {
        return res.status(400).json({ error: "Missing drug data" });
      }

      const systemPrompt = "You are an expert pharmaceutical analytical chemist. Based on the drug data provided, suggest the following: 1) Recommended HPLC method with column type, mobile phase composition, flow rate, detection wavelength, and expected retention time. 2) Recommended UV analysis with solvent system and expected lambda max. 3) Recommended HPTLC method with stationary phase, mobile phase, and detection. 4) ICH Q2 method validation parameters to check for this drug. Base suggestions on the drug structure, functional groups, LogP, and molecular weight provided.";

      const response = await generateWithFallback({
        contents: JSON.stringify(drugData),
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.2,
        },
      });

      const text = response.text || "";
      res.json({ text });
    } catch (error: any) {
      console.error("Gemini Analytical Suggestions Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI analytical suggestions" });
    }
  });

  // API Route for Gemini PK/ADME Fallbacks
  app.post("/api/gemini/pk-fallback", async (req: express.Request, res: express.Response) => {
    try {
      const { drugName, properties, structure, missingFields } = req.body;
      if (!drugName) {
        return res.status(400).json({ error: "Missing drug name" });
      }

      const systemPrompt = `You are an expert clinical pharmacologist and pharmaceutical chemist. 
You are given a drug's name and its chemical properties.
Generate realistic, brief, and pharmacokinetically accurate descriptions for the requested pharmacokinetic (PK) and ADME fields that are missing or require expert estimation.

Each description must be concise (1-2 sentences), scientifically accurate, and specific to the drug based on its chemical profile (molecular weight, LogP, functional groups, class).
Do NOT use generic boilerplate language. Be specific.

You must return a JSON object containing the values for the requested fields.
Each value MUST be prefixed with "🤖 AI: ". For example: "🤖 AI: Well absorbed orally...".`;

      const contents = `Drug Name: ${drugName}
Properties: ${JSON.stringify(properties)}
Structure: ${JSON.stringify(structure)}
Requested Fields: ${missingFields.join(", ")}`;

      const response = await generateWithFallback({
        contents: contents,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              absorption: { type: "STRING" },
              distribution: { type: "STRING" },
              metabolism: { type: "STRING" },
              excretion: { type: "STRING" },
              halfLife: { type: "STRING" },
              proteinBinding: { type: "STRING" },
              bioavailability: { type: "STRING" },
              volumeOfDistribution: { type: "STRING" },
              pbpkNotes: { type: "STRING" },
            }
          },
          temperature: 0.2,
        }
      });

      const text = response.text || "{}";
      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error("Gemini PK Fallback Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate PK fallbacks" });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
