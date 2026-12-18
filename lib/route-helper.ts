import { NextResponse } from "next/server";
import type { Content, Schema } from "@google/genai";
import { AIError, generateJSON } from "./gemini";

type Validated<I> = { value: I; error?: undefined } | { value?: undefined; error: string };

export async function handleGenerate<I, R>(
  req: Request,
  validate: (body: Record<string, unknown>) => Validated<I>,
  build: (input: I) => { system: string; prompt: string; schema: Schema; contents?: Content[] },
  post?: (result: R, input: I) => R,
) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body.", code: "validation" }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request body.", code: "validation" }, { status: 400 });
  const v = validate(body as Record<string, unknown>);
  if (v.error !== undefined) return NextResponse.json({ error: v.error, code: "validation" }, { status: 400 });
  try {
    const { system, prompt, schema, contents } = build(v.value);
    let result: R = await generateJSON<R>({ system, prompt, schema, contents });
    if (post) result = post(result, v.value);
    return NextResponse.json({ result });
  } catch (e) {
    if (e instanceof AIError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
