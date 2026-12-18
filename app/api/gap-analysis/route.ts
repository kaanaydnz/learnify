import { handleGenerate } from "@/lib/route-helper";
import { validateGap } from "@/lib/validation";
import { gapPrompt } from "@/lib/prompts";
import type { GapAnalysis, GapInput } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  return handleGenerate<GapInput, GapAnalysis>(req, validateGap, gapPrompt, (r) => ({
    ...r,
    objectiveMastery: (r.objectiveMastery ?? []).map((o) => ({
      ...o,
      masteryPercent: typeof o.masteryPercent === "number" ? Math.max(0, Math.min(100, Math.round(o.masteryPercent))) : null,
    })),
  }));
}
