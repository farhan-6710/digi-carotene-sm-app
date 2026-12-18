import { describe, expect, test } from "bun:test";

import type { LeadFollowUp } from "@/features/crm/types/followUpTypes";
import { nextFollowUpDraft } from "@/features/crm/utils/leadFollowUpPickUtils";

const followUp = (overrides: Partial<LeadFollowUp>): LeadFollowUp => ({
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
