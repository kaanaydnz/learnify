import { handleGenerate } from "@/lib/route-helper";
import { validateLesson } from "@/lib/validation";
import { lessonPrompt } from "@/lib/prompts";
import type { LessonInput, LessonPlan } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  return handleGenerate<LessonInput, LessonPlan>(req, validateLesson, lessonPrompt);
}
