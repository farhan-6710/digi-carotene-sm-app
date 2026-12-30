import { expect, test } from "vitest";

import { findMentionedIds, getTypedMention, insertMention, splitMentions } from "@/utils/tasks/commentMentions";

const PEOPLE = [
  { id: "1", member_name: "Sara" },
  { id: "2", member_name: "Sara Khan" },
  { id: "3", member_name: "Lee (Edits)" },
];

test("the longest name wins, and special characters in a name are fine", () => {
  expect(findMentionedIds("Hi @Sara Khan, ask @Lee (Edits).", PEOPLE)).toEqual(["2", "3"]);
});

test("a person is mentioned once, and only by their whole name", () => {
  expect(findMentionedIds("@Sara @Sara @Sarah", PEOPLE)).toEqual(["1"]);
  expect(findMentionedIds("mail lee@bloom.in", PEOPLE)).toEqual([]);
  expect(findMentionedIds("@Sara", [])).toEqual([]);
});

test("the mentioned names are pieces of their own", () => {
  expect(splitMentions("Hi @Sara Khan, look", ["Sara", "Sara Khan"])).toEqual([
    { text: "Hi ", isMention: false }, { text: "@Sara Khan", isMention: true }, { text: ", look", isMention: false },
  ]);
  expect(splitMentions("Hello", [])).toEqual([{ text: "Hello", isMention: false }]);
});

test("the list opens for an @ at the start of a word, until a space", () => {
  expect(getTypedMention("Hi @sa", 6)).toEqual({ start: 3, query: "sa" });
  expect(getTypedMention("@", 1)).toEqual({ start: 0, query: "" });
  expect(getTypedMention("sara@bloom", 10)).toBeNull();
  expect(getTypedMention("Hi @sara ok", 11)).toBeNull();
});

test("a chosen name takes the place of what was typed, and the rest stays", () => {
  expect(insertMention("Hi @sa!", 6, 3, "Sara")).toEqual({ text: "Hi @Sara !", cursor: 9 });
});
