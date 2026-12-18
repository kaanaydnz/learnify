import { handleGenerate } from "@/lib/route-helper";
import { validateEssay } from "@/lib/validation";
import { essayPrompt } from "@/lib/prompts";
import { finalizeEssay } from "@/lib/essay";
import { makeT } from "@/lib/dict";
import type { EssayFeedback, EssayInput } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  return handleGenerate<EssayInput, EssayFeedback>(
    req,
    (b) => validateEssay(b, makeT(b.uiLocale === "tr" ? "tr" : "en")),
    essayPrompt,
    finalizeEssay,
  );
}
