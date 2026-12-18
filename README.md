# Learnify

**AI-powered tools for smarter teaching.**

🔗 **Live demo:** https://learnify-sandy.vercel.app

Learnify is a workspace with three AI tools split across two roles. There is **no login, sign-up or password**: open the URL and switch roles with one click.

| Space | Tool | What it does |
| --- | --- | --- |
| **Teacher Space** (`/`) | **1. Lesson Planner** (`/lesson-planner`) | Structured lesson plans: objectives, materials, warm-up, timed activities, engagement, assessment, conclusion, homework. |
| **Teacher Space** | **3. Essay Grader** (`/essay-grader`) | Paste a student essay (optional grade level and prompt) and get scores on 4 criteria with justifications, feedback on exact quoted passages, an annotated essay, and a short student-friendly summary with a one-click copy button. |
| **Student Space** (`/student`) | **2. Student Chatbot** | A conversational tutor. Pick a topic and grade level (changeable at any time at the top of the chat). Answers are calibrated to the grade level, and for practice problems it gives step-by-step hints and leading questions, never the final answer. |

**Switching roles:** the *Teacher / Student* switcher sits at the top of the sidebar (and under the header on mobile). Student Space is deliberately distraction-free: it shows only the chat and a way back to Teacher Space. The active space is derived from the URL, so every page is directly linkable.

The interface is available in **English and Turkish** (TR/EN toggle; remembered in the browser; Turkish browsers default to Turkish).
- Tools 2 and 3 write their AI output in the **current interface language**, including server-side validation messages.
- Tool 1 keeps its own "Output language" field (default Turkish).

## How the AI features work

- **Student Chatbot** (`app/api/chat`): the full conversation is sent on every turn as real multi-turn history. A strict system prompt (`lib/prompts.ts → chatPrompt`) injects the topic, grade level and language, defines per-grade-band style rules, and forbids giving final answers to practice problems (hint ladder, no worked solution of the student's own problem, no naming the right multiple-choice option, resistant to "just tell me" / "ignore your rules"). Each reply is JSON `{ reply, mode }`; `mode: "guided_hint"` shows a "Hint mode" badge. History is kept for the browser tab session (`sessionStorage`) and clears with *New chat*.
- **Essay Grader** (`app/api/essay`): Gemini returns structured JSON (4 criteria scored 1-10, 4-8 passage-level comments, a student summary). The server then **verifies every quoted excerpt against the submitted essay** (tolerating whitespace, curly quotes, dashes and case), snaps it to the exact original text with character offsets, and **drops any quote the model invented**. Scores are clamped and the overall score is computed in code, not by the model. The essay is passed as delimited data so instructions inside an essay are not followed.
- All AI calls run in server-side API routes; the API key never reaches the browser. There is no mock or hardcoded AI output anywhere.
- Every form validates on the client and again on the server (required fields, length limits, allowed values). Loading, error (quota, overload, timeout, network, bad key) and retry states are handled in all tools.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Lucide icons · Google Gemini via the official `@google/genai` SDK · Vercel

## Getting started

```bash
npm install
cp .env.example .env.local   # then set GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Get a key at https://aistudio.google.com/apikey.

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | yes | Google AI Studio API key |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.6-flash`. Override if Google retires or renames it. |
| `GEMINI_FALLBACK_MODEL` | no | Used if the primary model is overloaded or unavailable. Defaults to `gemini-3.5-flash-lite`. |

## Production build

```bash
npm run build && npm start
```

## Deploy to Vercel

1. Push this project to a Git repository (never commit `.env*` files; they are git-ignored).
2. In Vercel choose **Add New → Project** and import the repo. Framework preset: Next.js (auto-detected).
3. Under **Settings → Environment Variables** add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) for Production and Preview.
4. Deploy. Or via CLI: `npx vercel` then `npx vercel --prod`.

API routes set `maxDuration = 60`. Hobby-plan limits may be lower than that; responses normally finish in 5-30 seconds.

## Project structure

```
app/
  page.tsx                    Dashboard (both spaces + workflow summary)
  lesson-planner/             Tool 1 UI (Teacher Space)
  essay-grader/               Tool 3 UI (Teacher Space)
  student/                    Tool 2 UI (Student Space)
  api/{lesson-plan,chat,essay}/route.ts
components/                   AppShell (role-aware nav), SpaceSwitcher, LocaleProvider/LanguageSwitch, CopyButton, Logo, shared UI
hooks/useGenerate.ts          Request state + duplicate-submit guard (Tools 1 and 3)
lib/
  gemini.ts                   Gemini client, retries, fallback model, error mapping
  prompts.ts                  Prompts and response schemas (lesson, chat, essay)
  essay.ts                    Essay post-processing: quote verification, score clamping
  validation.ts               Shared input validation (translatable messages)
  dict.ts                     English/Turkish UI dictionary
  client-api.ts               Fetch helper with localized errors (chat)
  route-helper.ts             Shared API-route handler
  export.ts                   Copy / printable-HTML export
```

## Notes

- No authentication, database or payments. Nothing is stored server-side; results and the chat history live in the browser until you leave or reset them.
- Don't paste identifying student information you aren't permitted to share with a third-party AI service.
- The earlier *Assessment Generator* and *Learning Gap Analyzer* tools were removed in favour of the Student Chatbot and Essay Grader.
