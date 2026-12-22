/** Parsing of a streamed Gemini reply (server-sent events). */

function isPlainText(part) {
  return typeof part.text === "string" && !part.functionCall && !part.thought;
}

export function appendPart(parts, part) {
  const last = parts.at(-1);
  if (last && isPlainText(last) && !last.thoughtSignature && isPlainText(part)) {
    return [
      ...parts.slice(0, -1),
      { ...last, ...part, text: `${last.text}${part.text}` },
    ];
  }
  return [...parts, part];
}

export async function* readEvents(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split(/\r?\n/);
    buffer = done ? "" : (lines.pop() ?? "");
    for (const line of lines) {
      if (line.startsWith("data:")) yield JSON.parse(line.slice(5));
    }
    if (done) return;
  }
}
