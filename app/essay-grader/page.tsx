"use client";
import { Fragment, useState } from "react";
import { FileText, Gauge, PenLine, Quote, Sparkles } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import { useLocale } from "@/components/LocaleProvider";
import CopyButton from "@/components/CopyButton";
import { EmptyState, ErrorBanner, Field, LoadingState, PageHeader, ResultToolbar, Section, Select, SubmitButton } from "@/components/ui";
import { ESSAY_LIMITS, gradeOptions, validateEssay } from "@/lib/validation";
import { gradeLabel, makeT, outputLocale, type Locale } from "@/lib/dict";
import { docToText, downloadDoc, essayToDoc } from "@/lib/export";
import type { EssayCriterion, EssayFeedback } from "@/lib/types";

const crit = (t: ReturnType<typeof makeT>, c: EssayCriterion) => t(`es.crit.${c}` as "es.crit.argument");

function tone(score: number) {
  if (score >= 8) return { bar: "bg-emerald-500", text: "text-emerald-700" };
  if (score >= 6) return { bar: "bg-brand-500", text: "text-brand-700" };
  if (score >= 4) return { bar: "bg-amber-500", text: "text-amber-700" };
  return { bar: "bg-rose-500", text: "text-rose-700" };
}

const TYPE_STYLE = {
  strength: { chip: "bg-emerald-50 text-emerald-700", border: "border-emerald-300", mark: "bg-emerald-100 decoration-emerald-400" },
  improvement: { chip: "bg-amber-50 text-amber-700", border: "border-amber-300", mark: "bg-amber-100 decoration-amber-400" },
} as const;

