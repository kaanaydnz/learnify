"use client";
import { useState } from "react";
import { BookOpenCheck, Backpack, Flag, Home, Lightbulb, ListChecks, Target, Users } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import { useLocale } from "@/components/LocaleProvider";
import { EmptyState, ErrorBanner, Field, LoadingState, PageHeader, ResultToolbar, Section, Select, SubmitButton, BulletList } from "@/components/ui";
import { gradeOptions, languageOptions, validateLesson } from "@/lib/validation";
import { gradeLabel, makeT, outputLocale } from "@/lib/dict";
import { docToText, downloadDoc, lessonToDoc } from "@/lib/export";
import type { LessonPlan } from "@/lib/types";

const initial = { grade: "Grade 5", subject: "", topic: "", objectives: "", duration: "40", instructions: "", language: "Turkish" };

export default function LessonPlannerPage() {
  const { t } = useLocale();
  const [f, setF] = useState(initial);
  const [resultMeta, setResultMeta] = useState(initial);
  const [formError, setFormError] = useState<string | null>(null);
  const { data, loading, error, run, regenerate } = useGenerate<LessonPlan>("/api/lesson-plan");
  const set = (k: keyof typeof initial) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const v = validateLesson({ ...f, duration: Number(f.duration) }, t);
    if (v.error !== undefined) return setFormError(v.error);
    setFormError(null);
    setResultMeta(f);
    void run(v.value);
  }

  const m = resultMeta;
  const meta = (tr: typeof t) => `${gradeLabel(tr, m.grade)} · ${m.subject} · ${m.topic} · ${m.duration} ${tr("unit.min")}`;
  const outT = makeT(outputLocale(m.language));
  const doc = data ? lessonToDoc(data, meta(outT), outT, outputLocale(m.language)) : null;

  return (
    <div>
      <PageHeader icon={BookOpenCheck} title={t("nav.lesson")} description={t("lp.desc")} />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 print:hidden" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("f.grade")} required><Select value={f.grade} onChange={set("grade")} options={gradeOptions(t)} disabled={loading} /></Field>
            <Field label={t("f.durationShort")} required>
              <input type="number" min={10} max={240} className="input" value={f.duration} disabled={loading} onChange={(e) => set("duration")(e.target.value)} />
            </Field>
          </div>
          <Field label={t("f.subject")} required><input className="input" placeholder={t("lp.subjectPh")} value={f.subject} disabled={loading} onChange={(e) => set("subject")(e.target.value)} maxLength={100} /></Field>
          <Field label={t("f.topic")} required><input className="input" placeholder={t("lp.topicPh")} value={f.topic} disabled={loading} onChange={(e) => set("topic")(e.target.value)} maxLength={200} /></Field>
          <Field label={t("f.objectives")} required>
            <textarea className="input min-h-[96px]" placeholder={t("lp.objPh")} value={f.objectives} disabled={loading} onChange={(e) => set("objectives")(e.target.value)} maxLength={2000} />
          </Field>
          <Field label={t("f.instructions")} hint={t("lp.instrHint")}>
            <textarea className="input min-h-[72px]" value={f.instructions} disabled={loading} onChange={(e) => set("instructions")(e.target.value)} maxLength={2000} />
          </Field>
          <Field label={t("f.language")}><Select value={f.language} onChange={set("language")} options={languageOptions(t)} disabled={loading} /></Field>
          {formError && <ErrorBanner message={formError} />}
          <SubmitButton loading={loading} loadingText={t("lp.submitting")}>{t("lp.submit")}</SubmitButton>
        </form>

        <div className="min-w-0">
          {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
          {loading && !data ? <LoadingState text={t("lp.loading")} /> : null}
          {!data && !loading && <EmptyState icon={BookOpenCheck} title={t("lp.emptyTitle")} text={t("lp.emptyText")} />}
          {data && doc && (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <ResultToolbar getText={() => docToText(doc)} onDownload={() => downloadDoc(doc)} onRegenerate={regenerate} loading={loading} />
              <div className="space-y-4">
                <div className="card p-6">
                  <p className="text-xs font-medium text-slate-400">{meta(t)}</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{data.title}</h2>
                </div>
                <Section title={t("s.objectives")} icon={Target}><BulletList items={data.objectives} /></Section>
                <Section title={t("s.materials")} icon={Backpack}><BulletList items={data.materials} /></Section>
                <Section title={t("s.warmup")} icon={Lightbulb}><ActivityItem a={data.warmUp} unit={t("unit.min")} /></Section>
                <Section title={t("s.main")} icon={ListChecks}>
                  <div className="space-y-4">{data.mainActivities.map((a, i) => <ActivityItem key={i} a={a} n={i + 1} unit={t("unit.min")} />)}</div>
                </Section>
                <Section title={t("s.engagement")} icon={Users}>
                  <div className="space-y-3">{data.engagementActivities.map((a, i) => <ActivityItem key={i} a={a} unit={t("unit.min")} />)}</div>
                </Section>
                <Section title={t("s.assessmentMethods")} icon={ListChecks}><BulletList items={data.assessmentMethods} /></Section>
                <Section title={t("s.conclusion")} icon={Flag}><p className="text-sm leading-relaxed text-slate-700">{data.conclusion}</p></Section>
                <Section title={t("s.homework")} icon={Home}><p className="text-sm leading-relaxed text-slate-700">{data.homework}</p></Section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ a, n, unit }: { a: { title: string; description: string; durationMinutes?: number }; n?: number; unit: string }) {
  return (
    <div className="flex gap-3">
      {n && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{n}</span>}
      <div>
        <p className="text-sm font-medium text-slate-900">
          {a.title}
          {a.durationMinutes ? <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-500">{a.durationMinutes} {unit}</span> : null}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{a.description}</p>
      </div>
    </div>
  );
}
