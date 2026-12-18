"use client";
import Link from "next/link";
import { Backpack, School } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { STUDENT_HOME, type Space } from "./tools";

/** One-click switch between Teacher Space and Student Space. */
export default function SpaceSwitcher({ space, className = "" }: { space: Space; className?: string }) {
  const { t } = useLocale();
  const items = [
    { id: "teacher" as const, href: "/", label: t("space.teacherShort"), full: t("space.teacher"), icon: School },
    { id: "student" as const, href: STUDENT_HOME, label: t("space.studentShort"), full: t("space.student"), icon: Backpack },
  ];
  return (
    <div className={`grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 ${className}`} role="group" aria-label={t("space.switch")}>
      {items.map(({ id, href, label, full, icon: Icon }) => {
        const active = id === space;
        return (
          <Link key={id} href={href} title={full} aria-label={full} aria-current={active ? "true" : undefined}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition sm:text-[13px] ${active ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden /> <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
