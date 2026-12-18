import { handleGenerate } from "@/lib/route-helper";
import { validateAssessment } from "@/lib/validation";
import { assessmentPrompt } from "@/lib/prompts";
import type { Assessment, AssessmentInput } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  return handleGenerate<AssessmentInput, Assessment>(req, validateAssessment, assessmentPrompt, (result, input) => ({
    ...result,
    questions: (result.questions ?? []).slice(0, input.questionCount).map((q, i) => ({
      ...q,
      number: i + 1,
      options: q.type === "open_ended" ? [] : q.options ?? [],
    })),
  }));
}
