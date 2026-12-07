import { ASSISTANT_TOOLS } from "./assistantTools.ts";
import { appendPart, readEvents, type AssistantContent, type AssistantPart, type GeminiChunk } from "./geminiStream.ts";

export type { AssistantContent, AssistantPart } from "./geminiStream.ts";

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models";
/**
 * Fixed to a free-tier model with the largest free request allowance. Not configurable on purpose,
 * so no environment setting can switch the assistant to a paid model.
 */
const MODEL = "gemini-3.5-flash-lite";
/** Analysis replies may need longer; 90s still fails closed on hang. */
const TIMEOUT_MS = 90_000;

/**
 * One streamed generateContent call. `onText` receives each piece of answer text as Gemini sends
 * it; the full turn is returned at the end so the browser can send it back with signatures intact.
 */
export async function streamTurn(
  systemInstruction: string,
  contents: AssistantContent[],
  onText: (text: string) => void,
): Promise<AssistantContent> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set.");

  const response = await fetch(
    `${GEMINI_URL}/${MODEL}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        tools: ASSISTANT_TOOLS,
        generationConfig: { temperature: 0.35, maxOutputTokens: 4096 },
      }),
    },
  );

  if (response.status === 429) throw new Error("FREE_QUOTA");
  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as GeminiChunk | null;
    throw new Error(data?.error?.message ?? `Gemini returned ${response.status}.`);
  }

  let parts: AssistantPart[] = [];
  for await (const chunk of readEvents(response.body)) {
    if (chunk.error) throw new Error(chunk.error.message ?? "Gemini stopped answering.");
    if (chunk.promptFeedback?.blockReason) {
      throw new Error("That message was blocked. Try rephrasing it.");
    }
    for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
      if (part.text && !part.thought) onText(part.text);
      parts = appendPart(parts, part);
    }
  }

  const kept = parts.filter(
    (part) => part.functionCall || part.thoughtSignature || part.text,
  );
  if (!kept.length) {
    throw new Error("The assistant had no answer. Try asking another way.");
  }
  return { role: "model", parts: kept };
}
