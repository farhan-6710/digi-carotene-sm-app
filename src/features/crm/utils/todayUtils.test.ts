import { describe, expect, test } from "bun:test";

import { makeTestLead } from "@/features/crm/utils/leadTestFixtures";
import { goingCold, noNextStep, recentlyActive } from "@/features/crm/utils/todayUtils";

const NOW = new Date("2026-12-08T10:00:00Z");

describe("todayUtils", () => {
  test("flags open leads untouched for longer than the limit", () => {
    const leads = [
      makeTestLead({ stage: "contacted", last_activity_at: "2026-11-01T10:00:00Z" }),
      makeTestLead({ stage: "contacted", last_activity_at: "2026-12-07T10:00:00Z" }),
      makeTestLead({ stage: "lost", last_activity_at: "2026-11-01T10:00:00Z" }),
    ];

    expect(goingCold(leads, 14, NOW)).toHaveLength(1);
  });

  test("ignores closed leads without a follow-up", () => {
    const leads = [
      makeTestLead({ stage: "new", next_follow_up_at: null }),
      makeTestLead({ stage: "won", next_follow_up_at: null }),
    ];

    expect(noNextStep(leads)).toHaveLength(1);
  });

  test("lists the most recent activity first", () => {
    const leads = [
      makeTestLead({ name: "Old", last_activity_at: "2026-12-01T10:00:00Z" }),
      makeTestLead({ name: "New", last_activity_at: "2026-12-07T10:00:00Z" }),
    ];

    expect(recentlyActive(leads, 1)[0].name).toBe("New");
  });
});
