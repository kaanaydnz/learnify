import type {
  AssessmentInput, Difficulty, GapInput, Lang, LessonInput, QuestionType,
} from "./types";

export const GRADES = [
  "Kindergarten", ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`), "University",
];
export const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard", "Mixed"];
export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "true_false", label: "True / false" },
  { value: "open_ended", label: "Open-ended" },
];
export const LANGUAGES: Lang[] = ["Turkish", "English"];

type Result<T> = { value: T; error?: undefined } | { value?: undefined; error: string };
type Body = Record<string, unknown>;

function text(body: Body, key: string, label: string, max: number, required = true): Result<string> {
  const raw = body[key];
  const v = typeof raw === "string" ? raw.trim() : "";
  if (required && !v) return { error: `${label} is required.` };
  if (v.length > max) return { error: `${label} must be at most ${max} characters.` };
  return { value: v };
}
function oneOf<T extends string>(body: Body, key: string, label: string, allowed: readonly T[]): Result<T> {
  const v = body[key];
  if (typeof v === "string" && (allowed as readonly string[]).includes(v)) return { value: v as T };
  return { error: `${label} is invalid.` };
}
function int(body: Body, key: string, label: string, min: number, max: number): Result<number> {
  const n = Number(body[key]);
  if (!Number.isInteger(n) || n < min || n > max) return { error: `${label} must be a whole number between ${min} and ${max}.` };
  return { value: n };
}

export function validateLesson(b: Body): Result<LessonInput> {
  const grade = oneOf(b, "grade", "Grade level", GRADES); if (grade.error !== undefined) return grade;
  const subject = text(b, "subject", "Subject", 100); if (subject.error !== undefined) return subject;
  const topic = text(b, "topic", "Topic", 200); if (topic.error !== undefined) return topic;
  const objectives = text(b, "objectives", "Learning objectives", 2000); if (objectives.error !== undefined) return objectives;
  const duration = int(b, "duration", "Lesson duration (minutes)", 10, 240); if (duration.error !== undefined) return duration;
  const instructions = text(b, "instructions", "Additional instructions", 2000, false); if (instructions.error !== undefined) return instructions;
  const language = oneOf(b, "language", "Output language", LANGUAGES); if (language.error !== undefined) return language;
  return { value: { grade: grade.value, subject: subject.value, topic: topic.value, objectives: objectives.value, duration: duration.value, instructions: instructions.value, language: language.value } };
}

export function validateAssessment(b: Body): Result<AssessmentInput> {
  const grade = oneOf(b, "grade", "Grade level", GRADES); if (grade.error !== undefined) return grade;
  const subject = text(b, "subject", "Subject", 100); if (subject.error !== undefined) return subject;
  const topic = text(b, "topic", "Topic", 200); if (topic.error !== undefined) return topic;
  const objectives = text(b, "objectives", "Learning objectives", 2000); if (objectives.error !== undefined) return objectives;
  const count = int(b, "questionCount", "Number of questions", 1, 30); if (count.error !== undefined) return count;
  const allowed = QUESTION_TYPES.map((t) => t.value);
  const types = Array.isArray(b.questionTypes)
    ? Array.from(new Set(b.questionTypes.filter((t): t is QuestionType => typeof t === "string" && (allowed as string[]).includes(t))))
    : [];
  if (types.length === 0) return { error: "Select at least one question type." };
  const difficulty = oneOf(b, "difficulty", "Difficulty", DIFFICULTIES); if (difficulty.error !== undefined) return difficulty;
  const language = oneOf(b, "language", "Output language", LANGUAGES); if (language.error !== undefined) return language;
  return { value: { grade: grade.value, subject: subject.value, topic: topic.value, objectives: objectives.value, questionCount: count.value, questionTypes: types, difficulty: difficulty.value, language: language.value } };
}

export function validateGap(b: Body): Result<GapInput> {
  const grade = oneOf(b, "grade", "Grade level", GRADES); if (grade.error !== undefined) return grade;
  const subject = text(b, "subject", "Subject", 100); if (subject.error !== undefined) return subject;
  const topic = text(b, "topic", "Topic or learning objectives", 2000); if (topic.error !== undefined) return topic;
  const data = text(b, "data", "Student data", 30000); if (data.error !== undefined) return data;
  if (data.value.length < 20) return { error: "Student data is too short to analyze. Paste answers or results." };
  const language = oneOf(b, "language", "Output language", LANGUAGES); if (language.error !== undefined) return language;
  return { value: { grade: grade.value, subject: subject.value, topic: topic.value, data: data.value, language: language.value } };
}
