import { describe, expect, test } from "vitest";

import { getLeadsPerWeek } from "@/utils/dashboard/leadsPerWeek";

const NOW = new Date(2026, 11, 23, 14, 0); // a Wednesday
const leadsOf = (...days) => days.map((day) => ({ created_at: day.toISOString() }));

describe("the new leads per week", () => {
  test("four weeks from Monday to Sunday, the last one is this week", () => {
    const leads = leadsOf(
      new Date(2026, 10, 29, 23), // the Sunday before the first week
      new Date(2026, 10, 30, 0, 30), new Date(2026, 11, 20, 23), new Date(2026, 11, 21, 0, 30), NOW,
    );
    expect(getLeadsPerWeek(leads, null, NOW)).toEqual([
      { label: "Nov 30", value: 1 }, { label: "Dec 7", value: 0 }, { label: "Dec 14", value: 1 }, { label: "This week", value: 2 },
    ]);
  });

  test("end with the last day of a period that is over, without the leads after it", () => {
    const range = { from: new Date(2026, 10, 1), to: new Date(2026, 10, 30, 23, 59) };
    const weeks = getLeadsPerWeek(leadsOf(new Date(2026, 10, 30, 9), new Date(2026, 11, 1, 9)), range, NOW);
    expect(weeks.map(({ label }) => label)).toEqual(["Nov 9", "Nov 16", "Nov 23", "Nov 30"]);
    expect(weeks.at(-1).value).toBe(1);
  });
});