export default function EssayGraderPage() {
  const { t, locale } = useLocale();
  const [essay, setEssay] = useState("");
  const [grade, setGrade] = useState("");
  const [prompt, setPrompt] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  // Snapshot of what was graded, so editing the form afterwards never desyncs the displayed result.
  const [graded, setGraded] = useState<{ essay: string; grade: string; locale: Locale } | null>(null);
  const { data, loading, error, run, regenerate } = useGenerate<EssayFeedback>("/api/essay");

  const words = essay.trim() ? essay.trim().split(/\s+/).length : 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    const v = validateEssay({ essay, grade, prompt, language: locale === "tr" ? "Turkish" : "English" }, t);
    if (v.error !== undefined) return setFormError(v.error);
    setFormError(null);
    setGraded({ essay: v.value.essay, grade: v.value.grade, locale });
    void run({ ...v.value, uiLocale: locale });
  }

  const outT = makeT(graded ? graded.locale : outputLocale(locale === "tr" ? "Turkish" : "English"));
  const doc = data && graded
    ? essayToDoc(data, [graded.grade && gradeLabel(outT, graded.grade), outT("es.words", { n: graded.essay.trim().split(/\s+/).length })].filter(Boolean).join(" · "), outT, graded.locale)
    : null;

  return (
    <div>
      <PageHeader icon={PenLine} title={t("nav.essay")} description={t("es.desc")} />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5 print:hidden" noValidate>
          <Field label={t("f.gradeOptional")}>
            <Select value={grade} onChange={setGrade} disabled={loading}
              options={[{ value: "", label: t("es.notSpecified") }, ...gradeOptions(t)]} />
          </Field>
          <Field label={t("f.essayPrompt")}>
            <input className="input" placeholder={t("es.promptPh")} value={prompt} disabled={loading} maxLength={ESSAY_LIMITS.prompt} onChange={(e) => setPrompt(e.target.value)} />
          </Field>
          <Field label={t("f.essay")} required hint={`${t("es.words", { n: words })} · ${essay.length}/${ESSAY_LIMITS.essay}`}>
            <textarea className="input min-h-[260px] leading-relaxed" placeholder={t("es.essayPh")} value={essay} disabled={loading}
              maxLength={ESSAY_LIMITS.essay} onChange={(e) => setEssay(e.target.value)} />
          </Field>
          <p className="text-xs text-slate-400">{t("es.langHint", { lang: t(locale === "tr" ? "lang.Turkish" : "lang.English") })}</p>
          {formError && <ErrorBanner message={formError} />}
          <SubmitButton loading={loading} loadingText={t("es.submitting")}>{t("es.submit")}</SubmitButton>
        </form>

        <div className="min-w-0">
          {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
          {loading && !data ? <LoadingState text={t("es.loading")} /> : null}
          {!data && !loading && <EmptyState icon={PenLine} title={t("es.emptyTitle")} text={t("es.emptyText")} />}
          {data && doc && graded && (
            <div className={loading ? "opacity-60 transition" : "transition"}>
              <ResultToolbar getText={() => docToText(doc)} onDownload={() => downloadDoc(doc)} onRegenerate={regenerate} loading={loading}
                extra={<CopyButton getText={() => data.summary} label={t("es.copySummary")} copiedLabel={t("es.summaryCopied")} failedLabel={t("c.copyFailed")} />} />
              <div className="space-y-4">
                <Scores data={data} />
                <Passages data={data} />
                <Annotated data={data} essay={graded.essay} />
                <section className="card border-brand-200 bg-brand-50/40 p-5 sm:p-6 break-inside-avoid">
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700"><Sparkles className="h-4 w-4" aria-hidden />{t("es.studentSummary")}</h2>
                      <p className="mt-1 text-xs text-slate-500">{t("es.shareHint")}</p>
                    </div>
                    <CopyButton className="btn-primary print:hidden" getText={() => data.summary} label={t("es.copySummary")} copiedLabel={t("es.summaryCopied")} failedLabel={t("c.copyFailed")} />
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{data.summary}</p>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Scores({ data }: { data: EssayFeedback }) {
  const { t } = useLocale();
  const o = tone(data.overall);
  return (
    <Section title={t("es.scores")} icon={Gauge}>
      <div className="mb-5 flex items-baseline gap-2">
        <span className={`text-4xl font-semibold tracking-tight ${o.text}`}>{data.overall}</span>
        <span className="text-sm text-slate-400">/ 10</span>
        <span className="ml-2 text-sm font-medium text-slate-600">{t("es.overall")}</span>
      </div>
      <div className="space-y-4">
        {data.criteria.map((c) => {
          const s = tone(c.score);
          return (
            <div key={c.criterion}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900">{crit(t, c.criterion)}</span>
                <span className={`font-semibold ${s.text}`}>{c.score}<span className="font-normal text-slate-400"> / 10</span></span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${crit(t, c.criterion)}: ${c.score}/10`}>
                <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${c.score * 10}%` }} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{c.justification}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Passages({ data }: { data: EssayFeedback }) {
  const { t } = useLocale();
  return (
    <Section title={t("es.inline")} icon={Quote}>
      <ol className="space-y-5">
        {data.inline.map((x, i) => {
          const st = TYPE_STYLE[x.type];
          return (
            <li key={i} id={`passage-${i + 1}`} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${st.chip}`}>{t(x.type === "strength" ? "es.strength" : "es.improve")}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{crit(t, x.criterion)}</span>
                </div>
                <blockquote className={`border-l-4 ${st.border} bg-slate-50 py-2 pl-3 pr-2 text-sm italic leading-relaxed text-slate-700`}>“{x.quote}”</blockquote>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{x.comment}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  <span className="font-medium text-brand-700">{t("es.suggestion")}: </span>{x.suggestion}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

/** The submitted essay with each quoted passage highlighted at its exact position. */
function Annotated({ data, essay }: { data: EssayFeedback; essay: string }) {
  const { t } = useLocale();
  const parts: React.ReactNode[] = [];
  let pos = 0;
  data.inline.forEach((x, i) => {
    if (x.start < pos || x.end > essay.length) return;
    parts.push(<Fragment key={`t${i}`}>{essay.slice(pos, x.start)}</Fragment>);
    parts.push(
      <a key={`m${i}`} href={`#passage-${i + 1}`} className={`rounded px-0.5 underline decoration-2 underline-offset-2 ${TYPE_STYLE[x.type].mark}`}>
        {essay.slice(x.start, x.end)}<sup className="ml-0.5 text-[10px] font-semibold text-slate-600">{i + 1}</sup>
      </a>,
    );
    pos = x.end;
  });
  parts.push(<Fragment key="end">{essay.slice(pos)}</Fragment>);
  return (
    <details open className="card group break-inside-avoid p-5 sm:p-6">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700">
        <FileText className="h-4 w-4" aria-hidden />{t("es.annotated")}
      </summary>
      <div className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{parts}</div>
    </details>
  );
}
