// Gemini sends its reply in small parts, each on a line that starts with "data:"

// Gives each part of the reply. A line, or one letter, can be cut in two on the way
export async function* readReply(body) {
  const decoder = new TextDecoder();
  let unfinished = "";
  for await (const bytes of body) {
    const lines = (unfinished + decoder.decode(bytes, { stream: true })).split(/\r?\n/);
    unfinished = lines.pop();
    for (const line of lines) {
      if (line.startsWith("data:")) yield JSON.parse(line.slice(5));
    }
  }
  if (unfinished.startsWith("data:")) yield JSON.parse(unfinished.slice(5));
}

const isPlainText = (part) => typeof part.text === "string" && !part.functionCall && !part.thought;

// Joins plain text to the text before it. Every other part stays exactly as it came: Gemini wants to see its
// thoughtSignature and functionCall again in the next call
export function appendPart(parts, part) {
  const last = parts.at(-1);
  if (last && isPlainText(last) && !last.thoughtSignature && isPlainText(part)) {
    return [...parts.slice(0, -1), { ...last, ...part, text: `${last.text}${part.text}` }];
  }
  return [...parts, part];
}
