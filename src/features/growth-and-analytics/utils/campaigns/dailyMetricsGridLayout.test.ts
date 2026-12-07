import { describe, expect, test } from "bun:test";

import { dailyMetricsGridLayout } from "@/features/growth-and-analytics/utils/campaigns/dailyMetricsGridLayout";

describe("dailyMetricsGridLayout", () => {
  test("one leading column plus fixed metric tracks and the scroll width", () => {
    const layout = dailyMetricsGridLayout(3);
    expect(layout.gridClass).toBe("grid");
    expect(layout.gridStyle).toEqual({ gridTemplateColumns: "136px repeat(3, 128px)" });
    // 136 + 3 * 128 + 3 gaps * 16 + 48 padding
    expect(layout.contentMinWidthPx).toBe(616);
  });

  test("two leading columns and at least one metric track", () => {
    const layout = dailyMetricsGridLayout(0, 2);
    expect(layout.gridStyle).toEqual({ gridTemplateColumns: "136px 136px repeat(1, 128px)" });
    expect(layout.contentMinWidthPx).toBe(136 * 2 + 128 + 2 * 16 + 48);
  });
});
