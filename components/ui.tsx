"use client";
import { AlertCircle, Check, Copy, Download, Loader2, Printer, RefreshCw, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { useLocale } from "./LocaleProvider";

export function PageHeader({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="mb-8 flex items-start gap-4 print:hidden">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
}

export function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}{required && <span className="text-brand-600"> *</span>}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export function Select({ value, onChange, options, disabled }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; disabled?: boolean }) {
  return (
    <select className="input" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><span>{message}</span>
    </div>
  );
}

export function SubmitButton({ loading, children, loadingText }: { loading: boolean; children: React.ReactNode; loadingText: string }) {
  return (
    <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {loading ? loadingText : children}
    </button>
  );
}

export function EmptyState({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center print:hidden">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500"><Icon className="h-6 w-6" aria-hidden /></span>
      <h2 className="font-medium text-slate-800">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>
    </div>
  );
}

export function LoadingState({ text }: { text: string }) {
  const { t } = useLocale();
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center" role="status" aria-live="polite">
      <Loader2 className="mb-4 h-7 w-7 animate-spin text-brand-500" aria-hidden />
      <p className="text-sm text-slate-600">{text}</p>
      <p className="mt-1 text-xs text-slate-400">{t("c.loadingHint")}</p>
    </div>
  );
}

export function ResultToolbar({ getText, onDownload, onRegenerate, loading, extra }: {
  getText: () => string; onDownload: () => void; onRegenerate: () => void; loading: boolean; extra?: React.ReactNode;
}) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setCopied(true); setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
      <button className="btn-secondary" onClick={copy}>
        {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
        {copied ? t("c.copied") : copyError ? t("c.copyFailed") : t("c.copy")}
      </button>
      <button className="btn-secondary" onClick={onDownload}><Download className="h-4 w-4" /> {t("c.download")}</button>
      <button className="btn-secondary" onClick={() => window.print()}><Printer className="h-4 w-4" /> {t("c.print")}</button>
      {extra}
      <button className="btn-secondary sm:ml-auto" onClick={onRegenerate} disabled={loading}>
        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> {loading ? t("c.generating") : t("c.regenerate")}
      </button>
    </div>
  );
}

export function Section({ title, icon: Icon, children }: { title: string; icon?: LucideIcon; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6 break-inside-avoid">
      <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700">
        {Icon && <Icon className="h-4 w-4" aria-hidden />}{title}
      </h2>
      {children}
    </section>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 text-sm leading-relaxed text-slate-700">
      {items.map((x, i) => (
        <li key={i} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />{x}</li>
      ))}
    </ul>
  );
}
