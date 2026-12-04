import { describe, expect, test } from "bun:test";

import { LEAD_STAGES } from "@/features/crm/constants/leadStages";
import { sortLeads } from "@/features/crm/utils/leadListSortUtils";
import { makeTestLead } from "@/features/crm/utils/leadTestFixtures";

const ids = (rows: { id: string }[]) => rows.map((row) => row.id);

const leads = [
  makeTestLead({ id: "a", stage: "won", created_at: "2026-12-01T00:00:00.000Z", expected_value_monthly: 20000 }),
  makeTestLead({ id: "b", stage: "new", created_at: "2026-12-03T00:00:00.000Z", next_follow_up_at: "2026-12-05T00:00:00.000Z" }),
  makeTestLead({ id: "c", stage: "qualified", created_at: "2026-12-02T00:00:00.000Z", next_follow_up_at: "2026-12-04T00:00:00.000Z", expected_value_monthly: 50000 }),
];

describe("sortLeads", () => {
  test("created newest first by default direction", () => {
    expect(ids(sortLeads(leads, "created", "desc", LEAD_STAGES))).toEqual(["b", "c", "a"]);
    expect(ids(sortLeads(leads, "created", "asc", LEAD_STAGES))).toEqual(["a", "c", "b"]);
  });

  test("next follow-up ascending keeps empty values last", () => {
    expect(ids(sortLeads(leads, "next_follow_up", "asc", LEAD_STAGES))).toEqual(["c", "b", "a"]);
    expect(ids(sortLeads(leads, "next_follow_up", "desc", LEAD_STAGES))).toEqual(["b", "c", "a"]);
  });

  test("stage follows pipeline order", () => {
    expect(ids(sortLeads(leads, "stage", "asc", LEAD_STAGES))).toEqual(["b", "c", "a"]);
  });

  test("expected value, empty last", () => {
    expect(ids(sortLeads(leads, "expected_value", "desc", LEAD_STAGES))).toEqual(["c", "a", "b"]);
  });

  test("does not mutate the input", () => {
    const copy = [...leads];
    sortLeads(leads, "stage", "asc", LEAD_STAGES);
    expect(ids(leads)).toEqual(ids(copy));
  });
});
