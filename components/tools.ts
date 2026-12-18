import { BookOpenCheck, ClipboardList, LayoutDashboard, LineChart, type LucideIcon } from "lucide-react";
import type { Key } from "@/lib/dict";

export interface NavItem { href: string; label: Key; icon: LucideIcon; description?: Key }

export const NAV: NavItem[] = [
  { href: "/", label: "nav.dashboard", icon: LayoutDashboard },
  { href: "/lesson-planner", label: "nav.lesson", icon: BookOpenCheck, description: "nav.lesson.desc" },
  { href: "/assessment-generator", label: "nav.assessment", icon: ClipboardList, description: "nav.assessment.desc" },
  { href: "/gap-analyzer", label: "nav.gap", icon: LineChart, description: "nav.gap.desc" },
];
