import { describe, expect, test } from "bun:test";

import { googleTargetId } from "./google.ts";
import { metaTargetId, withoutToken } from "./meta.ts";

describe("metaTargetId", () => {
  test("reads the id after the version", () => {
    expect(metaTargetId("https://graph.facebook.com/v23.0/act_1/insights?fields=spend")).toBe("act_1");
  });

  test("rejects other hosts and bad input", () => {
    expect(metaTargetId("https://evil.example/v23.0/act_1")).toBeNull();
    expect(metaTargetId("not a url")).toBeNull();
    expect(metaTargetId(42)).toBeNull();
  });

  test("rejects queries that ask for a token or override the method", () => {
    const base = "https://graph.facebook.com/v23.0/act_1";
    expect(metaTargetId(`${base}/promote_pages?fields=access_token`)).toBeNull();
    expect(metaTargetId(`${base}?fields=access_token.as(x)`)).toBeNull();
    expect(metaTargetId(`${base}?fields=access%5Ftoken`)).toBeNull();
    expect(metaTargetId(`${base}?method=delete`)).toBeNull();
  });
});

describe("withoutToken", () => {
  test("drops the token from the reply and the next link", () => {
    const reply = withoutToken({
      access_token: "PAGE",
      data: [1],
      paging: { next: "https://graph.facebook.com/v23.0/1/posts?after=x&access_token=SECRET", previous: "p" },
    });
    expect(JSON.parse(JSON.stringify(reply))).toEqual({
      data: [1],
      paging: { next: "https://graph.facebook.com/v23.0/1/posts?after=x" },
    });
  });

  test("drops tokens nested at any depth", () => {
    const reply = withoutToken({
      media: {
        data: [{ id: "1", access_token: "PAGE" }],
        paging: { next: "https://graph.facebook.com/v23.0/1/media?access_token=SECRET&after=x" },
      },
    });
    expect(reply).toEqual({
      media: {
        data: [{ id: "1" }],
        paging: { next: "https://graph.facebook.com/v23.0/1/media?after=x" },
      },
    });
  });
});

describe("googleTargetId", () => {
  test("accepts digit ids and a query", () => {
    expect(googleTargetId({ customerId: "1234567890", managerId: "1112223334", query: "SELECT" })).toBe("1234567890");
  });

  test("rejects non-digit ids", () => {
    expect(googleTargetId({ customerId: "123-456", managerId: "1112223334", query: "SELECT" })).toBeNull();
  });
});
