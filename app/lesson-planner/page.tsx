"use client";
import { useState } from "react";
import { BookOpenCheck, Backpack, Flag, Home, Lightbulb, ListChecks, Target, Users } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import { EmptyState, ErrorBanner, Field, LoadingState, PageHeader, ResultToolbar, Section, Select, SubmitButton, BulletList } from "@/components/ui";
import { GRADES, LANGUAGES, validateLesson } from "@/lib/validation";
import { docToText, downloadDoc, lessonToDoc } from "@/lib/export";
import type { LessonPlan } from "@/lib/types";

const initial = { grade: "Grade 5", subject: "", topic: "", objectives: "", duration: "40", instructions: "", language: "Turkish" };

export default function LessonPlannerPage() {
  const [f, setF] = useState(initial);
  const [formError, setFormError] = useState<string | null>(null);
  const { data, loading, error, run, regenerate } = useGenerate<LessonPlan>("/api/lesson-plan");
  const set = (k: keyof typeof initial) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const v = validateLesson({ ...f, duration: Number(f.duration) });
    if (v.error !== undefined) return setFormError(v.error);
    setFormError(null);
    void run(v.value);
  }
  const doc = data ? lessonToDoc(data, `${f.grade} · ${f.subject} · ${f.topic} · ${f.duration} min`) : null;

  return (
    <div>
      <PageHeader icon={BookOpenCheck} title="Lesson Planner" description="Describe your lesson and get a complete, structured plan." />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 print:hidden" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Grade level" required><Select value={f.grade} onChange={set("grade")} options={GRADES} disabled={loading} /></Field>
            <Field label="Duration (min)" required>
              <input type="number" min={10} max={240} className="input" value={f.duration} disabled={loading} onChange={(e) => set("duration")(e.target.value)} />
            </Field>
          </div>
          <Field label="Subject" required><input className="input" placeholder="e.g. Science" value={f.subject} disabled={loading} onChange={(e) => set("subject")(e.target.value)} maxLength={100} /></Field>
          <Field label="Topic" required><input className="input" placeholder="e.g. Particulate nature of matter" value={f.topic} disabled={loading} onChange={(e) => set("topic")(e.target.value)} maxLength={200} /></Field>
          <Field label="Learning objectives / outcomes" required>
            <textarea className="input min-h-[96px]" placeholder="Paste curriculum outcomes or list what students should achieve" value={f.objectives} disabled={loading} onChange={(e) => set("objectives")(e.target.value)} maxLength={2000} />
          </Field>
          <Field label="Teaching preferences" hint="Optional: class size, available tools, teaching style…">
            <textarea className="input min-h-[72px]" value={f.instructions} disabled={loading} onChange={(e) => set("instructions")(e.target.value)} maxLength={2000} />
          </Field>
          <Field label="Output language"><Select value={f.language} onChange={set("language")} options={LANGUAGES} disabled={loading} /></Field>
          {formError && <ErrorBanner message={formError} />}
          <SubmitButton loading={loading} loadingText="Generating plan…">Generate lesson plan</SubmitButton>
        </form>

        <div className="min-w-0">
          {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
          {loading && !data ? <LoadingState text="Designing your lesson plan…" /> : null}
          {!data && !loading && <EmptyState icon={BookOpenCheck} title="Your lesson plan will appear here" text="Fill in the form and generate a plan you can copy, print or download." />}
          {data && doc && (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <ResultToolbar getText={() => docToText(doc)} onDownload={() => downloadDoc(doc)} onRegenerate={regenerate} loading={loading} />
              <div className="space-y-4">
                <div className="card p-6">
                  <p className="text-xs font-medium text-slate-400">{f.grade} · {f.subject} · {f.duration} min</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{data.title}</h2>
                </div>
                <Section title="Learning objectives" icon={Target}><BulletList items={data.objectives} /></Section>
                <Section title="Required materials" icon={Backpack}><BulletList items={data.materials} /></Section>
                <Section title="Introduction / warm-up" icon={Lightbulb}><ActivityItem a={data.warmUp} /></Section>
                <Section title="Main teaching activities" icon={ListChecks}>
                  <div className="space-y-4">{data.mainActivities.map((a, i) => <ActivityItem key={i} a={a} n={i + 1} />)}</div>
                </Section>
                <Section title="Student engagement activities" icon={Users}>
                  <div className="space-y-3">{data.engagementActivities.map((a, i) => <ActivityItem key={i} a={a} />)}</div>
                </Section>
                <Section title="Assessment methods" icon={ListChecks}><BulletList items={data.assessmentMethods} /></Section>
                <Section title="Lesson conclusion" icon={Flag}><p className="text-sm leading-relaxed text-slate-700">{data.conclusion}</p></Section>
                <Section title="Suggested homework" icon={Home}><p className="text-sm leading-relaxed text-slate-700">{data.homework}</p></Section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActivityItem({ a, n }: { a: { title: string; description: string; durationMinutes?: number }; n?: number }) {
  return (
    <div className="flex gap-3">
      {n && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{n}</span>}
      <div>
        <p className="text-sm font-medium text-slate-900">
          {a.title}
          {a.durationMinutes ? <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-500">{a.durationMinutes} min</span> : null}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{a.description}</p>
      </div>
    </div>
  );
}
