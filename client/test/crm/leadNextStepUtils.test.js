import { describe, expect, test } from "vitest";

import { isLeadLate, isLeadWaitingForMe } from "@/utils/crm/leadNextStepUtils";
import { makeTestLead } from "./leadTestFixtures";

const PAST = "2000-01-01T00:00:00.000Z";
const FUTURE = "2999-01-01T00:00:00.000Z";

describe("a late lead", () => {
  test("is open and its follow-up is past due", () => {
    expect(isLeadLate(makeTestLead({ stage: "contacted", next_follow_up_at: PAST }))).toBe(true);
    expect(isLeadLate(makeTestLead({ stage: "contacted", next_follow_up_at: FUTURE }))).toBe(false);
    expect(isLeadLate(makeTestLead({ stage: "contacted", next_follow_up_at: null }))).toBe(false);
    expect(isLeadLate(makeTestLead({ stage: "won", next_follow_up_at: PAST }))).toBe(false);
  });
});

describe("a lead that waits for me", () => {
  const waits = (lead) => isLeadWaitingForMe(makeTestLead({ owner_id: "me", ...lead }), "me");

  test("is mine and new, late or without a next step", () => {
    expect(waits({ stage: "new", next_follow_up_at: FUTURE })).toBe(true);
    expect(waits({ stage: "contacted", next_follow_up_at: PAST })).toBe(true);
    expect(waits({ stage: "contacted", next_follow_up_at: null })).toBe(true);
    expect(waits({ stage: "contacted", next_follow_up_at: FUTURE })).toBe(false);
  });

  test("is never closed and never the lead of someone else", () => {
    expect(waits({ stage: "lost" })).toBe(false);
    expect(waits({ stage: "new", owner_id: "other" })).toBe(false);
    expect(isLeadWaitingForMe(makeTestLead({ owner_id: null }), null)).toBe(false);
  });
});
