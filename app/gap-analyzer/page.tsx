"use client";
import { useState } from "react";
import { AlertTriangle, ClipboardPaste, HandHeart, LineChart, Puzzle, Sparkles, Target, Info } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import { BulletList, EmptyState, ErrorBanner, Field, LoadingState, PageHeader, ResultToolbar, Section, Select, SubmitButton } from "@/components/ui";
import { GRADES, LANGUAGES, validateGap } from "@/lib/validation";
import { docToText, downloadDoc, gapToDoc } from "@/lib/export";
import type { GapAnalysis } from "@/lib/types";

const initial = { grade: "Grade 5", subject: "", topic: "", data: "", language: "Turkish" };
const SEV = {
  high: { label: "High priority", cls: "bg-red-50 text-red-700 border-red-200" },
  medium: { label: "Medium", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  low: { label: "Low", cls: "bg-sky-50 text-sky-700 border-sky-200" },
} as const;

const barColor = (p: number) => (p >= 70 ? "bg-green-500" : p >= 50 ? "bg-amber-400" : "bg-red-400");

export default function GapAnalyzerPage() {
  const [f, setF] = useState(initial);
  const [formError, setFormError] = useState<string | null>(null);
  const { data, loading, error, run, regenerate } = useGenerate<GapAnalysis>("/api/gap-analysis");
  const set = (k: keyof typeof initial) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const v = validateGap(f);
    if (v.error !== undefined) return setFormError(v.error);
    setFormError(null);
    void run(v.value);
  }
  const doc = data ? gapToDoc(data, `${f.grade} · ${f.subject}`) : null;
  const counts = data ? (["high", "medium", "low"] as const).map((s) => ({ s, n: data.gaps.filter((g) => g.severity === s).length })) : [];
  const totalGaps = data?.gaps.length ?? 0;

  return (
    <div>
      <PageHeader icon={LineChart} title="Learning Gap Analyzer" description="Paste student responses or results to find gaps and plan next steps." />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 print:hidden" noValidate>
          <Field label="Grade level" required><Select value={f.grade} onChange={set("grade")} options={GRADES} disabled={loading} /></Field>
          <Field label="Subject" required><input className="input" placeholder="e.g. Science" value={f.subject} disabled={loading} onChange={(e) => set("subject")(e.target.value)} maxLength={100} /></Field>
          <Field label="Topic or learning objectives" required>
            <textarea className="input min-h-[72px]" value={f.topic} disabled={loading} onChange={(e) => set("topic")(e.target.value)} maxLength={2000} placeholder="What were students being assessed on?" />
          </Field>
          <Field label="Student answers or results" required hint="Paste answers, scores per question, or a results table. Remove student names if you prefer.">
            <textarea className="input min-h-[200px] font-mono text-xs" value={f.data} disabled={loading} onChange={(e) => set("data")(e.target.value)} maxLength={30000}
              placeholder={"Q1 (objective A): 18/25 correct\nQ2 (objective B): 9/25 correct\nCommon wrong answer on Q2: 'gas particles are hot'\n…"} />
          </Field>
          <Field label="Output language"><Select value={f.language} onChange={set("language")} options={LANGUAGES} disabled={loading} /></Field>
          {formError && <ErrorBanner message={formError} />}
          <SubmitButton loading={loading} loadingText="Analyzing…">Analyze performance</SubmitButton>
        </form>

        <div className="min-w-0">
          {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
          {loading && !data ? <LoadingState text="Analyzing the data you provided…" /> : null}
          {!data && !loading && <EmptyState icon={ClipboardPaste} title="Your analysis will appear here" text="Paste student data to get a summary, learning gaps, misconceptions and suggested activities. Only the data you provide is analyzed." />}
          {data && doc && (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <ResultToolbar getText={() => docToText(doc)} onDownload={() => downloadDoc(doc)} onRegenerate={regenerate} loading={loading} />
              <div className="space-y-4">
                <Section title="Overall performance summary" icon={LineChart}>
                  <p className="text-sm leading-relaxed text-slate-700">{data.summary}</p>
                  {totalGaps > 0 && (
                    <div className="mt-4">
                      <p className="mb-1.5 text-xs text-slate-400">Gaps by priority</p>
                      <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={counts.map((c) => `${c.n} ${c.s}`).join(", ")}>
                        {counts.map(({ s, n }) => n > 0 && <div key={s} style={{ width: `${(n / totalGaps) * 100}%` }} className={s === "high" ? "bg-red-400" : s === "medium" ? "bg-amber-400" : "bg-sky-400"} />)}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">{counts.map((c) => `${c.n} ${c.s}`).join(" · ")}</p>
                    </div>
                  )}
                  <p className="mt-4 flex gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{data.dataLimitations}</p>
                </Section>

                <Section title="Learning objectives" icon={Target}>
                  <div className="space-y-4">
                    {data.objectiveMastery.map((o, i) => (
                      <div key={i}>
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-sm font-medium text-slate-900">{o.objective}</p>
                          <span className="shrink-0 text-sm tabular-nums text-slate-500">{o.masteryPercent != null ? `${o.masteryPercent}%` : "n/a"}</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={o.masteryPercent ?? undefined} aria-valuemin={0} aria-valuemax={100}>
                          {o.masteryPercent != null && <div className={`h-full rounded-full ${barColor(o.masteryPercent)}`} style={{ width: `${o.masteryPercent}%` }} />}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{o.evidence}</p>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Identified learning gaps" icon={AlertTriangle}>
                  <div className="space-y-3">
                    {data.gaps.map((g, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 p-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-slate-900">{g.title}</p>
                          <span className={`rounded-full border px-2 py-0.5 text-xs ${SEV[g.severity]?.cls ?? SEV.low.cls}`}>{SEV[g.severity]?.label ?? g.severity}</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">{g.description}</p>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title="Common mistakes and misconceptions" icon={Puzzle}>
                  {data.misconceptions.length === 0 ? <p className="text-sm text-slate-500">No clear misconceptions are visible in the data provided.</p> : (
                    <div className="space-y-3">
                      {data.misconceptions.map((m, i) => (
                        <div key={i}><p className="text-sm font-medium text-slate-900">{m.misconception}</p><p className="text-sm text-slate-500">{m.evidence}</p></div>
                      ))}
                    </div>
                  )}
                </Section>

                <Section title="Suggested activities for improvement" icon={Sparkles}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {data.activities.map((a, i) => (
                      <div key={i} className="rounded-xl bg-brand-50/60 p-3.5"><p className="text-sm font-medium text-slate-900">{a.title}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{a.description}</p></div>
                    ))}
                  </div>
                </Section>

                <Section title="Recommendations for additional support" icon={HandHeart}>
                  <BulletList items={data.recommendations.map((r) => `${r.focus}: ${r.support}`)} />
                </Section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
