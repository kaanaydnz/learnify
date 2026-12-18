import { GoogleGenAI, ThinkingLevel, type Schema } from "@google/genai";

export class AIError extends Error {
  constructor(message: string, public status = 500, public code = "ai_failed") { super(message); }
}

export async function generateJSON<T>(opts: { system: string; prompt: string; schema: Schema }): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AIError("The server is missing GEMINI_API_KEY. Add it to your environment variables.", 500, "missing_key");
  const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
  const ai = new GoogleGenAI({ apiKey });

  let raw: string | undefined;
  try {
    const res = await ai.models.generateContent({
      model,
      contents: opts.prompt,
      config: {
        systemInstruction: opts.system,
        responseMimeType: "application/json",
        responseSchema: opts.schema,
        temperature: 0.7,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    raw = res.text;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = (e as { status?: number }).status;
    console.error("Gemini error:", status, msg);
    if (status === 429) throw new AIError("The AI service is busy or the quota was reached. Please try again shortly.", 429, "quota");
    if (status === 401 || status === 403) throw new AIError("The Gemini API key was rejected. Check GEMINI_API_KEY.", 502, "bad_key");
    if (status === 404) throw new AIError("The configured Gemini model is unavailable. Set GEMINI_MODEL to a supported model.", 502, "model");
    if (status === 503) throw new AIError("Gemini is overloaded right now. Please try again in a minute.", 503, "overloaded");
    throw new AIError("The AI service failed to respond. Please try again.", 502, "ai_failed");
  }
  if (!raw) throw new AIError("The AI returned an empty response. Please try again.", 502, "empty");
  try {
    return JSON.parse(raw.replace(/^```json\s*|\s*```$/g, "")) as T;
  } catch {
    throw new AIError("The AI returned an unreadable response. Please try again.", 502, "bad_response");
  }
}
