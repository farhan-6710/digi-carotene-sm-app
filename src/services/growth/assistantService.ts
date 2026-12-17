import { ORGANIC_TOOL_DECLARATIONS } from "@/features/growth-and-analytics/assistant/constants/assistantOrganicTools";
import { PAID_TOOL_DECLARATIONS } from "@/features/growth-and-analytics/assistant/constants/assistantPaidTools";
import { buildAssistantInstructions } from "@/features/growth-and-analytics/assistant/utils/buildAssistantInstructions";
import { appendPart, readEvents } from "@/services/growth/geminiStream";
import { supabase, supabaseConfig } from "@/services/supabaseClient";
import type { AssistantContent, AssistantContext, AssistantPart } from "@/shared/types/assistant";

const PROXY_URL = `${supabaseConfig.url}/functions/v1/gemini-proxy`;
const UNAVAILABLE = "The assistant is unavailable right now. Try again in a moment.";
const OUT_OF_QUOTA = "The assistant has used today's free quota. Try again later.";
const SIGN_IN = "Sign in again to use the assistant.";
const GENERATION_CONFIG = { temperature: 0.35, maxOutputTokens: 4096 };
/** Run in the browser by `assistantToolRunnerService`; keep the names in sync. */
const TOOLS = [{ functionDeclarations: [...PAID_TOOL_DECLARATIONS, ...ORGANIC_TOOL_DECLARATIONS] }];

/**
 * One streamed model turn. The `gemini-proxy` edge function only adds the Gemini key.
 * Plain fetch, because supabase.functions.invoke waits for the whole body.
 */
export async function streamAssistantTurn(
  contents: AssistantContent[],
  context: AssistantContext,
  onText: (text: string) => void,
): Promise<AssistantContent> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error(SIGN_IN);

  const response = await fetch(PROXY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data.session.access_token}`,
      apikey: supabaseConfig.publishableKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: buildAssistantInstructions(context) }] },
      contents,
      tools: TOOLS,
      generationConfig: GENERATION_CONFIG,
    }),
  });
  if (response.status === 429) throw new Error(OUT_OF_QUOTA);
  if (response.status === 401) throw new Error(SIGN_IN);
  if (!response.ok || !response.body) throw new Error(UNAVAILABLE);

  let parts: AssistantPart[] = [];
  for await (const chunk of readEvents(response.body)) {
    if (chunk.error) throw new Error(UNAVAILABLE);
    if (chunk.promptFeedback?.blockReason) {
      throw new Error("That message was blocked. Try rephrasing it.");
    }
    for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
      if (part.text && !part.thought) onText(part.text);
      parts = appendPart(parts, part);
    }
  }

  const kept = parts.filter((part) => part.functionCall || part.thoughtSignature || part.text);
  if (!kept.length) throw new Error(UNAVAILABLE);
  return { role: "model", parts: kept };
}
