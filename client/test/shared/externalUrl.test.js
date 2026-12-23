import { describe, expect, test } from "vitest";

import { toExternalUrl } from "@/utils/shared/externalUrl";

describe("toExternalUrl", () => {
  test("keeps http and https links", () => {
    expect(toExternalUrl("https://a.com")).toBe("https://a.com");
    expect(toExternalUrl("http://a.com")).toBe("http://a.com");
  });

  test("adds https:// to a bare domain", () => {
    expect(toExternalUrl("a.com/path")).toBe("https://a.com/path");
    expect(toExternalUrl(" httpbin.org ")).toBe("https://httpbin.org");
  });

  test("no link stays empty", () => {
    expect(toExternalUrl(null)).toBe("");
    expect(toExternalUrl("  ")).toBe("");
  });
});
