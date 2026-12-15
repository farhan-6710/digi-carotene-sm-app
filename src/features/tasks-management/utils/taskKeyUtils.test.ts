import { describe, expect, test } from "bun:test";

import { extractTaskKeys, splitTextWithTaskKeys } from "@/features/tasks-management/utils/taskKeyUtils";

describe("extractTaskKeys", () => {
  test("returns unique keys from all texts", () => {
    expect(extractTaskKeys(["see DC-142 and DC-7", "DC-142 again"])).toEqual(["DC-142", "DC-7"]);
  });

  test("ignores lookalikes", () => {
    expect(extractTaskKeys(["XDC-1 DC-x ADC-22 dc-5"])).toEqual([]);
  });
});

describe("splitTextWithTaskKeys", () => {
  test("splits plain text around keys", () => {
    expect(splitTextWithTaskKeys("fix DC-9, then DC-10")).toEqual([
      { text: "fix ", key: null },
      { text: "DC-9", key: "DC-9" },
      { text: ", then ", key: null },
      { text: "DC-10", key: "DC-10" },
    ]);
  });

  test("returns the text unchanged when it has no key", () => {
    expect(splitTextWithTaskKeys("nothing here")).toEqual([{ text: "nothing here", key: null }]);
  });
});
