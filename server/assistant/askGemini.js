import { providerError } from "../lib/providerError";
import { answerWithText } from "./geminiKey";
import { appendPart, readReply } from "./geminiReply";
import { ORGANIC_TOOL_TEXTS } from "./organicToolTexts";
import { PAID_TOOL_TEXTS } from "./paidToolTexts";

// A free model, fixed here so that nobody can pick a paid one
const GEMINI_ADDRESS =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse";
const TIMEOUT_MS = 90_000;
const SETTINGS = {
  tools: [{ functionDeclarations: [...PAID_TOOL_TEXTS, ...ORGANIC_TOOL_TEXTS] }],
  generationConfig: { temperature: 0.35, maxOutputTokens: 4096 },
};

const UNAVAILABLE = "The assistant is unavailable right now. Try again in a moment.";
const OUT_OF_QUOTA = "The Gemini API key has reached its limit. Try again later.";
const BLOCKED = "That message was blocked. Try rephrasing it.";

// Google answers a wrong or expired key with a 400 that names the reason, and a blocked one with a 401 or 403
const isKeyRefused = (status, text) => status === 401 || status === 403 || text.includes("API_KEY_INVALID");

// Reads the parts of the reply as they arrive. `onText` gets each piece of the answer, but not the thoughts
async function readParts(body, onText) {
  let parts = [];
  for await (const { error, promptFeedback, candidates } of readReply(body)) {
    if (error) throw new Error(`code ${error.code}`);
    if (promptFeedback?.blockReason) throw providerError(BLOCKED);
    for (const part of candidates?.[0]?.content?.parts ?? []) {
      if (part.text && !part.thought) onText(part.text);
      parts = appendPart(parts, part);
    }
  }
  return parts;
}

// Sends the chat to Gemini. `onText` gets each piece of the answer. Returns the whole reply for the history,
// which can also hold questions for our tools. `signal` stops the call. replaceHelp: the answer when Google refuses the key
export async function askGemini({ key, replaceHelp, instructions, contents, signal, onText }) {
  try {
    const response = await fetch(GEMINI_ADDRESS, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: instructions }] }, contents, ...SETTINGS }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    if (!response.ok) {
      // Some of Gemini's errors repeat the key
      const text = (await response.text()).replaceAll(key, "");
      console.error(`Gemini error ${response.status}: ${text.slice(0, 300)}`);
      if (isKeyRefused(response.status, text)) return answerWithText(replaceHelp, onText);
      throw providerError(response.status === 429 ? OUT_OF_QUOTA : UNAVAILABLE);
    }

    const parts = await readParts(response.body, onText);
    const kept = parts.filter((part) => part.functionCall || part.thoughtSignature || part.text);
    if (!kept.length) throw new Error("empty answer");
    return { role: "model", parts: kept };
  } catch (error) {
    signal.throwIfAborted();
    if (error.publicMessage) throw error;
    console.error(`Gemini did not answer: ${error.name}, ${error.message.replaceAll(key, "")}`);
    throw providerError(UNAVAILABLE);
  }
}
