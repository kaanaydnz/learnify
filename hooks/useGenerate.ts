"use client";
import { useCallback, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { hasKey } from "@/lib/dict";

export function useGenerate<T>(endpoint: string) {
  const { t } = useLocale();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const last = useRef<unknown>(null);

  const run = useCallback(async (payload: unknown) => {
    if (busy.current) return; // prevent duplicate submissions
    busy.current = true;
    last.current = payload;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 504 || res.status === 408) throw new Error(t("err.timeout"));
        const key = `err.${json?.code}`;
        throw new Error(json?.code && hasKey(key) ? t(key) : json?.error ?? t("err.generic"));
      }
      setData(json.result as T);
    } catch (e) {
      setError(e instanceof TypeError ? t("err.network") : e instanceof Error ? e.message : t("err.generic"));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [endpoint, t]);

  const regenerate = useCallback(() => { if (last.current) void run(last.current); }, [run]);
  return { data, loading, error, run, regenerate };
}
