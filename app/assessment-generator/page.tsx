"use client";
import { useState } from "react";
import { ClipboardList, Eye, EyeOff, KeyRound } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import { useLocale } from "@/components/LocaleProvider";
import { EmptyState, ErrorBanner, Field, LoadingState, PageHeader, ResultToolbar, Select, SubmitButton } from "@/components/ui";
import { QUESTION_TYPES, difficultyOptions, gradeOptions, languageOptions, validateAssessment } from "@/lib/validation";
import { gradeLabel, makeT, outputLocale } from "@/lib/dict";
import { assessmentToDoc, docToText, downloadDoc } from "@/lib/export";
import type { Assessment, QuestionType } from "@/lib/types";

const initial = { grade: "Grade 5", subject: "", topic: "", objectives: "", questionCount: "10", difficulty: "Medium", language: "Turkish" };

export default function AssessmentPage() {
  const { t } = useLocale();
  const [f, setF] = useState(initial);
  const [resultMeta, setResultMeta] = useState(initial);
  const [types, setTypes] = useState<QuestionType[]>(["multiple_choice"]);
  const [showKey, setShowKey] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const { data, loading, error, run, regenerate } = useGenerate<Assessment>("/api/assessment");
  const set = (k: keyof typeof initial) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const toggle = (x: QuestionType) => setTypes((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const v = validateAssessment({ ...f, questionCount: Number(f.questionCount), questionTypes: types }, t);
    if (v.error !== undefined) return setFormError(v.error);
    setFormError(null);
    setResultMeta(f);
    void run(v.value);
  }

  const m = resultMeta;
  const meta = (tr: typeof t) => `${gradeLabel(tr, m.grade)} · ${m.subject} · ${m.topic} · ${tr(`diff.${m.difficulty}` as "diff.Easy")}`;
  const outT = makeT(outputLocale(m.language));
  const doc = data ? assessmentToDoc(data, meta(outT), showKey, outT, outputLocale(m.language)) : null;

  return (
    <div>
      <PageHeader icon={ClipboardList} title={t("nav.assessment")} description={t("ap.desc")} />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 print:hidden" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("f.grade")} required><Select value={f.grade} onChange={set("grade")} options={gradeOptions(t)} disabled={loading} /></Field>
            <Field label={t("f.questionsShort")} required>
              <input type="number" min={1} max={30} className="input" value={f.questionCount} disabled={loading} onChange={(e) => set("questionCount")(e.target.value)} />
            </Field>
          </div>
          <Field label={t("f.subject")} required><input className="input" placeholder={t("lp.subjectPh")} value={f.subject} disabled={loading} onChange={(e) => set("subject")(e.target.value)} maxLength={100} /></Field>
          <Field label={t("f.topic")} required><input className="input" placeholder={t("ap.topicPh")} value={f.topic} disabled={loading} onChange={(e) => set("topic")(e.target.value)} maxLength={200} /></Field>
          <Field label={t("f.objectivesShort")} required>
            <textarea className="input min-h-[96px]" value={f.objectives} disabled={loading} onChange={(e) => set("objectives")(e.target.value)} maxLength={2000} placeholder={t("ap.objPh")} />
          </Field>
          <fieldset>
            <legend className="label">{t("f.types")} <span className="text-brand-600">*</span></legend>
            <div className="flex flex-wrap gap-2">
              {QUESTION_TYPES.map(({ value }) => (
                <label key={value} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition ${types.includes(value) ? "border-brand-300 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                  <input type="checkbox" className="sr-only" checked={types.includes(value)} disabled={loading} onChange={() => toggle(value)} />{t(`qt.${value}` as "qt.open_ended")}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("f.difficulty")}><Select value={f.difficulty} onChange={set("difficulty")} options={difficultyOptions(t)} disabled={loading} /></Field>
            <Field label={t("f.language")}><Select value={f.language} onChange={set("language")} options={languageOptions(t)} disabled={loading} /></Field>
          </div>
          {formError && <ErrorBanner message={formError} />}
          <SubmitButton loading={loading} loadingText={t("ap.submitting")}>{t("ap.submit")}</SubmitButton>
        </form>

        <div className="min-w-0">
          {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
          {loading && !data ? <LoadingState text={t("ap.loading")} /> : null}
          {!data && !loading && <EmptyState icon={ClipboardList} title={t("ap.emptyTitle")} text={t("ap.emptyText")} />}
          {data && doc && (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <ResultToolbar getText={() => docToText(doc)} onDownload={() => downloadDoc(doc)} onRegenerate={regenerate} loading={loading}
                extra={<button className="btn-secondary" onClick={() => setShowKey((s) => !s)} aria-pressed={showKey}>{showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}{showKey ? t("ap.hideKey") : t("ap.showKey")}</button>} />
              <div className="card p-6">
                <p className="text-xs font-medium text-slate-400">{meta(t)}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{data.title}</h2>

                <ol className="mt-6 space-y-6">
                  {data.questions.map((q) => (
                    <li key={q.number} className="break-inside-avoid">
                      <div className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">{q.number}</span>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium leading-snug text-slate-900">{q.question}</p>
                          <p className="mt-1 text-xs text-slate-400">{t(`qt.${q.type}` as "qt.open_ended")} · {t("s.objective")}: {q.objective}</p>
                          {q.options.length > 0 && (
                            <ul className="mt-3 space-y-1.5">
                              {q.options.map((o, i) => {
                                const correct = showKey && o === q.correctAnswer;
                                return (
                                  <li key={i} className={`flex gap-2 rounded-lg border px-3 py-2 text-sm ${correct ? "border-green-300 bg-green-50 text-green-900" : "border-slate-200 text-slate-700"}`}>
                                    <span className="font-medium">{String.fromCharCode(65 + i)}.</span>{o}
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                          {q.type === "open_ended" && <div className="mt-3 h-16 rounded-lg border border-dashed border-slate-200" aria-hidden />}
                          {showKey && (
                            <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                              <p><span className="font-medium text-slate-900">{t("s.answer")}:</span> {q.correctAnswer}</p>
                              <p className="mt-1 text-slate-600">{q.explanation}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>

                {showKey && (
                  <div className="mt-8 border-t border-slate-100 pt-6">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700"><KeyRound className="h-4 w-4" />{t("s.answerKey")}</h3>
                    <div className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                      {data.questions.map((q) => (
                        <p key={q.number} className="text-slate-700"><span className="font-semibold text-slate-900">{q.number}.</span> {q.type === "multiple_choice" ? `${String.fromCharCode(65 + Math.max(0, q.options.indexOf(q.correctAnswer)))}) ` : ""}{q.correctAnswer}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
