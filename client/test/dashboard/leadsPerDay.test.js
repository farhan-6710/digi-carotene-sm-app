import { describe, expect, test } from "vitest";

import { getLeadsPerDay } from "@/utils/dashboard/leadsPerDay";
import { describeLeadsLine } from "@/utils/dashboard/numbersPeriod";

const NOW = new Date(2026, 11, 23, 14, 0);

describe("the line of new leads", () => {
  test("has the 30 days until today while the period runs", () => {
    const leads = [NOW, NOW, new Date(2026, 10, 24, 1, 0), new Date(2026, 10, 23)].map((day) => ({ created_at: day.toISOString() }));
    const points = getLeadsPerDay(leads, null, NOW);
    expect(describeLeadsLine(points, { range: null }, NOW)).toBe("3 in the last 30 days");
    expect(points).toHaveLength(30);
    expect([points[0], points.at(-1)]).toEqual([{ label: "Nov 24", value: 1 }, { label: "Dec 23", value: 2 }]);
  });

  test("ends with the last day of a period that is over", () => {
    const range = { from: new Date(2026, 10, 1), to: new Date(2026, 10, 30, 23, 59) };
    expect(describeLeadsLine(getLeadsPerDay([], range, NOW), { range }, NOW)).toBe("0 in 30 days to Nov 30");
  });
});
