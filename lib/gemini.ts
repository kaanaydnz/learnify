import { GoogleGenAI, ThinkingLevel, type Schema } from "@google/genai";

export class AIError extends Error {
  constructor(message: string, public status = 500) { super(message); }
}

export async function generateJSON<T>(opts: { system: string; prompt: string; schema: Schema }): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AIError("The server is missing GEMINI_API_KEY. Add it to your environment variables.", 500);
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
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
    console.error("Gemini error:", msg);
    if (/429|quota|rate/i.test(msg)) throw new AIError("The AI service is busy or the quota was reached. Please try again shortly.", 429);
    if (/API key|401|403|permission/i.test(msg)) throw new AIError("The Gemini API key was rejected. Check GEMINI_API_KEY.", 502);
    if (/404|not found|model/i.test(msg)) throw new AIError("The configured Gemini model is unavailable. Set GEMINI_MODEL to a supported model.", 502);
    throw new AIError("The AI service failed to respond. Please try again.", 502);
  }
  if (!raw) throw new AIError("The AI returned an empty response. Please try again.", 502);
  try {
    return JSON.parse(raw.replace(/^```json\s*|\s*```$/g, "")) as T;
  } catch {
    throw new AIError("The AI returned an unreadable response. Please try again.", 502);
  }
}
