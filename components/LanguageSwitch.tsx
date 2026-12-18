"use client";
import { Languages } from "lucide-react";
import { useLocale } from "./LocaleProvider";

export default function LanguageSwitch() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-medium" role="group" aria-label={t("lang.label")}>
      <Languages className="ml-2 h-3.5 w-3.5 text-slate-400" aria-hidden />
      {(["tr", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLocale(l)} aria-pressed={locale === l}
          className={`rounded-lg px-2.5 py-1.5 transition ${locale === l ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
