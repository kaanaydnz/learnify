"use client";
import { useCallback, useRef, useState } from "react";

export function useGenerate<T>(endpoint: string) {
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
        if (res.status === 504 || res.status === 408) throw new Error("The request took too long. Try fewer questions or a shorter input, then try again.");
        throw new Error(json?.error ?? "Something went wrong. Please try again.");
      }
      setData(json.result as T);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error. Please try again.");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [endpoint]);

  const regenerate = useCallback(() => { if (last.current) void run(last.current); }, [run]);
  return { data, loading, error, run, regenerate };
}
