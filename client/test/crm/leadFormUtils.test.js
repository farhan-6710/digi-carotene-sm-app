import { describe, expect, test } from "vitest";

import { emptyLeadFormValues, leadToFormValues, toLeadData } from "@/utils/crm/leadFormUtils";

import { makeTestLead } from "./leadTestFixtures";

const lead = makeTestLead({ owner_id: "asha", phone: "9876543210", expected_value_monthly: 5000 });

describe("what the lead form sends", () => {
  test("leaves the owner out when it did not change", () => {
    expect(toLeadData(leadToFormValues(lead), lead).owner_id).toBeUndefined();
  });

  test("sends a new owner, and null for no owner so the server can say that it is required", () => {
    const form = leadToFormValues(lead);
    expect(toLeadData({ ...form, ownerId: "ravi" }, lead).owner_id).toBe("ravi");
    expect(toLeadData({ ...form, ownerId: "" }, lead).owner_id).toBeNull();
    expect(toLeadData({ ...form, ownerId: "" }, { ...lead, owner_id: null }).owner_id).toBeNull();
  });

  test("sends the amount as a number, and an empty amount as nothing instead of 0", () => {
    const form = leadToFormValues(lead);
    expect(toLeadData(form, lead).expected_value_monthly).toBe(5000);
    expect(toLeadData({ ...form, expectedValue: " " }, lead).expected_value_monthly).toBeNull();
  });

  test("sends the first note and the follow-up note only for a new lead", () => {
    const form = {
      ...emptyLeadFormValues("asha", 1),
      followUp: { date: "2026-12-24", time: "11:00 AM" },
      followUpNote: "Call back",
      firstNote: "Met at the expo",
    };
    expect(toLeadData(form, null)).toMatchObject({
      owner_id: "asha",
      first_note: "Met at the expo",
      follow_up: { date: "2026-12-24", time: "11:00 AM", note: "Call back" },
    });
    expect(toLeadData(form, lead).first_note).toBeUndefined();
    expect(toLeadData(form, lead).follow_up.note).toBeUndefined();
  });
});
