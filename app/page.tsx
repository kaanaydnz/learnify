"use client";
import Link from "next/link";
import { ArrowRight, Backpack, School } from "lucide-react";
import { STUDENT_TOOLS, TEACHER_TOOLS, type NavItem } from "@/components/tools";
import { useLocale } from "@/components/LocaleProvider";

export default function Dashboard() {
  const { t } = useLocale();

  const card = ({ href, label, icon: Icon, description, tool }: NavItem, openLabel = t("dash.open")) => (
    <Link key={href} href={href} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-200">
      <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
      <span className="mb-1 text-xs font-medium text-slate-400">{t("dash.tool", { n: tool ?? 0 })}</span>
      <h3 className="text-lg font-semibold text-slate-900">{t(label)}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{description && t(description)}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600">
        {openLabel} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );

  return (
    <div>
      <div className="mb-10">
        <p className="mb-2 text-sm font-medium text-brand-600">{t("dash.welcome")}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{t("brand.tagline")}</h1>
        <p className="mt-3 max-w-2xl text-slate-500">{t("dash.intro")}</p>
      </div>

      <section aria-labelledby="teacher-space" className="mb-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white"><School className="h-[18px] w-[18px]" aria-hidden /></span>
          <div>
            <h2 id="teacher-space" className="font-semibold text-slate-900">{t("space.teacher")}</h2>
            <p className="text-sm text-slate-500">{t("dash.teacherDesc")}</p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">{TEACHER_TOOLS.map((i) => card(i))}</div>
      </section>

      <section aria-labelledby="student-space" className="mb-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white"><Backpack className="h-[18px] w-[18px]" aria-hidden /></span>
          <div>
            <h2 id="student-space" className="font-semibold text-slate-900">{t("space.student")}</h2>
            <p className="text-sm text-slate-500">{t("dash.studentDesc")}</p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">{STUDENT_TOOLS.map((i) => card(i, t("dash.openStudent")))}</div>
      </section>

      <div className="card mt-8 p-6">
        <h2 className="font-semibold text-slate-900">{t("dash.flow")}</h2>
        <ol className="mt-4 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
          <li><span className="font-medium text-slate-800">{t("dash.s1t")}</span> {t("dash.s1d")}</li>
          <li><span className="font-medium text-slate-800">{t("dash.s2t")}</span> {t("dash.s2d")}</li>
          <li><span className="font-medium text-slate-800">{t("dash.s3t")}</span> {t("dash.s3d")}</li>
        </ol>
      </div>
    </div>
  );
}
