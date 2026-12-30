import { describe, expect, test } from "vitest";

import { makeTestLead } from "../leads/leadTestFixtures";
import { byLastContact, goingCold, noNextStep } from "@/utils/follow-ups/followUps";

const NOW = new Date("2026-12-08T10:00:00Z");

describe("followUpsUtils", () => {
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

    expect(byLastContact(leads).map((lead) => lead.name)).toEqual(["New", "Old"]);
  });

  test("leaves out leads with nothing logged, but the quietest of them goes cold first", () => {
    const leads = [
      makeTestLead({ name: "Quiet", stage: "contacted", last_activity_at: "2026-11-01T10:00:00Z" }),
      makeTestLead({ name: "Never", stage: "new", last_activity_at: null, created_at: "2026-10-01T10:00:00Z" }),
    ];

    expect(byLastContact(leads).map((lead) => lead.name)).toEqual(["Quiet"]);
    expect(goingCold(leads, 14, NOW).map((lead) => lead.name)).toEqual(["Never", "Quiet"]);
  });
});
