"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** One-click copy with visible confirmation and a failure state (clipboard can be blocked). */
export default function CopyButton({ getText, label, copiedLabel, failedLabel, className = "btn-secondary" }: {
  getText: () => string; label: string; copiedLabel: string; failedLabel: string; className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let ok = true;
    try { await navigator.clipboard.writeText(getText()); } catch { ok = false; }
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" className={className} onClick={copy}>
      {state === "copied" ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      <span aria-live="polite">{state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label}</span>
    </button>
  );
}
