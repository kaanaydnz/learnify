"use client";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Lightbulb, MessageCircleQuestion, RotateCcw, Sparkles } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { ErrorBanner, Field, Select } from "@/components/ui";
import { CHAT_LIMITS, GRADES, gradeOptions } from "@/lib/validation";
import { gradeLabel } from "@/lib/dict";
import { postJSON } from "@/lib/client-api";
import type { ChatMode, ChatReply } from "@/lib/types";

interface Msg { id: string; role: "user" | "assistant" | "notice"; content: string; mode?: ChatMode }
interface Session { started: boolean; grade: string; topic: string; messages: Msg[] }

const STORAGE_KEY = "learnify-chat-v1"; // sessionStorage: history lives for this browser tab only
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function readSession(): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Session> | null;
    if (!s || typeof s.topic !== "string" || typeof s.grade !== "string" || !GRADES.includes(s.grade) || !Array.isArray(s.messages)) return null;
    const messages = s.messages.filter((m): m is Msg =>
      !!m && typeof m.content === "string" && typeof m.id === "string" && ["user", "assistant", "notice"].includes(m.role));
    return { started: !!s.started && !!s.topic, grade: s.grade, topic: s.topic, messages };
  } catch { return null; }
}

export default function StudentChatPage() {
  const { t, locale } = useLocale();
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [grade, setGrade] = useState("Grade 5");
  const [topic, setTopic] = useState("");
  const [topicDraft, setTopicDraft] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  const busy = useRef(false);
  const epoch = useRef(0); // bumps on "New chat" so a late reply from the old chat is ignored
  const scroller = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // Restore / persist the session so history survives navigation and reloads within the tab.
  useEffect(() => {
    const s = readSession();
    if (s) { setStarted(s.started); setGrade(s.grade); setTopic(s.topic); setTopicDraft(s.topic); setMessages(s.messages); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ started, grade, topic, messages } satisfies Session)); } catch { /* storage unavailable */ }
  }, [ready, started, grade, topic, messages]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, error, started]);
  useEffect(() => { if (input === "" && box.current) box.current.style.height = "auto"; }, [input]);

  const chatMessages = messages.filter((m) => m.role !== "notice");
  const lastChat = chatMessages[chatMessages.length - 1];
  const needsReply = !loading && lastChat?.role === "user"; // a student message that never got an answer
  const hasChat = chatMessages.length > 0;

  const request = useCallback(async (history: Msg[]) => {
    if (busy.current) return;
    busy.current = true;
    const mine = epoch.current;
    setLoading(true);
    setError(null);
    try {
      const result = await postJSON<ChatReply>("/api/chat", {
        grade, topic, language: locale === "tr" ? "Turkish" : "English", uiLocale: locale,
        messages: history.filter((m) => m.role !== "notice").slice(-CHAT_LIMITS.history).map(({ role, content }) => ({ role, content })),
      }, t);
      if (epoch.current !== mine) return;
      setMessages((p) => [...p, { id: uid(), role: "assistant", content: result.reply, mode: result.mode }]);
    } catch (e) {
      if (epoch.current === mine) setError(e instanceof Error ? e.message : t("err.generic"));
    } finally {
      if (epoch.current === mine) { busy.current = false; setLoading(false); }
    }
  }, [grade, topic, locale, t]);

  function send(raw: string) {
    const text = raw.trim();
    if (!text || loading || busy.current) return;
    if (text.length > CHAT_LIMITS.userMessage) return setError(t("v.max", { label: t("ch.message"), max: CHAT_LIMITS.userMessage }));
    const next = [...messages, { id: uid(), role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    void request(next);
  }

  function start(e: React.FormEvent) {
    e.preventDefault();
    const v = topicDraft.trim();
    if (!v) return setSetupError(t("v.required", { label: t("f.topic") }));
    if (v.length > CHAT_LIMITS.topic) return setSetupError(t("v.max", { label: t("f.topic"), max: CHAT_LIMITS.topic }));
    setSetupError(null);
    setTopic(v); setTopicDraft(v); setStarted(true);
  }

  const notice = (content: string) => setMessages((p) => [...p, { id: uid(), role: "notice", content }]);

  function commitTopic() {
    const v = topicDraft.trim().slice(0, CHAT_LIMITS.topic);
    if (!v) return setTopicDraft(topic); // never allow an empty topic mid-chat
    setTopicDraft(v);
    if (v === topic) return;
    setTopic(v);
    if (hasChat) notice(t("ch.topicChanged", { topic: v }));
  }

  function changeGrade(g: string) {
    if (g === grade) return;
    setGrade(g);
    if (hasChat) notice(t("ch.gradeChanged", { grade: gradeLabel(t, g) }));
  }

  function newChat() {
    epoch.current += 1; busy.current = false;
    setMessages([]); setInput(""); setError(null); setLoading(false);
    setStarted(false); // back to topic / grade selection
  }

  if (!ready) return <div className="card h-[420px] animate-pulse bg-slate-50" aria-hidden />;

  /* ---------- Step 1: pick topic + grade ---------- */
  if (!started) {
    const suggestions = [t("ch.sug1"), t("ch.sug2"), t("ch.sug3"), t("ch.sug4")];
    return (
      <div className="card mx-auto mt-2 max-w-xl p-6 sm:mt-10 sm:p-8">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><MessageCircleQuestion className="h-6 w-6" aria-hidden /></span>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t("ch.setupTitle")}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{t("ch.setupText")}</p>
        <form onSubmit={start} className="mt-6 space-y-4" noValidate>
          <Field label={t("f.topic")} required>
            <input className="input" value={topicDraft} maxLength={CHAT_LIMITS.topic} placeholder={t("ch.topicPh")} autoFocus
              onChange={(e) => setTopicDraft(e.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2" aria-label={t("f.topic")}>
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => { setTopicDraft(s); setSetupError(null); }}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700">
                {s}
              </button>
            ))}
          </div>
          <Field label={t("f.grade")} required><Select value={grade} onChange={setGrade} options={gradeOptions(t)} /></Field>
          {setupError && <ErrorBanner message={setupError} />}
          <button type="submit" className="btn-primary w-full">{t("ch.start")}</button>
        </form>
      </div>
    );
  }

  /* ---------- Step 2: chat ---------- */
  const starters = [t("ch.starter1", { topic }), t("ch.starter2", { topic }), t("ch.starter3", { topic })];

  return (
    <div className="card flex h-[calc(100dvh-8rem)] min-h-[440px] flex-col overflow-hidden lg:h-[calc(100dvh-3rem)]">
      <div className="border-b border-slate-100 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="chat-topic" className="mb-1 block text-[11px] font-medium text-slate-500">{t("f.topic")}</label>
            <input id="chat-topic" className="input py-2" value={topicDraft} maxLength={CHAT_LIMITS.topic}
              onChange={(e) => setTopicDraft(e.target.value)} onBlur={commitTopic}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commitTopic(); box.current?.focus(); } }} />
          </div>
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
              <label htmlFor="chat-grade" className="mb-1 block text-[11px] font-medium text-slate-500">{t("f.grade")}</label>
              <select id="chat-grade" className="input py-2" value={grade} onChange={(e) => changeGrade(e.target.value)}>
                {gradeOptions(t).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <button type="button" className="btn-secondary shrink-0 py-2" onClick={newChat} title={t("ch.newChat")}>
              <RotateCcw className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">{t("ch.newChat")}</span>
              <span className="sr-only sm:hidden">{t("ch.newChat")}</span>
            </button>
          </div>
        </div>
      </div>

      <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto bg-slate-50/50 px-3 py-4 sm:px-5" role="log" aria-live="polite" aria-label={t("ch.aria.log")}>
        {messages.length === 0 && (
          <div className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500"><Sparkles className="h-6 w-6" aria-hidden /></span>
            <h2 className="font-medium text-slate-800">{t("ch.emptyTitle")}</h2>
            <p className="mt-1 text-sm text-slate-500">{t("ch.emptyText")}</p>
            <div className="mt-5 flex flex-col gap-2 self-stretch">
              {starters.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} disabled={loading}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left text-sm text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          if (m.role === "notice") return <p key={m.id} className="text-center text-xs text-slate-400">{m.content}</p>;
          if (m.role === "user") {
            return (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-sm leading-relaxed text-white">{m.content}</div>
              </div>
            );
          }
          return (
            <div key={m.id} className="flex items-start gap-2.5">
              <Avatar />
              <div className="max-w-[85%] break-words rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-2.5 text-sm leading-relaxed text-slate-800">
                {m.mode === "guided_hint" && (
                  <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                    <Lightbulb className="h-3 w-3" aria-hidden /> {t("ch.hintBadge")}
                  </span>
                )}
                <RichText text={m.content} />
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-2.5" role="status">
            <Avatar />
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
              <span className="flex gap-1" aria-hidden>
                {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-400" style={{ animationDelay: `${d}ms` }} />)}
              </span>
              {t("ch.thinking")}
            </div>
          </div>
        )}

        {(error || needsReply) && !loading && (
          <div className="space-y-2">
            <ErrorBanner message={error ?? t("err.generic")} />
            {needsReply && (
              <button type="button" className="btn-secondary" onClick={() => void request(messages)}>
                <RotateCcw className="h-4 w-4" aria-hidden /> {t("ch.retry")}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 bg-white p-3 sm:p-4">
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2">
          <textarea ref={box} rows={1} className="input max-h-36 min-h-[44px] resize-none" value={input} maxLength={CHAT_LIMITS.userMessage}
            placeholder={t("ch.placeholder")} aria-label={t("ch.message")} disabled={loading}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 144)}px`;
            }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }} />
          <button type="submit" className="btn-primary h-11 w-11 shrink-0 !p-0" disabled={loading || !input.trim()} aria-label={t("ch.send")}>
            <ArrowUp className="h-5 w-5" aria-hidden />
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] leading-snug text-slate-400">{t("ch.disclaimer")}</p>
      </div>
    </div>
  );
}

function Avatar() {
  return <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Sparkles className="h-4 w-4" aria-hidden /></span>;
}

function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
        p.length > 4 && p.startsWith("**") && p.endsWith("**") ? <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>)}
    </>
  );
}

/** Minimal, safe renderer: paragraphs, "- " bullets and **bold**. No HTML is ever injected. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) {
          return (
            <ul key={i} className={`space-y-1 ${i ? "mt-2" : ""}`}>
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" /><span><Inline text={l.replace(/^\s*[-•*]\s+/, "")} /></span></li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className={i ? "mt-2" : ""}>
            {lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={l} /></Fragment>)}
          </p>
        );
      })}
    </>
  );
}
