import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { getReadMessageIds, getUnreadChats, markMessagesRead } from "@/utils/chat/readMessages";

let saved;

beforeEach(() => {
  saved = {};
  vi.stubGlobal("localStorage", {
    getItem: (key) => saved[key] ?? null,
    setItem: (key, value) => {
      saved[key] = value;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

test("unread are the messages of others that were not opened", () => {
  const chats = [
    { message_id: "a", is_mine: false },
    { message_id: "b", is_mine: false },
    { message_id: "c", is_mine: true },
  ];
  expect(getUnreadChats(chats, ["b"])).toEqual([chats[0]]);
});

test("opened messages are remembered for each person, once", () => {
  markMessagesRead("me", ["a"]);
  expect(markMessagesRead("me", ["a", "b"])).toEqual(["a", "b"]);
  expect(getReadMessageIds("me")).toEqual(["a", "b"]);
  expect(getReadMessageIds("someone-else")).toEqual([]);
});

test("only the newest 500 are kept", () => {
  const ids = Array.from({ length: 510 }, (_, index) => `m${index}`);
  expect(markMessagesRead("me", ids)).toEqual(ids.slice(10));
});

test("broken or blocked storage means nothing is read, and marking still works", () => {
  for (const text of ["{oops", "null", '{"a":1}']) {
    saved["digi-carotene.chat.readMessages:me"] = text;
    expect(getReadMessageIds("me")).toEqual([]);
  }
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
  expect(markMessagesRead("me", ["a"])).toEqual(["a"]);
});
