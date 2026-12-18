import { makeT, type Tr } from "./dict";
import type { ChatInput, ChatMessage, EssayInput, Lang, LessonInput } from "./types";

export const GRADES = [
  "Kindergarten", ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`), "University",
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

/* ---------- Tool 2: Student chatbot ---------- */
export const CHAT_LIMITS = { topic: 200, userMessage: 2000, assistantMessage: 6000, history: 24 };

export function validateChat(b: Body, tr: Tr = makeT("en")): Result<ChatInput> {
  const grade = oneOf(tr, b, "grade", tr("f.grade"), GRADES); if (grade.error !== undefined) return grade;
  const topic = text(tr, b, "topic", tr("f.topic"), CHAT_LIMITS.topic); if (topic.error !== undefined) return topic;
  const language = oneOf(tr, b, "language", tr("f.language"), LANGUAGES); if (language.error !== undefined) return language;

  const label = tr("ch.message");
  if (!Array.isArray(b.messages) || b.messages.length === 0) return { error: tr("v.required", { label }) };
  const messages: ChatMessage[] = [];
  for (const m of b.messages.slice(-CHAT_LIMITS.history)) {
    if (!m || typeof m !== "object") return { error: tr("v.invalid", { label }) };
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return { error: tr("v.invalid", { label }) };
    const c = content.trim();
    if (!c) return { error: tr("v.required", { label }) };
    const max = role === "user" ? CHAT_LIMITS.userMessage : CHAT_LIMITS.assistantMessage;
    if (c.length > max) return { error: tr("v.max", { label, max }) };
    const prev = messages[messages.length - 1];
    if (prev && prev.role === role) prev.content += `\n\n${c}`; // merge consecutive turns of the same role
    else messages.push({ role, content: c });
  }
  while (messages.length && messages[0].role !== "user") messages.shift(); // history must start with the student
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") return { error: tr("v.invalid", { label }) };
  return { value: { grade: grade.value, topic: topic.value, language: language.value, messages } };
}

/* ---------- Tool 3: Essay grader ---------- */
export const ESSAY_LIMITS = { essay: 12000, minEssay: 80, prompt: 500 };

export function validateEssay(b: Body, tr: Tr = makeT("en")): Result<EssayInput> {
  const essay = text(tr, b, "essay", tr("f.essay"), ESSAY_LIMITS.essay); if (essay.error !== undefined) return essay;
  if (essay.value.length < ESSAY_LIMITS.minEssay) return { error: tr("v.essayShort", { min: ESSAY_LIMITS.minEssay }) };
  const grade = b.grade === "" || b.grade === undefined ? { value: "" } : oneOf(tr, b, "grade", tr("f.grade"), GRADES);
  if (grade.error !== undefined) return grade;
  const prompt = text(tr, b, "prompt", tr("f.essayPrompt"), ESSAY_LIMITS.prompt, false); if (prompt.error !== undefined) return prompt;
  const language = oneOf(tr, b, "language", tr("f.language"), LANGUAGES); if (language.error !== undefined) return language;
  return { value: { essay: essay.value, grade: grade.value, prompt: prompt.value, language: language.value } };
}

import { gradeLabel } from "./dict";
export const gradeOptions = (tr: Tr) => GRADES.map((g) => ({ value: g, label: gradeLabel(tr, g) }));
export const languageOptions = (tr: Tr) => LANGUAGES.map((l) => ({ value: l, label: tr(`lang.${l}` as "lang.Turkish") }));
