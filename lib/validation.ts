import { makeT, type Tr } from "./dict";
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

function text(tr: Tr, body: Body, key: string, label: string, max: number, required = true): Result<string> {
  const raw = body[key];
  const v = typeof raw === "string" ? raw.trim() : "";
  if (required && !v) return { error: tr("v.required", { label }) };
  if (v.length > max) return { error: tr("v.max", { label, max }) };
  return { value: v };
}
function oneOf<T extends string>(tr: Tr, body: Body, key: string, label: string, allowed: readonly T[]): Result<T> {
  const v = body[key];
  if (typeof v === "string" && (allowed as readonly string[]).includes(v)) return { value: v as T };
  return { error: tr("v.invalid", { label }) };
}
function int(tr: Tr, body: Body, key: string, label: string, min: number, max: number): Result<number> {
  const n = Number(body[key]);
  if (!Number.isInteger(n) || n < min || n > max) return { error: tr("v.int", { label, min, max }) };
  return { value: n };
}

export function validateLesson(b: Body, tr: Tr = makeT("en")): Result<LessonInput> {
  const grade = oneOf(tr, b, "grade", tr("f.grade"), GRADES); if (grade.error !== undefined) return grade;
  const subject = text(tr, b, "subject", tr("f.subject"), 100); if (subject.error !== undefined) return subject;
  const topic = text(tr, b, "topic", tr("f.topic"), 200); if (topic.error !== undefined) return topic;
  const objectives = text(tr, b, "objectives", tr("f.objectivesShort"), 2000); if (objectives.error !== undefined) return objectives;
  const duration = int(tr, b, "duration", tr("f.duration"), 10, 240); if (duration.error !== undefined) return duration;
  const instructions = text(tr, b, "instructions", tr("f.instructions"), 2000, false); if (instructions.error !== undefined) return instructions;
  const language = oneOf(tr, b, "language", tr("f.language"), LANGUAGES); if (language.error !== undefined) return language;
  return { value: { grade: grade.value, subject: subject.value, topic: topic.value, objectives: objectives.value, duration: duration.value, instructions: instructions.value, language: language.value } };
}

export function validateAssessment(b: Body, tr: Tr = makeT("en")): Result<AssessmentInput> {
  const grade = oneOf(tr, b, "grade", tr("f.grade"), GRADES); if (grade.error !== undefined) return grade;
  const subject = text(tr, b, "subject", tr("f.subject"), 100); if (subject.error !== undefined) return subject;
  const topic = text(tr, b, "topic", tr("f.topic"), 200); if (topic.error !== undefined) return topic;
  const objectives = text(tr, b, "objectives", tr("f.objectivesShort"), 2000); if (objectives.error !== undefined) return objectives;
  const count = int(tr, b, "questionCount", tr("f.questions"), 1, 30); if (count.error !== undefined) return count;
  const allowed = QUESTION_TYPES.map((t) => t.value);
  const types = Array.isArray(b.questionTypes)
    ? Array.from(new Set(b.questionTypes.filter((t): t is QuestionType => typeof t === "string" && (allowed as string[]).includes(t))))
    : [];
  if (types.length === 0) return { error: tr("v.types") };
  const difficulty = oneOf(tr, b, "difficulty", tr("f.difficulty"), DIFFICULTIES); if (difficulty.error !== undefined) return difficulty;
  const language = oneOf(tr, b, "language", tr("f.language"), LANGUAGES); if (language.error !== undefined) return language;
  return { value: { grade: grade.value, subject: subject.value, topic: topic.value, objectives: objectives.value, questionCount: count.value, questionTypes: types, difficulty: difficulty.value, language: language.value } };
}

export function validateGap(b: Body, tr: Tr = makeT("en")): Result<GapInput> {
  const grade = oneOf(tr, b, "grade", tr("f.grade"), GRADES); if (grade.error !== undefined) return grade;
  const subject = text(tr, b, "subject", tr("f.subject"), 100); if (subject.error !== undefined) return subject;
  const topic = text(tr, b, "topic", tr("f.topicOrObj"), 2000); if (topic.error !== undefined) return topic;
  const data = text(tr, b, "data", tr("f.dataShort"), 30000); if (data.error !== undefined) return data;
  if (data.value.length < 20) return { error: tr("v.dataShort") };
  const language = oneOf(tr, b, "language", tr("f.language"), LANGUAGES); if (language.error !== undefined) return language;
  return { value: { grade: grade.value, subject: subject.value, topic: topic.value, data: data.value, language: language.value } };
}

import { gradeLabel } from "./dict";
export const gradeOptions = (tr: Tr) => GRADES.map((g) => ({ value: g, label: gradeLabel(tr, g) }));
export const difficultyOptions = (tr: Tr) => DIFFICULTIES.map((d) => ({ value: d, label: tr(`diff.${d}` as "diff.Easy") }));
export const languageOptions = (tr: Tr) => LANGUAGES.map((l) => ({ value: l, label: tr(`lang.${l}` as "lang.Turkish") }));
