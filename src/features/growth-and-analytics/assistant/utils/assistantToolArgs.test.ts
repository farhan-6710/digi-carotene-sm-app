import { describe, expect, test } from "bun:test";

import {
  matches,
  text,
  withAccountParam,
  withOrganicParam,
} from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";

describe("assistant tool args", () => {
  test("text trims and ignores blanks and non-strings", () => {
    expect(text({ q: "  hi " }, "q")).toBe("hi");
    expect(text({ q: "  " }, "q")).toBeUndefined();
    expect(text({ q: 3 }, "q")).toBeUndefined();
  });

  test("matches needs every word, any order, any case", () => {
    expect(matches("Diwali Leads Campaign", "leads diwali")).toBe(true);
    expect(matches("Diwali Leads", "sale")).toBe(false);
    expect(matches("Anything", undefined)).toBe(true);
  });

  test("account params append with ? or &", () => {
    expect(withAccountParam("/c/1", "a")).toMatch(/^\/c\/1\?\w+=a$/);
    expect(withOrganicParam("/c/1?x=1", "o")).toMatch(/^\/c\/1\?x=1&\w+=o$/);
  });
});
