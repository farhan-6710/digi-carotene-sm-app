import { expect, test } from "vitest";

import { quoteForOr, toSearchPattern } from "../lib/searchPattern";

test("every character that was typed means itself", () => {
  const typed = 'a.b*c (50%) [x] "y" \\ z|';
  expect(new RegExp(`^${toSearchPattern(` ${typed} `)}$`).test(typed)).toBe(true);
  expect(new RegExp(toSearchPattern("a.b")).test("axb")).toBe(false);
});

test("nothing typed is no search", () => {
  for (const text of [undefined, "", "  ", ["a"]]) expect(toSearchPattern(text)).toBeNull();
});

test("inside a longer filter, quotes and backslashes do not end the text", () => {
  expect(quoteForOr('a, "b"')).toBe('"a, \\"b\\""');
  expect(quoteForOr("a\\.b")).toBe('"a\\\\.b"');
});
