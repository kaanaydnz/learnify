import { handleGenerate } from "@/lib/route-helper";
import { validateChat } from "@/lib/validation";
import { chatPrompt } from "@/lib/prompts";
import { AIError } from "@/lib/gemini";
import { makeT } from "@/lib/dict";
import type { ChatInput, ChatReply } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  return handleGenerate<ChatInput, ChatReply>(
    req,
    (b) => validateChat(b, makeT(b.uiLocale === "tr" ? "tr" : "en")),
    chatPrompt,
    (result) => {
      const reply = typeof result.reply === "string" ? result.reply.trim() : "";
      if (!reply) throw new AIError("The AI returned an empty response. Please try again.", 502, "empty");
      return { reply, mode: result.mode === "guided_hint" ? "guided_hint" : "explanation" };
    },
  );
}
