import { describe, expect, test } from "bun:test";

import { activityTrend, bucketStart } from "@/features/crm/utils/activityTrendUtils";

const NOW = new Date("2026-12-08T10:00:00Z");

describe("activity trend", () => {
  test("finds the start of each period", () => {
    expect(bucketStart("day", 1, NOW)).toBe("2026-12-07");
    expect(bucketStart("week", 0, NOW)).toBe("2026-12-07");
    expect(bucketStart("month", 2, NOW)).toBe("2026-10-01");
  });

  test("counts each event in its own period only", () => {
    const data = {
      leads: [],
      history: [{ lead_id: "1", to_stage: "won" as const, changed_at: "2026-11-15T10:00:00Z" }],
      activities: [{ kind: "call" as const, lead_id: "1", owner_id: null, at: "2026-12-02T10:00:00Z" }],
    };

    const [december, november] = activityTrend(data, "month", 2, NOW);

    expect([december.calls, december.won]).toEqual([1, 0]);
    expect([november.calls, november.won]).toEqual([0, 1]);
  });
});
