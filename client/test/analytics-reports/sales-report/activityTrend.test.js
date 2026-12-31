import { describe, expect, test } from "vitest";

import { activityTrend, bucketStart, scopedActivityTrend } from "@/utils/analytics-reports/sales-report/activityTrend";

const NOW = new Date("2026-12-08T10:00:00Z");

describe("activity trend", () => {
  test("finds the start of each period", () => {
    expect(bucketStart("day", 1, NOW)).toBe("2026-12-07");
    expect(bucketStart("week", 0, NOW)).toBe("2026-12-07");
    expect(bucketStart("month", 2, NOW)).toBe("2026-10-01");
  });

  test("counts each event in its own period only, and a won lead only while it is still won", () => {
    const data = {
      leads: [
        { id: "1", stage: "won", created_at: "2026-10-01T10:00:00Z" },
        { id: "2", stage: "contacted", created_at: "2026-10-01T10:00:00Z" },
      ],
      history: [
        { lead_id: "1", to_stage: "won", changed_at: "2026-11-15T10:00:00Z" },
        { lead_id: "2", to_stage: "won", changed_at: "2026-11-16T10:00:00Z" },
      ],
      activities: [{ kind: "call", lead_id: "1", owner_id: null, at: "2026-12-02T10:00:00Z" }],
    };

    const [december, november] = activityTrend(data, "month", 2, NOW);

    expect([december.calls, december.won]).toEqual([1, 0]);
    expect([november.calls, november.won]).toEqual([0, 1]);
  });
});

describe("scopedActivityTrend", () => {
  test("counts only the work on leads that match the filters", () => {
    const at = "2026-07-10T06:00:00.000Z";
    const data = {
      leads: [
        { id: "a", owner_id: "me", source: "meta", stage: "won", created_at: at },
        { id: "b", owner_id: "other", source: "meta", stage: "won", created_at: at },
      ],
      history: [
        { lead_id: "a", to_stage: "won", changed_at: at },
        { lead_id: "b", to_stage: "won", changed_at: at },
      ],
      activities: [{ kind: "call", lead_id: "b", owner_id: "me", at }],
    };
    const [july] = scopedActivityTrend(data, { ownerIds: ["me"], sources: [] }, "month", 1, new Date(at));
    expect(july).toMatchObject({ newLeads: 1, won: 1, calls: 0 });
  });
});
