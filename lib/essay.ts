import { AIError } from "./gemini";
import { ESSAY_CRITERIA } from "./prompts";
import type { EssayCriterion, EssayFeedback, EssayInlineFeedback, EssayInput } from "./types";

const escapeRe = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One character of a quote as a regex fragment that tolerates typographic variants. */
function charPattern(c: string): string {
  if (/['’‘`´]/.test(c)) return "['’‘`´]";
  if (/["“”„«»]/.test(c)) return "[\"“”„«»]";
  if (/[-‐‑–—]/.test(c)) return "[-‐‑–—]";
  return escapeRe(c);
}

function tryFind(essay: string, needle: string): { start: number; end: number } | null {
  const tokens = needle.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const source = tokens.map((tok) => Array.from(tok).map(charPattern).join("")).join("\\s+");
  for (const flags of ["u", "iu"]) {
    const m = new RegExp(source, flags).exec(essay);
    if (m) return { start: m.index, end: m.index + m[0].length };
  }
  return null;
}

/**
 * Finds the model's quote inside the essay. Tolerates whitespace, curly-vs-straight quotes,
 * dashes, case, surrounding punctuation and ellipses. Returns offsets into the original essay,
 * or null when the quote does not really occur (a hallucinated excerpt).
 */
export function locateQuote(essay: string, quote: string): { start: number; end: number } | null {
  // Ellipsis: use the longest segment between ellipses.
  const segments = quote.split(/…|\.{3,}/).map((s) => s.trim()).filter(Boolean);
  const seg = segments.sort((a, b) => b.length - a.length)[0];
  if (!seg || seg.split(/\s+/).length < 2) return null;
  const trimmed = seg.replace(/^[\s"'“”„‘’«»(\[]+|[\s"'“”„‘’«».,;:!?)\]]+$/g, "");
  return tryFind(essay, seg) ?? (trimmed && trimmed !== seg ? tryFind(essay, trimmed) : null);
}

const clampScore = (n: unknown) => Math.min(10, Math.max(1, Math.round(Number(n) || 1)));

/** Validates the model output, verifies quotes against the essay and computes the overall score. */
export function finalizeEssay(raw: EssayFeedback, input: EssayInput): EssayFeedback {
  const seen = new Map<EssayCriterion, EssayFeedback["criteria"][number]>();
  for (const c of raw.criteria ?? []) {
    if ((ESSAY_CRITERIA as readonly string[]).includes(c.criterion) && !seen.has(c.criterion)) {
      seen.set(c.criterion, { criterion: c.criterion, score: clampScore(c.score), justification: String(c.justification ?? "").trim() });
    }
  }
  if (seen.size !== ESSAY_CRITERIA.length) throw new AIError("The AI returned an incomplete grading. Please try again.", 502, "bad_response");
  const criteria = ESSAY_CRITERIA.map((k) => seen.get(k)!);
  const overall = Math.round((criteria.reduce((s, c) => s + c.score, 0) / criteria.length) * 10) / 10;

  const found: EssayInlineFeedback[] = [];
  for (const item of raw.inline ?? []) {
    if (!(ESSAY_CRITERIA as readonly string[]).includes(item.criterion)) continue;
    const loc = typeof item.quote === "string" ? locateQuote(input.essay, item.quote) : null;
    if (!loc) continue; // never show an "excerpt" that is not in the essay
    found.push({
      criterion: item.criterion,
      type: item.type === "strength" ? "strength" : "improvement",
      quote: input.essay.slice(loc.start, loc.end),
      start: loc.start,
      end: loc.end,
      comment: String(item.comment ?? "").trim(),
      suggestion: String(item.suggestion ?? "").trim(),
    });
  }
  found.sort((a, b) => a.start - b.start);
  const inline: EssayInlineFeedback[] = [];
  for (const f of found) {
    if (inline.length && f.start < inline[inline.length - 1].end) continue; // drop overlapping excerpts
    inline.push(f);
  }
  const summary = String(raw.summary ?? "").trim();
  if (inline.length < 2 || !summary) throw new AIError("The AI returned an unreadable response. Please try again.", 502, "bad_response");

  return { criteria, overall, inline: inline.slice(0, 8), summary };
}
