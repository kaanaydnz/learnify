export type Lang = "Turkish" | "English";
export type QuestionType = "multiple_choice" | "true_false" | "open_ended";
export type Difficulty = "Easy" | "Medium" | "Hard" | "Mixed";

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

export interface AssessmentInput {
  grade: string; subject: string; topic: string; objectives: string;
  questionCount: number; questionTypes: QuestionType[]; difficulty: Difficulty; language: Lang;
}
export interface Question {
  number: number; type: QuestionType; question: string; options: string[];
  correctAnswer: string; explanation: string; objective: string;
}
export interface Assessment { title: string; questions: Question[] }

export interface GapInput {
  grade: string; subject: string; topic: string; data: string; language: Lang;
}
export interface GapAnalysis {
  summary: string;
  dataLimitations: string;
  objectiveMastery: { objective: string; masteryPercent: number | null; evidence: string }[];
  gaps: { title: string; description: string; severity: "high" | "medium" | "low" }[];
  misconceptions: { misconception: string; evidence: string }[];
  activities: { title: string; description: string }[];
  recommendations: { focus: string; support: string }[];
}

export type Block = { p: string } | { ul: string[] } | { ol: string[] } | { h: string };
export interface DocSection { heading: string; blocks: Block[] }
export interface Doc { title: string; subtitle?: string; footer: string; lang: string; sections: DocSection[] }
