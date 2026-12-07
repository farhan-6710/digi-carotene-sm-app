/** Gemini message shapes and SSE parsing. No Deno APIs, so it can be unit-tested. */
export interface AssistantPart {
  text?: string;
  thought?: boolean;
  thoughtSignature?: string;
  functionCall?: { id?: string; name: string; args?: Record<string, unknown> };
  functionResponse?: {
    id?: string;
    name: string;
    response: Record<string, unknown>;
  };
}

export interface AssistantContent {
  role: "user" | "model";
  parts: AssistantPart[];
}

export interface GeminiChunk {
  candidates?: { content?: { parts?: AssistantPart[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

function isPlainText(part: AssistantPart): boolean {
  return typeof part.text === "string" && !part.functionCall && !part.thought;
}

export function appendPart(parts: AssistantPart[], part: AssistantPart): AssistantPart[] {
  const last = parts.at(-1);
  if (last && isPlainText(last) && !last.thoughtSignature && isPlainText(part)) {
    return [
      ...parts.slice(0, -1),
      { ...last, ...part, text: `${last.text}${part.text}` },
    ];
  }
  return [...parts, part];
}

export async function* readEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<GeminiChunk> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split(/\r?\n/);
    buffer = done ? "" : (lines.pop() ?? "");
    for (const line of lines) {
      if (line.startsWith("data:")) yield JSON.parse(line.slice(5)) as GeminiChunk;
    }
    if (done) return;
  }
}
