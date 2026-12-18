import { BookOpenCheck, ClipboardList, LayoutDashboard, LineChart, type LucideIcon } from "lucide-react";

export interface NavItem { href: string; label: string; icon: LucideIcon; description: string }

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, description: "Overview of your workspace" },
  { href: "/lesson-planner", label: "Lesson Planner", icon: BookOpenCheck, description: "Generate structured, ready-to-teach lesson plans from your curriculum outcomes." },
  { href: "/assessment-generator", label: "Assessment Generator", icon: ClipboardList, description: "Create quizzes and tests with answer keys, explanations and objective mapping." },
  { href: "/gap-analyzer", label: "Learning Gap Analyzer", icon: LineChart, description: "Paste student results to uncover gaps, misconceptions and next steps." },
];
