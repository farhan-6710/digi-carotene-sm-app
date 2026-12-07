import { describe, expect, test } from "bun:test";

import {
  filterMentionParticipants,
  getActiveMention,
  insertMention,
} from "@/features/tasks-management/utils/taskChatMentionUtils";
import { splitMessageWithMentions } from "@/features/tasks-management/utils/taskChatMessagePartsUtils";

describe("getActiveMention", () => {
  test("finds an open @mention at the caret", () => {
    expect(getActiveMention("hi @An", 6)).toEqual({ startIndex: 3, query: "An", kind: "person" });
  });

  test("ignores a trigger inside a word or followed by a space", () => {
    expect(getActiveMention("mail@x", 6)).toBeNull();
    expect(getActiveMention("@An ", 4)).toBeNull();
  });

  test("finds /subtask mentions unless they are turned off", () => {
    expect(getActiveMention("see /Lo", 7)?.kind).toBe("subtask");
    expect(getActiveMention("see /Lo", 7, { allowSubtaskMentions: false })).toBeNull();
  });
});

describe("insertMention", () => {
  test("replaces the typed query with the label and a trailing space", () => {
    const mention = { startIndex: 3, query: "An", kind: "person" as const };
    expect(insertMention("hi @An!", 6, mention, "Anna")).toEqual({ nextText: "hi @Anna !", nextCursor: 9 });
  });
});

describe("filterMentionParticipants", () => {
  test("matches names case-insensitively and returns all for a blank query", () => {
    const people = [
      { id: "1", member_name: "Anna", roles: [], kind: "team" as const },
      { id: "2", member_name: "Bo", roles: [], kind: "team" as const },
    ];
    expect(filterMentionParticipants(people, "an").map((p) => p.id)).toEqual(["1"]);
    expect(filterMentionParticipants(people, " ")).toHaveLength(2);
  });
});

describe("splitMessageWithMentions", () => {
  test("marks known @names as mentions", () => {
    const parts = splitMessageWithMentions("hi @Anna", ["Anna"]);
    expect(parts.some((part) => part.isMention && part.text === "@Anna")).toBe(true);
  });

  test("returns one plain part for an empty body", () => {
    expect(splitMessageWithMentions("", [])).toEqual([{ text: "", isMention: false }]);
  });
});
