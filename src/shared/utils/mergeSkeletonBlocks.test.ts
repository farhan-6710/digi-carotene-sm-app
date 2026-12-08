import { describe, expect, test } from "bun:test";

import { mergeSkeletonBlocks } from "@/shared/utils/mergeSkeletonBlocks";

const block = (x: number, y: number, width: number, height: number) => ({ x, y, width, height, borderRadius: "6px" });

describe("mergeSkeletonBlocks", () => {
  test("joins stacked blocks with no space into one", () => {
    expect(mergeSkeletonBlocks([block(0, 0, 20, 30), block(0, 30, 80, 16)])).toEqual([block(0, 0, 80, 46)]);
  });

  test("keeps blocks that already have space between them", () => {
    const apart = [block(0, 0, 80, 16), block(0, 24, 80, 16), block(100, 0, 40, 16)];

    expect(mergeSkeletonBlocks(apart)).toEqual(apart);
  });

  test("joins a label, value and bar into one row block", () => {
    const row = [block(0, 0, 50, 16), block(180, 0, 10, 16), block(0, 20, 190, 4)];

    expect(mergeSkeletonBlocks(row)).toEqual([block(0, 0, 190, 24)]);
  });
});
