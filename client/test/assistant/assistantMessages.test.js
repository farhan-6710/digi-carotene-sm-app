import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { AssistantMessages } from "@/components/assistant/AssistantMessages";
import { STATUS_TEXT } from "@/constants/assistant/assistantChat";
import { EMPTY_CHAT } from "@/utils/assistant/assistantChat";

const QUESTION = { id: "q", role: "user", text: "How many leads?" };
const ANSWER = { id: "a", role: "assistant", text: "You have **4** leads." };

// What a screen reader hears
function heard(chat) {
  const html = renderToStaticMarkup(createElement(AssistantMessages, { chat: { ...EMPTY_CHAT, ...chat } }));
  return html.match(/<p role="status" class="sr-only">(.*?)<\/p><\/div>$/)[1];
}

test("a screen reader hears the whole answer once, when it is there", () => {
  expect(heard({ messages: [QUESTION, ANSWER] })).toBe("You have 4 leads.");
  expect(heard({ messages: [QUESTION, ANSWER], status: "streaming" })).toBe(STATUS_TEXT.thinking);
});

test("a screen reader hears no half answer after an error or a stop, and none before there is one", () => {
  expect(heard({ messages: [QUESTION, ANSWER], error: "No connection." })).toBe("");
  expect(heard({ messages: [QUESTION, ANSWER], isStopped: true })).toBe("");
  expect(heard({ messages: [QUESTION] })).toBe("");
});
