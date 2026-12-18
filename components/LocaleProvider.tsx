"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { makeT, type Locale, type Tr } from "@/lib/dict";

interface Ctx { locale: Locale; setLocale: (l: Locale) => void; t: Tr }
const LocaleContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "learnify-locale";

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* storage unavailable */ }
    if (saved === "en" || saved === "tr") setLocaleState(saved);
    else if (navigator.language?.toLowerCase().startsWith("tr")) setLocaleState("tr");
  }, []);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ }
  }, []);

  const value = useMemo(() => ({ locale, setLocale, t: makeT(locale) }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Ctx {
  const c = useContext(LocaleContext);
  if (!c) throw new Error("useLocale must be used inside LocaleProvider");
  return c;
}
