"use client";
import { useState } from "react";
import { AlertTriangle, ClipboardPaste, HandHeart, LineChart, Puzzle, Sparkles, Target, Info } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import { BulletList, EmptyState, ErrorBanner, Field, LoadingState, PageHeader, ResultToolbar, Section, Select, SubmitButton } from "@/components/ui";
import { useLocale } from "@/components/LocaleProvider";
import { gradeOptions, languageOptions, validateGap } from "@/lib/validation";
import { gradeLabel, makeT, outputLocale } from "@/lib/dict";
import { docToText, downloadDoc, gapToDoc } from "@/lib/export";
import type { GapAnalysis } from "@/lib/types";

const initial = { grade: "Grade 5", subject: "", topic: "", data: "", language: "Turkish" };
const SEV = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-sky-50 text-sky-700 border-sky-200",
} as const;

const barColor = (p: number) => (p >= 70 ? "bg-green-500" : p >= 50 ? "bg-amber-400" : "bg-red-400");

export default function GapAnalyzerPage() {
  const { t } = useLocale();
  const [f, setF] = useState(initial);
  const [resultMeta, setResultMeta] = useState(initial);
  const [formError, setFormError] = useState<string | null>(null);
  const { data, loading, error, run, regenerate } = useGenerate<GapAnalysis>("/api/gap-analysis");
  const set = (k: keyof typeof initial) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const v = validateGap(f, t);
    if (v.error !== undefined) return setFormError(v.error);
    setFormError(null);
    setResultMeta(f);
    void run(v.value);
  }
  const m = resultMeta;
  const outT = makeT(outputLocale(m.language));
  const doc = data ? gapToDoc(data, `${gradeLabel(outT, m.grade)} · ${m.subject}`, outT, outputLocale(m.language)) : null;
  const counts = data ? (["high", "medium", "low"] as const).map((s) => ({ s, n: data.gaps.filter((g) => g.severity === s).length })) : [];
  const totalGaps = data?.gaps.length ?? 0;

  return (
    <div>
      <PageHeader icon={LineChart} title={t("nav.gap")} description={t("gp.desc")} />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 print:hidden" noValidate>
          <Field label={t("f.grade")} required><Select value={f.grade} onChange={set("grade")} options={gradeOptions(t)} disabled={loading} /></Field>
          <Field label={t("f.subject")} required><input className="input" placeholder={t("lp.subjectPh")} value={f.subject} disabled={loading} onChange={(e) => set("subject")(e.target.value)} maxLength={100} /></Field>
          <Field label={t("f.topicOrObj")} required>
            <textarea className="input min-h-[72px]" value={f.topic} disabled={loading} onChange={(e) => set("topic")(e.target.value)} maxLength={2000} placeholder={t("gp.topicPh")} />
          </Field>
          <Field label={t("f.data")} required hint={t("gp.dataHint")}>
            <textarea className="input min-h-[200px] font-mono text-xs" value={f.data} disabled={loading} onChange={(e) => set("data")(e.target.value)} maxLength={30000}
              placeholder={t("gp.dataPh")} />
          </Field>
          <Field label={t("f.language")}><Select value={f.language} onChange={set("language")} options={languageOptions(t)} disabled={loading} /></Field>
          {formError && <ErrorBanner message={formError} />}
          <SubmitButton loading={loading} loadingText={t("gp.submitting")}>{t("gp.submit")}</SubmitButton>
        </form>

        <div className="min-w-0">
          {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
          {loading && !data ? <LoadingState text={t("gp.loading")} /> : null}
          {!data && !loading && <EmptyState icon={ClipboardPaste} title={t("gp.emptyTitle")} text={t("gp.emptyText")} />}
          {data && doc && (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <ResultToolbar getText={() => docToText(doc)} onDownload={() => downloadDoc(doc)} onRegenerate={regenerate} loading={loading} />
              <div className="space-y-4">
                <Section title={t("s.summary")} icon={LineChart}>
                  <p className="text-sm leading-relaxed text-slate-700">{data.summary}</p>
                  {totalGaps > 0 && (
                    <div className="mt-4">
                      <p className="mb-1.5 text-xs text-slate-400">{t("gp.gapsByPriority")}</p>
                      <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={counts.map((c) => t(`sev.count.${c.s}` as "sev.count.high", { n: c.n })).join(", ")}>
                        {counts.map(({ s, n }) => n > 0 && <div key={s} style={{ width: `${(n / totalGaps) * 100}%` }} className={s === "high" ? "bg-red-400" : s === "medium" ? "bg-amber-400" : "bg-sky-400"} />)}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">{counts.map((c) => t(`sev.count.${c.s}` as "sev.count.high", { n: c.n })).join(" · ")}</p>
                    </div>
                  )}
                  <p className="mt-4 flex gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />{data.dataLimitations}</p>
                </Section>

                <Section title={t("s.objectives")} icon={Target}>
                  <div className="space-y-4">
                    {data.objectiveMastery.map((o, i) => (
                      <div key={i}>
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-sm font-medium text-slate-900">{o.objective}</p>
                          <span className="shrink-0 text-sm tabular-nums text-slate-500">{o.masteryPercent != null ? `${o.masteryPercent}%` : t("gp.na")}</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={o.masteryPercent ?? undefined} aria-valuemin={0} aria-valuemax={100}>
                          {o.masteryPercent != null && <div className={`h-full rounded-full ${barColor(o.masteryPercent)}`} style={{ width: `${o.masteryPercent}%` }} />}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{o.evidence}</p>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title={t("s.gaps")} icon={AlertTriangle}>
                  <div className="space-y-3">
                    {data.gaps.map((g, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 p-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-slate-900">{g.title}</p>
                          <span className={`rounded-full border px-2 py-0.5 text-xs ${SEV[g.severity] ?? SEV.low}`}>{t(`sev.${g.severity}` as "sev.high")}</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">{g.description}</p>
                      </div>
                    ))}
                  </div>
                </Section>

                <Section title={t("s.misconceptions")} icon={Puzzle}>
                  {data.misconceptions.length === 0 ? <p className="text-sm text-slate-500">{t("gp.noMisconceptions")}</p> : (
                    <div className="space-y-3">
                      {data.misconceptions.map((m, i) => (
                        <div key={i}><p className="text-sm font-medium text-slate-900">{m.misconception}</p><p className="text-sm text-slate-500">{m.evidence}</p></div>
                      ))}
                    </div>
                  )}
                </Section>

                <Section title={t("s.activities")} icon={Sparkles}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {data.activities.map((a, i) => (
                      <div key={i} className="rounded-xl bg-brand-50/60 p-3.5"><p className="text-sm font-medium text-slate-900">{a.title}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{a.description}</p></div>
                    ))}
                  </div>
                </Section>

                <Section title={t("s.recommendations")} icon={HandHeart}>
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
