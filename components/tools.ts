import { BookOpenCheck, LayoutDashboard, MessageCircleQuestion, PenLine, type LucideIcon } from "lucide-react";
import type { Key } from "@/lib/dict";

export type Space = "teacher" | "student";

export interface NavItem { href: string; label: Key; icon: LucideIcon; description?: Key; tool?: number; space?: Space }

export const HOME: NavItem = { href: "/", label: "nav.dashboard", icon: LayoutDashboard };

/** Tool numbers follow the product brief: 1 Lesson Prep, 2 Student Chatbot, 3 Essay Grader. */
export const TEACHER_TOOLS: NavItem[] = [
  { href: "/lesson-planner", label: "nav.lesson", icon: BookOpenCheck, description: "nav.lesson.desc", tool: 1, space: "teacher" },
  { href: "/essay-grader", label: "nav.essay", icon: PenLine, description: "nav.essay.desc", tool: 3, space: "teacher" },
];

export const STUDENT_TOOLS: NavItem[] = [
  { href: "/student", label: "nav.chat", icon: MessageCircleQuestion, description: "nav.chat.desc", tool: 2, space: "student" },
];

export const STUDENT_HOME = "/student";

/** The active space is derived from the URL, so every page is deep-linkable and there is no login or stored role. */
export function spaceOf(pathname: string): Space {
  return pathname === STUDENT_HOME || pathname.startsWith(`${STUDENT_HOME}/`) ? "student" : "teacher";
}
