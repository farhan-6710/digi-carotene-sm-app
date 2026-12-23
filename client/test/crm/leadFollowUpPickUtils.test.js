import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { followUpAfterCall, nextFollowUpDraft } from "@/utils/crm/leadFollowUpPickUtils";

const followUp = (overrides) => ({
  id: "f1",
  lead_id: "l1",
  follow_up_date: "2026-12-20",
  follow_up_time: "11:00 AM",
  status: "pending",
  note: null,
  due_at: "2026-12-20T05:30:00+00:00",
  outcome: null,
  owner_id: null,
  completed_at: null,
  created_at: "2026-12-01",
  updated_at: "2026-12-01",
  ...overrides,
});

describe("nextFollowUpDraft", () => {
  test("uses the earliest pending follow-up and its note", () => {
    const rows = [
      followUp({ id: "later" }),
      followUp({ id: "done", status: "done", due_at: "2026-12-01T05:30:00+00:00" }),
      followUp({ id: "next", follow_up_date: "2026-12-19", due_at: "2026-12-19T05:30:00+00:00", note: "Ask about budget" }),
    ];
    expect(nextFollowUpDraft(rows)).toEqual({ date: "2026-12-19", time: "11:00 AM", note: "Ask about budget" });
  });

  test("is undefined when nothing is pending", () => {
    expect(nextFollowUpDraft([followUp({ status: "done" })])).toBeUndefined();
  });
});

describe("followUpAfterCall", () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-21T06:00:00Z"), toFake: ["Date"] }));
  afterEach(() => vi.useRealTimers());

  test("keeps the follow-up that is still to come", () => {
    expect(followUpAfterCall("2026-12-24T05:30:00Z", 1)).toEqual({ date: "2026-12-24", time: "11:00 AM" });
  });

  test.each([["2026-12-20T05:30:00Z"], [null]])("suggests a new day when the last one is %s", (nextFollowUpAt) => {
    expect(followUpAfterCall(nextFollowUpAt, 1).date).toBe("2026-12-22");
  });
});
