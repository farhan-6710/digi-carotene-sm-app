import { expect, test } from "vitest";

import { getAnswerBlocks, getPlainAnswer } from "@/utils/assistant/answerBlocks";

test("a title with its list below is a paragraph and a list, also without an empty line between them", () => {
  expect(getAnswerBlocks("**Data**\n- one\n- two\n\nNext")).toEqual([
    { type: "paragraph", lines: ["**Data**"], start: undefined },
    { type: "bullets", lines: ["one", "two"], start: undefined },
    { type: "paragraph", lines: ["Next"], start: undefined },
  ]);
});

test("an empty line starts a new paragraph, but does not cut a list", () => {
  expect(getAnswerBlocks("| a |\n|---|\n| 1 |\n\n| b |\n|---|\n| 2 |")).toHaveLength(2);
  expect(getAnswerBlocks("a\nb\n\nc").map((block) => block.lines)).toEqual([["a", "b"], ["c"]]);
  expect(getAnswerBlocks("- a\n\n- b").map((block) => block.lines)).toEqual([["a", "b"]]);
});

test("a list of numbers goes on counting after something in between", () => {
  expect(getAnswerBlocks("1. a\n   - detail\n2. b").map(({ type, start }) => [type, start])).toEqual([
    ["numbers", 1],
    ["bullets", undefined],
    ["numbers", 2],
  ]);
});

test("a table has a head and rows, without the line between them, also while it is still being written", () => {
  expect(getAnswerBlocks("| Ad set | Leads |\n|---|---:|\n| Kochi | 12 |")).toEqual([
    { type: "table", head: ["Ad set", "Leads"], rows: [["Kochi", "12"]] },
  ]);
  expect(getAnswerBlocks("| Ad set | Le")).toEqual([{ type: "table", head: ["Ad set", "Le"], rows: [] }]);
});

test("a minus or a date at the start of a line is not a list", () => {
  expect(getAnswerBlocks("-5% since May\n2026 was better")[0].type).toBe("paragraph");
});

test("a screen reader gets the words without the signs", () => {
  expect(getPlainAnswer("### Next\n**Pause** [Kochi](/team-portal/ads/1)")).toBe("Next\nPause Kochi");
});
