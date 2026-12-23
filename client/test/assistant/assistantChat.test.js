import { describe, expect, test } from "vitest";

import { NO_ANSWER } from "@/constants/assistant/assistantChat";
import {
  addQuestion,
  addStep,
  addText,
  EMPTY_CHAT,
  failReply,
  finishReply,
  hasReply,
  removeLastQuestion,
  stopReply,
  trimHistory,
} from "@/utils/assistant/assistantChat";

const user = (text) => ({ role: "user", parts: [{ text }] });
const model = (text) => ({ role: "model", parts: [{ text }] });
const TOOL_STEP = [
  { role: "model", parts: [{ functionCall: { name: "list_campaigns", args: {} } }] },
  { role: "user", parts: [{ functionResponse: { name: "list_campaigns", response: {} } }] },
];

describe("trimHistory", () => {
  test("keeps short histories as they are", () => {
    const history = [user("a"), model("b")];
    expect(trimHistory(history)).toBe(history);
  });

  test("cuts to the first user text message inside the last 30", () => {
    const history = Array.from({ length: 40 }, (_, index) => (index % 2 === 0 ? user(`u${index}`) : model(`m${index}`)));
    const trimmed = trimHistory(history);
    expect(trimmed.length).toBeLessThanOrEqual(30);
    expect(trimmed[0].role).toBe("user");
    expect(trimmed.at(-1)).toBe(history.at(-1));
  });

  test("never starts with the answer of a tool", () => {
    const history = [...Array.from({ length: 10 }, () => [user("q"), ...TOOL_STEP, model("a")]).flat()];
    const trimmed = trimHistory(history);
    expect(trimmed).toHaveLength(28);
    expect(trimmed[0]).toEqual(user("q"));
  });

  test("drops old questions when the server would refuse the size", () => {
    const history = [user("old"), model("₹".repeat(250_000)), user("new"), model("₹".repeat(250_000))];
    expect(trimHistory(history)).toEqual(history.slice(2));
    expect(trimHistory([user("a"), model("x".repeat(900_000))])).toEqual([]);
  });
});

describe("one question and its answer", () => {
  const stop = new AbortController();
  const change = (chat, changes) => ({ ...chat, ...changes });
  const asked = change(EMPTY_CHAT, addQuestion({ ...EMPTY_CHAT, error: new Error("old") }, "How is it?", stop));

  test("the question is shown at once and the old error goes", () => {
    expect(asked).toMatchObject({ messages: [{ role: "user", text: "How is it?" }], history: [user("How is it?")], status: "thinking", error: null, stop });
    expect(hasReply(asked)).toBe(false);
  });

  test("asking again takes out only the last question, with its steps and half an answer", () => {
    const answered = change(asked, { messages: [...asked.messages, { role: "assistant", text: "Fine" }], history: [...asked.history, model("Fine")] });
    const failed = change(answered, addQuestion(answered, "And now?", stop));
    const halfway = change(change(failed, addStep(failed, TOOL_STEP)), addText(failed, "It is"));
    expect(removeLastQuestion(halfway)).toEqual({ messages: answered.messages, history: answered.history });
  });

  test("a stopped answer keeps its text, and the next question starts fresh", () => {
    const half = change(asked, addText(asked, "Spend is"));
    const stopped = change(half, stopReply());
    expect(stopped).toMatchObject({ messages: half.messages, status: "idle", isStopped: true, stop: null });
    expect(addQuestion(stopped, "And now?", stop).isStopped).toBe(false);
  });

  test("the text grows in one message, and text after a step is a new paragraph", () => {
    let chat = change(asked, addText(asked, "Let me "));
    const { id } = chat.messages[1];
    chat = change(chat, addText(chat, "look."));
    expect(chat.status).toBe("streaming");
    chat = change(chat, addStep(chat, TOOL_STEP));
    expect(chat.status).toBe("thinking");
    chat = change(chat, addText(chat, "It is fine."));
    chat = change(chat, finishReply(chat, model("It is fine.")));
    expect(chat.messages[1]).toEqual({ id, role: "assistant", text: "Let me look.\n\nIt is fine." });
    expect(chat.history).toEqual([user("How is it?"), ...TOOL_STEP, model("It is fine.")]);
    expect(chat).toMatchObject({ status: "idle", stop: null });
  });

  test("a reply without text says so", () => {
    expect(finishReply(asked, { role: "model", parts: [] }).messages[1].text).toBe(NO_ANSWER);
  });

  test("after an error the chat takes the next question and keeps the steps so far", () => {
    const withStep = change(asked, addStep(asked, TOOL_STEP));
    const failed = change(withStep, failReply(new Error("Out of quota")));
    expect(failed).toMatchObject({ status: "idle", error: "Out of quota", stop: null });
    expect(addQuestion(failed, "Again", stop).history).toEqual([user("How is it?"), ...TOOL_STEP, user("Again")]);
  });
});
