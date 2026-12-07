import { describe, expect, test } from "bun:test";

import { friendlyError, parseBody } from "./request.ts";

const userTurn = { role: "user", parts: [{ text: "How did ads do?" }] };

describe("parseBody", () => {
  test("accepts a valid turn and trims context fields", () => {
    const body = parseBody({ contents: [userTurn], context: { userName: "A".repeat(100), today: "2026-12-08", extra: 1 } });
    expect(body?.contents).toHaveLength(1);
    expect(body?.context.userName).toHaveLength(80);
    expect(body?.context.adId).toBe("");
  });

  test("rejects empty, oversized and malformed input", () => {
    expect(parseBody(null)).toBeNull();
    expect(parseBody({ contents: [], context: {} })).toBeNull();
    expect(parseBody({ contents: Array(41).fill(userTurn), context: {} })).toBeNull();
    expect(parseBody({ contents: [{ role: "system", parts: [{ text: "x" }] }], context: {} })).toBeNull();
    expect(parseBody({ contents: [{ role: "user", parts: [{ text: "x".repeat(4001) }] }], context: {} })).toBeNull();
    expect(parseBody({ contents: [userTurn] })).toBeNull();
  });
});

describe("friendlyError", () => {
  test("maps known failures and hides others", () => {
    const quiet = console.error;
    console.error = () => {};
    expect(friendlyError(new Error("GEMINI_API_KEY is not set."))).toBe("The assistant is not configured yet.");
    expect(friendlyError(new Error("FREE_QUOTA"))).toContain("free quota");
    expect(friendlyError(new Error("That message was blocked. Try rephrasing it."))).toContain("blocked");
    expect(friendlyError(new Error("socket hang up"))).toBe("The assistant is unavailable right now. Try again in a moment.");
    console.error = quiet;
  });
});
