# Learnify

**AI-powered tools for smarter teaching.**

🔗 **Live demo:** https://learnify-sandy.vercel.app

Learnify is a teaching workspace with three connected AI tools, built for teachers:

1. **Lesson Planner**: structured lesson plans (objectives, materials, warm-up, activities, engagement, assessment, conclusion, homework).
2. **Assessment Generator**: multiple-choice, true/false and open-ended questions with correct answers, explanations, objective mapping and a show/hide answer key.
3. **Learning Gap Analyzer**: analyzes student data the teacher pastes in and reports performance summary, gaps, objective mastery, misconceptions, activities and support recommendations. It only uses the data provided and states its limitations.

The interface is available in **English and Turkish** (switch with the TR/EN toggle; the choice is remembered in the browser, and Turkish browsers default to Turkish). Generated content defaults to Turkish, with an English option in every tool. The output language is independent of the interface language.
Every tool supports copy, print, download (standalone printable HTML) and "generate another".

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Lucide icons · Google Gemini via the official `@google/genai` SDK · Vercel

All AI calls run in server-side API routes (`app/api/*`). The API key never reaches the browser.
Gemini is asked for JSON constrained by a response schema, and all inputs are validated on both client and server.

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

## Production build

```bash
npm run build && npm start
```

## Deploy to Vercel

1. Push this project to a Git repository (never commit `.env*` files; they are git-ignored).
2. In Vercel choose **Add New → Project** and import the repo. Framework preset: Next.js (auto-detected).
3. Under **Settings → Environment Variables** add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) for Production and Preview.
4. Deploy. Or via CLI: `npx vercel` then `npx vercel --prod`.

API routes set `maxDuration = 60`. Hobby-plan limits may be lower than that; generations normally finish in 10–30 seconds.

## Project structure

```
app/
  page.tsx                    Dashboard
  lesson-planner/             Tool 1 UI
  assessment-generator/       Tool 2 UI
  gap-analyzer/               Tool 3 UI
  api/{lesson-plan,assessment,gap-analysis}/route.ts
components/                   AppShell (nav), LocaleProvider/LanguageSwitch, Logo, shared UI
hooks/useGenerate.ts          Request state + duplicate-submit guard
lib/
  gemini.ts                   Gemini client + error mapping
  prompts.ts                  Prompts and response schemas
  validation.ts               Shared input validation (translatable messages)
  dict.ts                     English/Turkish UI dictionary
  route-helper.ts             Shared API-route handler
  export.ts                   Copy / printable-HTML export
```

## Notes

- No authentication, database or payments. Nothing is stored; results live in the browser until you leave the page.
- Don't paste identifying student information you aren't permitted to share with a third-party AI service.
