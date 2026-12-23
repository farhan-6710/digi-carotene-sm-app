import { describe, expect, test } from "vitest";

import { listPostLinks } from "@/utils/posts/postDetailUtils";

describe("listPostLinks", () => {
  test("keeps platforms with a saved link, matching names case-insensitively", () => {
    expect(listPostLinks(["Instagram", "Facebook"], { instagram: " https://ig/p " })).toEqual([
      { platform: "Instagram", href: "https://ig/p" },
    ]);
  });
});
