import { describe, expect, test } from "vitest";

import { skeletonRowCount } from "@/shared/utils/skeletonRowCount";

describe("skeletonRowCount", () => {
  test("fills a tall viewport", () => {
    expect(skeletonRowCount(960)).toBe(20);
  });

  test("never drops below the minimum on short screens", () => {
    expect(skeletonRowCount(100)).toBe(6);
  });
});
