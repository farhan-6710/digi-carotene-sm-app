import { beforeEach, expect, test, vi } from "vitest";

import { loadChat, saveChat } from "@/utils/assistant/assistantSessionStorage";

const KEY = "digi-carotene-pulse-chats";
const EMPTY = { messages: [], history: [] };
const CHAT = { messages: [{ id: "1", role: "user", text: "Hi" }], history: [{ role: "user", parts: [{ text: "Hi" }] }] };
let saved;

const signIn = (id) => vi.stubGlobal("localStorage", { getItem: () => JSON.stringify({ user: { id } }) });

beforeEach(() => {
  saved = {};
  signIn("u1");
  vi.stubGlobal("sessionStorage", {
    getItem: (key) => saved[key] ?? null,
    setItem: (key, value) => {
      saved[key] = value;
    },
  });
});

test("every page has its own chat, and only the messages and the history are kept", () => {
  saveChat("campaign:1", { ...CHAT, status: "thinking", stop: new AbortController() });
  expect(loadChat("campaign:1")).toEqual(CHAT);
  expect(loadChat("campaign:2")).toEqual(EMPTY);
});

test("an empty chat is removed, the others stay", () => {
  saveChat("a", CHAT);
  saveChat("b", CHAT);
  saveChat("a", EMPTY);
  expect(Object.keys(JSON.parse(saved[KEY]).sessions)).toEqual(["b"]);
});

test("broken or blocked storage is an empty chat, never a crash", () => {
  for (const text of ["{oops", "null", '{"userId":"u1","sessions":{"a":{"messages":"x"}}}']) {
    saved[KEY] = text;
    expect(loadChat("a")).toEqual(EMPTY);
  }
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("sessionStorage", { getItem: blocked, setItem: blocked });
  expect(() => saveChat("a", CHAT)).not.toThrow();
  expect(loadChat("a")).toEqual(EMPTY);
});

test("the chats of someone else are never shown, and the next chat replaces them", () => {
  saveChat("a", CHAT);
  signIn("u2");
  expect(loadChat("a")).toEqual(EMPTY);

  saveChat("b", CHAT);
  expect(Object.keys(JSON.parse(saved[KEY]).sessions)).toEqual(["b"]);
  signIn("u1");
  expect(loadChat("b")).toEqual(EMPTY);
});

test("chats that do not say whose they are, are not shown", () => {
  saved[KEY] = JSON.stringify({ sessions: { a: CHAT } });
  expect(loadChat("a")).toEqual(EMPTY);
});
