export type Lang = "Turkish" | "English";

export interface LessonInput {
  grade: string; subject: string; topic: string; objectives: string;
  duration: number; instructions: string; language: Lang;
}
export interface Activity { title: string; durationMinutes: number; description: string }
export interface LessonPlan {
  title: string; objectives: string[]; materials: string[];
  warmUp: Activity; mainActivities: Activity[];
  engagementActivities: { title: string; description: string }[];
  assessmentMethods: string[]; conclusion: string; homework: string;
}

/* ---------- Tool 2: Student chatbot ---------- */
export type ChatRole = "user" | "assistant";
export type ChatMode = "explanation" | "guided_hint";
export interface ChatMessage { role: ChatRole; content: string }
export interface ChatInput { grade: string; topic: string; language: Lang; messages: ChatMessage[] }
export interface ChatReply { reply: string; mode: ChatMode }

/* ---------- Tool 3: Essay grader ---------- */
export type EssayCriterion = "argument" | "clarity" | "structure" | "evidence";
export interface EssayInput { essay: string; grade: string; prompt: string; language: Lang }
export interface EssayInlineFeedback {
  criterion: EssayCriterion;
  type: "strength" | "improvement";
  /** Exact excerpt copied from the student's essay (verified server-side). */
  quote: string;
  /** Character offsets of the quote inside the submitted essay. */
  start: number;
  end: number;
  comment: string;
  suggestion: string;
}
export interface EssayFeedback {
  criteria: { criterion: EssayCriterion; score: number; justification: string }[];
  /** Average of the criterion scores, 1 decimal, on the same 1-10 scale. */
  overall: number;
  inline: EssayInlineFeedback[];
  summary: string;
}

export type Block = { p: string } | { ul: string[] } | { ol: string[] } | { h: string };
export interface DocSection { heading: string; blocks: Block[] }
export interface Doc { title: string; subtitle?: string; footer: string; lang: string; sections: DocSection[] }
