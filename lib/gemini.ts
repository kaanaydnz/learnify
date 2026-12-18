import { GoogleGenAI, ThinkingLevel, type Content, type Schema } from "@google/genai";

export class AIError extends Error {
  constructor(message: string, public status = 500, public code = "ai_failed") { super(message); }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Temporary conditions worth retrying (overload, rate limit, transient server errors).
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const ATTEMPTS_PER_MODEL = 3;
const ATTEMPT_TIMEOUT_MS = 25_000; // per request to Gemini
const TOTAL_BUDGET_MS = 50_000;    // stay under the route's maxDuration (60s)

function statusOf(e: unknown): number | undefined {
  return (e as { status?: number }).status;
}

function toAIError(e: unknown): AIError {
  const status = statusOf(e);
  if (status === 429) return new AIError("The AI service is busy or the quota was reached. Please try again shortly.", 429, "quota");
  if (status === 401 || status === 403) return new AIError("The Gemini API key was rejected. Check GEMINI_API_KEY.", 502, "bad_key");
  if (status === 404) return new AIError("The configured Gemini model is unavailable. Set GEMINI_MODEL to a supported model.", 502, "model");
  if (status === 503) return new AIError("Gemini is overloaded right now. Please try again in a minute.", 503, "overloaded");
  return new AIError("The AI service failed to respond. Please try again.", 502, "ai_failed");
}

export async function generateJSON<T>(opts: { system: string; prompt: string; schema: Schema; contents?: Content[] }): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AIError("The server is missing GEMINI_API_KEY. Add it to your environment variables.", 500, "missing_key");

  const primary = process.env.GEMINI_MODEL || "gemini-3.6-flash";
  const fallback = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
  const models = fallback && fallback !== primary ? [primary, fallback] : [primary];
  const ai = new GoogleGenAI({ apiKey });
  const started = Date.now();

  let raw: string | undefined;
  let lastError: unknown;

  outer: for (const model of models) {
    for (let attempt = 1; attempt <= ATTEMPTS_PER_MODEL; attempt++) {
      if (Date.now() - started > TOTAL_BUDGET_MS) break outer;
      try {
        const res = await ai.models.generateContent({
          model,
          contents: opts.contents ?? opts.prompt,
          config: {
            systemInstruction: opts.system,
            responseMimeType: "application/json",
            responseSchema: opts.schema,
            temperature: 0.7,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            httpOptions: { timeout: ATTEMPT_TIMEOUT_MS },
          },
        });
        raw = res.text;
        if (raw) break outer;
        lastError = new AIError("The AI returned an empty response. Please try again.", 502, "empty");
      } catch (e) {
        lastError = e;
        const status = statusOf(e);
        console.error(`Gemini error (model=${model}, attempt=${attempt}):`, status, e instanceof Error ? e.message : e);
        // Non-temporary errors (bad key, unknown model) will not fix themselves.
        if (status !== undefined && !RETRYABLE.has(status)) {
          // A missing primary model may still work with the fallback.
          if (status === 404 && model === primary && models.length > 1) continue outer;
          throw toAIError(e);
        }
      }
      if (attempt < ATTEMPTS_PER_MODEL) await sleep(800 * attempt + Math.random() * 400); // ~1s, ~2s
    }
  }

  if (!raw) {
    if (lastError instanceof AIError) throw lastError;
    throw toAIError(lastError);
  }
  try {
    return JSON.parse(raw.replace(/^```json\s*|\s*```$/g, "")) as T;
  } catch {
    throw new AIError("The AI returned an unreadable response. Please try again.", 502, "bad_response");
  }
}