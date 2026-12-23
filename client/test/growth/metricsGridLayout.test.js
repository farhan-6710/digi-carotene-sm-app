import { describe, expect, test } from "vitest";

import { metricsGridLayout } from "@/utils/growth/campaigns/dailyMetricsUtils";

describe("metricsGridLayout", () => {
  test("the columns share the free width and know when to scroll", () => {
    const layout = metricsGridLayout(1, 2);
    expect(layout.gridStyle).toEqual({ gridTemplateColumns: "minmax(96px, 1fr) minmax(100px, 1fr) minmax(100px, 1fr)" });
    // 96 + 2 * 100 + 2 gaps * 16 + 40 padding
    expect(layout.contentMinWidthPx).toBe(368);
  });

  test("a name gets more room than a date", () => {
    expect(metricsGridLayout(2, 1, true).gridStyle).toEqual({
      gridTemplateColumns: "minmax(220px, 2fr) minmax(96px, 1fr) minmax(100px, 1fr)",
    });
  });
});
