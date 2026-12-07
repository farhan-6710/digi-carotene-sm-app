import { describe, expect, test } from "bun:test";

import { toExternalUrl } from "@/shared/utils/externalUrl";

describe("toExternalUrl", () => {
  test("keeps http and https links", () => {
    expect(toExternalUrl("https://a.com")).toBe("https://a.com");
    expect(toExternalUrl("http://a.com")).toBe("http://a.com");
  });

  test("adds https:// to a bare domain", () => {
    expect(toExternalUrl("a.com/path")).toBe("https://a.com/path");
  });
});
