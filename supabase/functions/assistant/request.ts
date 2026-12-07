/** Request checks and error wording for the assistant function. No Deno APIs, so it can be unit-tested. */
import type { AssistantContext } from "./assistantInstructions.ts";
import type { AssistantContent } from "./gemini.ts";

const MAX_CONTENTS = 40;
const MAX_TEXT = 4_000;

export type StreamEvent =
  | { type: "text"; text: string }
  | { type: "done"; content: AssistantContent }
  | { type: "error"; error: string };

export function friendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : "unknown";
  console.error("[assistant]", message);
  if (message.includes("GEMINI_API_KEY")) {
    return "The assistant is not configured yet.";
  }
  if (message === "FREE_QUOTA") {
    return "The assistant has used today's free quota. Try again later.";
  }
  if (message.startsWith("That message was blocked")) return message;
  return "The assistant is unavailable right now. Try again in a moment.";
}

export function parseBody(
  value: unknown,
): { contents: AssistantContent[]; context: AssistantContext } | null {
  if (!value || typeof value !== "object") return null;
  const { contents, context } = value as {
    contents?: unknown;
    context?: unknown;
  };
  if (
    !Array.isArray(contents) ||
    contents.length === 0 ||
    contents.length > MAX_CONTENTS
  ) {
    return null;
  }
  const validContents = contents.every(
    (content) =>
      content &&
      (content.role === "user" || content.role === "model") &&
      Array.isArray(content.parts) &&
      content.parts.length > 0 &&
      (content.role === "model" ||
        content.parts.every(
          (part: { text?: unknown }) =>
            typeof part.text !== "string" || part.text.length <= MAX_TEXT,
        )),
  );
  if (!validContents || !context || typeof context !== "object") return null;
  const raw = context as Record<string, unknown>;
  const safe = (field: unknown, max: number) =>
    typeof field === "string" ? field.slice(0, max) : "";
  return {
    contents: contents as AssistantContent[],
    context: {
      brandName: safe(raw.brandName, 60),
      assistantName: safe(raw.assistantName, 40),
      userName: safe(raw.userName, 80),
      today: safe(raw.today, 40),
      currentPath: safe(raw.currentPath, 300),
      adAccountId: safe(raw.adAccountId, 80),
      organicAccountId: safe(raw.organicAccountId, 80),
      campaignId: safe(raw.campaignId, 80),
      adsetId: safe(raw.adsetId, 80),
      adId: safe(raw.adId, 80),
      postId: safe(raw.postId, 80),
    },
  };
}
