import { expect, test } from "vitest";

import { extractMentionedIds } from "@/utils/chat/mentionIds";

const PEOPLE = [
  { id: "1", name: "Sara", kind: "team" },
  { id: "2", name: "Sara Khan", kind: "team" },
  { id: "3", name: "Bloom (Cafe)", kind: "client" },
];

test("mentions become ids, and the longest name wins", () => {
  expect(extractMentionedIds("Hi @Sara Khan, ask @Bloom (Cafe).", PEOPLE)).toEqual({
    mentionedTeamMemberIds: ["2"],
    mentionedClientIds: ["3"],
  });
});

test("a person is mentioned once, and only by their whole name", () => {
  expect(extractMentionedIds("@Sara @Sara @Sarah", PEOPLE).mentionedTeamMemberIds).toEqual(["1"]);
});

test("a text without names mentions nobody", () => {
  expect(extractMentionedIds("mail sara@bloom.in", PEOPLE)).toEqual({ mentionedTeamMemberIds: [], mentionedClientIds: [] });
});
