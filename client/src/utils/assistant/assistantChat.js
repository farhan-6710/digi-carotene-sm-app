import { MAX_HISTORY, MAX_HISTORY_BYTES, NO_ANSWER } from "@/constants/assistant/assistantChat";

// One chat with Pulse. `messages` is what the user sees and `history` what Gemini gets. While an answer is on its way,
// `status` is "thinking" or "streaming", and `stop` can stop it. isStopped: the person stopped the last answer. These
// functions return what changes in the chat
export const EMPTY_CHAT = { messages: [], history: [], status: "idle", error: null, isStopped: false, stop: null };

const isQuestion = (content) => content.role === "user" && content.parts.some((part) => part.text);

const isTooLong = (history) =>
  history.length > MAX_HISTORY || new Blob([JSON.stringify(history)]).size > MAX_HISTORY_BYTES;

// The history without its oldest questions when it is too long. It always starts with a whole question
export function trimHistory(history) {
  if (!isTooLong(history)) return history;
  const next = history.findIndex((content, index) => index > 0 && isQuestion(content));
  return next === -1 ? [] : trimHistory(history.slice(next));
}

export const addQuestion = (chat, question, stop) => ({
  messages: [...chat.messages, { id: crypto.randomUUID(), role: "user", text: question }],
  history: [...trimHistory(chat.history), { role: "user", parts: [{ text: question }] }],
  status: "thinking",
  error: null,
  isStopped: false,
  stop,
});

// The chat before its last question, to ask that one again
export const removeLastQuestion = (chat) => ({
  messages: chat.messages.slice(0, chat.messages.findLastIndex((message) => message.role === "user")),
  history: chat.history.slice(0, chat.history.findLastIndex(isQuestion)),
});

export const hasReply = (chat) => chat.messages.at(-1)?.role === "assistant";

// The next piece of the reply. The text after a step with data starts a new paragraph
export function addText(chat, piece) {
  if (!hasReply(chat)) {
    const reply = { id: crypto.randomUUID(), role: "assistant", text: piece };
    return { messages: [...chat.messages, reply], status: "streaming" };
  }
  const reply = chat.messages.at(-1);
  const text = `${reply.text}${chat.status === "thinking" ? "\n\n" : ""}${piece}`;
  return { messages: [...chat.messages.slice(0, -1), { ...reply, text }], status: "streaming" };
}

// Pulse looked something up, and thinks about it now
export const addStep = (chat, contents) => ({ history: [...chat.history, ...contents], status: "thinking" });

export const finishReply = (chat, reply) => ({
  messages: hasReply(chat) ? chat.messages : addText(chat, NO_ANSWER).messages,
  history: [...chat.history, reply],
  status: "idle",
  stop: null,
});

// The steps so far stay in the history, so the next question can build on them
export const failReply = (error) => ({ status: "idle", error: error.message, stop: null });

// What was written so far stays on the screen
export const stopReply = () => ({ status: "idle", isStopped: true, stop: null });
