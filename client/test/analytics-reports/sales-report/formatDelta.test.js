import { expect, test } from "vitest";

import { formatDelta } from "@/utils/analytics-reports/sales-report/salesFormats";

test("a number is compared to the previous period in percent", () => {
  expect(formatDelta(15, 10)).toMatchObject({ text: "+50%", up: true });
  expect(formatDelta(5, 10)).toMatchObject({ text: "-50%", up: false });
});

test("after a period with nothing it says how many, because there is no percentage", () => {
  expect(formatDelta(4, 0)).toMatchObject({ text: "+4", up: true });
});

test("the same number is no change, and without a previous period there is nothing to say", () => {
  expect(formatDelta(3, 3).text).toBeUndefined();
  expect(formatDelta(0, 0).text).toBeUndefined();
  expect(formatDelta(3, null)).toBeNull();
});
